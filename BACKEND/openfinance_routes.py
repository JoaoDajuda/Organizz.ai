"""Rotas de Open Finance (Pluggy) do Organizz.ai.

Fluxo:
1. O frontend pede um Connect Token para `POST /openfinance/connect-token`.
2. O widget da Pluggy cria o item e devolve o `item_id` no onSuccess.
3. O frontend envia o `item_id` para `POST /openfinance/items`.
4. A página de Finanças (e a Niza) consultam `GET /openfinance/summary`.

Ressalvas:
- Todas as rotas exigem o JWT do Organizz.ai.
- O `clientUserId` do item é conferido contra o usuário do token.
- Nenhuma credencial bancária passa pelo Organizz.ai: só o item_id.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from dependencies import pegar_sessao, verificar_token
from models import ConexaoBancaria, Usuario
from pluggy_client import PluggyClient, PluggyError, configurado
from schemas import ConexaoBancariaSchema

openfinance_router = APIRouter(prefix="/openfinance", tags=["openfinance"])

client = PluggyClient()

# A Pluggy entrega as transações já categorizadas (Enrichment), com um
# `categoryId` hierárquico. Traduzimos os prefixos para os tipos de gasto que
# a tela de Finanças usa. Categorias neutras não entram no fluxo de caixa:
# transferências entre contas da mesma pessoa, pagamento de fatura e
# investimentos (aporte/resgate), que distorceriam "entradas x gastos".
CATEGORIAS_NEUTRAS = ("03", "04", "0510")

MAPA_TIPOS_GASTO = {
    "02": "Outros",       # empréstimos e financiamentos
    "06": "Outros",       # obrigações legais
    "07": "Outros",       # serviços (subcategorias tratadas abaixo)
    "08": "Outros",       # compras
    "09": "Lazer",        # serviços digitais
    "10": "Alimentação",  # supermercado
    "11": "Alimentação",  # alimentos e bebidas
    "12": "Lazer",        # viagens
    "13": "Outros",       # doações
    "14": "Lazer",        # apostas
    "15": "Outros",       # impostos
    "16": "Outros",       # taxas bancárias
    "17": "Moradia",      # moradia
    "18": "Saúde",        # saúde
    "19": "Transporte",   # transporte
    "20": "Outros",       # seguros
    "21": "Lazer",        # lazer
    "99": "Outros",
}


def _categoria_gasto(categoria_id: Any) -> str:
    """Traduz o `categoryId` da Pluggy para um tipo de gasto do Organizz.ai."""
    cid = str(categoria_id or "")
    if not cid:
        return "Outros"

    # Subcategorias de "Serviços" têm destinos específicos.
    if cid.startswith("0701"):
        return "Moradia"  # telecomunicações
    if cid.startswith("0702"):
        return "Educação"
    if cid.startswith("0703"):
        return "Saúde"
    if cid.startswith("0704"):
        return "Lazer"
    if cid.startswith("2003"):
        return "Saúde"  # seguro saúde

    return MAPA_TIPOS_GASTO.get(cid[:2], "Outros")


def _eh_categoria_neutra(categoria_id: Any) -> bool:
    return str(categoria_id or "").startswith(CATEGORIAS_NEUTRAS)


def _converter_erro(exc: PluggyError) -> HTTPException:
    """Traduz o erro da Pluggy sem vazar detalhes sensíveis."""
    if exc.status_code == 429:
        return HTTPException(status_code=429, detail="Limite de requisições da Pluggy atingido.")
    if exc.status_code in (400, 404):
        return HTTPException(status_code=400, detail=f"Pluggy: {exc.message}")
    return HTTPException(status_code=502, detail=f"Erro ao consultar a Pluggy: {exc.message}")


def _garantir_configurado() -> None:
    if not configurado():
        raise HTTPException(
            status_code=503,
            detail=(
                "Open Finance não configurado. Defina PLUGGY_CLIENT_ID e "
                "PLUGGY_CLIENT_SECRET no .env do backend."
            ),
        )


def _serializar_conta(conta: dict[str, Any], item_id: str, banco: str | None) -> dict[str, Any]:
    credit = conta.get("creditData") or {}
    return {
        "item_id": item_id,
        "banco": banco,
        "id": conta.get("id"),
        "tipo": conta.get("type"),
        "subtipo": conta.get("subtype"),
        "nome": conta.get("marketingName") or conta.get("name"),
        "saldo": conta.get("balance"),
        "moeda": conta.get("currencyCode"),
        "limite_credito": credit.get("creditLimit"),
        "limite_disponivel": credit.get("availableCreditLimit"),
        "vencimento_fatura": credit.get("balanceDueDate"),
    }


def _serializar_transacao(transacao: dict[str, Any]) -> dict[str, Any]:
    # Não expomos paymentData (contém CPF/CNPJ de pagador/recebedor).
    categoria_id = transacao.get("categoryId")
    return {
        "id": transacao.get("id"),
        "data": transacao.get("date"),
        "descricao": transacao.get("description"),
        "valor": transacao.get("amount"),
        "tipo": transacao.get("type"),
        "status": transacao.get("status"),
        "conta_id": transacao.get("accountId"),
        "categoria_id": categoria_id,
        # Categoria já traduzida para os tipos da tela (None quando neutra).
        "categoria": None if _eh_categoria_neutra(categoria_id) else _categoria_gasto(categoria_id),
    }


def _conexoes_do_usuario(session: Session, usuario: Usuario) -> list[ConexaoBancaria]:
    return (
        session.query(ConexaoBancaria)
        .filter(
            ConexaoBancaria.id_usuario == usuario.id_usuario,
            ConexaoBancaria.deleted_at.is_(None),
        )
        .order_by(ConexaoBancaria.id_conexao.desc())
        .all()
    )


@openfinance_router.post("/connect-token")
def criar_connect_token(usuario: Usuario = Depends(verificar_token)):
    """Gera o token de curta duração usado pelo widget no frontend."""
    _garantir_configurado()

    try:
        resposta = client.create_connect_token(client_user_id=str(usuario.id_usuario))
    except PluggyError as exc:
        raise _converter_erro(exc) from exc

    access_token = resposta.get("accessToken") if isinstance(resposta, dict) else None
    if not access_token:
        raise HTTPException(status_code=502, detail="A Pluggy não retornou accessToken.")

    return {"accessToken": access_token}


@openfinance_router.get("/items")
def listar_conexoes(
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    """Lista as conexões bancárias ativas do usuário."""
    conexoes = _conexoes_do_usuario(session, usuario)
    return {
        "results": [
            {
                "item_id": conexao.item_id,
                "status": conexao.status,
                "status_detail": conexao.status_detail,
                "created_at": conexao.created_at,
                "updated_at": conexao.updated_at,
            }
            for conexao in conexoes
        ]
    }


@openfinance_router.post("/items")
def salvar_conexao(
    dados: ConexaoBancariaSchema,
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    """Valida o item na Pluggy e o vincula ao usuário autenticado."""
    _garantir_configurado()

    try:
        item = client.get_item(dados.item_id)
    except PluggyError as exc:
        raise _converter_erro(exc) from exc

    if not isinstance(item, dict) or not item.get("id"):
        raise HTTPException(status_code=400, detail="Item inválido retornado pela Pluggy.")

    # Impede que um usuário vincule o item de outra pessoa.
    client_user_id = item.get("clientUserId")
    if client_user_id is None or str(client_user_id) != str(usuario.id_usuario):
        raise HTTPException(
            status_code=403,
            detail="Este item não pertence ao usuário autenticado.",
        )

    conexao = (
        session.query(ConexaoBancaria)
        .filter(ConexaoBancaria.item_id == dados.item_id)
        .first()
    )
    if conexao and conexao.id_usuario != usuario.id_usuario:
        raise HTTPException(status_code=403, detail="Item já vinculado a outro usuário.")

    agora = datetime.now(timezone.utc)
    if conexao:
        conexao.status = item.get("status")
        conexao.status_detail = item.get("statusDetail")
        conexao.updated_at = agora
        conexao.deleted_at = None
    else:
        conexao = ConexaoBancaria(
            id_usuario=usuario.id_usuario,
            item_id=dados.item_id,
            status=item.get("status"),
            status_detail=item.get("statusDetail"),
            updated_at=agora,
        )
        session.add(conexao)

    session.commit()
    session.refresh(conexao)

    return {
        "item_id": conexao.item_id,
        "status": conexao.status,
        "status_detail": conexao.status_detail,
    }


@openfinance_router.delete("/items/{item_id}")
def revogar_conexao(
    item_id: str,
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    """Revoga o consentimento na Pluggy e desativa a conexão localmente.

    Importante para LGPD: o usuário precisa poder revogar o acesso.
    """
    _garantir_configurado()

    conexao = (
        session.query(ConexaoBancaria)
        .filter(
            ConexaoBancaria.item_id == item_id,
            ConexaoBancaria.id_usuario == usuario.id_usuario,
            ConexaoBancaria.deleted_at.is_(None),
        )
        .first()
    )
    if not conexao:
        raise HTTPException(status_code=404, detail="Conexão não encontrada.")

    try:
        client.delete_item(item_id)
    except PluggyError as exc:
        # Se o item já não existe na Pluggy, ainda assim limpamos o vínculo local.
        if exc.status_code != 404:
            raise _converter_erro(exc) from exc

    conexao.deleted_at = datetime.now(timezone.utc)
    conexao.updated_at = conexao.deleted_at
    session.commit()

    return {"mensagem": "Conexão revogada com sucesso."}


@openfinance_router.get("/summary")
def resumo_financeiro(
    dias: int = Query(default=30, ge=1, le=365, description="Janela de transações em dias"),
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    """Resumo consolidado das contas conectadas do usuário.

    Retorna saldos, contas e transações recentes. Falhas em um banco não
    derrubam o resumo inteiro: são devolvidas em `erros`.
    """
    _garantir_configurado()

    conexoes = _conexoes_do_usuario(session, usuario)
    if not conexoes:
        raise HTTPException(
            status_code=404,
            detail="Nenhuma conta bancária conectada. Conecte um banco primeiro.",
        )

    desde = (datetime.now(timezone.utc) - timedelta(days=dias)).date().isoformat()

    contas: list[dict[str, Any]] = []
    transacoes: list[dict[str, Any]] = []
    erros: list[dict[str, str]] = []
    conexoes_info: list[dict[str, Any]] = []

    for conexao in conexoes:
        banco = None
        try:
            item = client.get_item(conexao.item_id)
            conector = item.get("connector") or {}
            banco = conector.get("name")
            conexao.status = item.get("status")
            conexao.status_detail = item.get("statusDetail")
            conexao.updated_at = datetime.now(timezone.utc)
        except PluggyError as exc:
            erros.append({"item_id": conexao.item_id, "erro": exc.message})

        conexoes_info.append(
            {
                "item_id": conexao.item_id,
                "banco": banco,
                "status": conexao.status,
                "status_detail": conexao.status_detail,
            }
        )

        try:
            contas_do_item = client.list_accounts(conexao.item_id)
        except PluggyError as exc:
            erros.append({"item_id": conexao.item_id, "erro": exc.message})
            continue

        for conta in contas_do_item:
            contas.append(_serializar_conta(conta, conexao.item_id, banco))

            account_id = conta.get("id")
            if not account_id:
                continue

            try:
                transacoes.extend(
                    _serializar_transacao(transacao)
                    for transacao in client.list_transactions(
                        account_id, date_from=desde
                    )
                )
            except PluggyError as exc:
                erros.append(
                    {
                        "item_id": conexao.item_id,
                        "conta_id": str(account_id),
                        "erro": exc.message,
                    }
                )

    session.commit()

    transacoes.sort(key=lambda t: t.get("data") or "", reverse=True)

    saldo_total = round(
        sum(
            float(conta.get("saldo") or 0)
            for conta in contas
            if conta.get("tipo") == "BANK"
        ),
        2,
    )

    # Fluxo de caixa do período para os cards e o gráfico por tipo de gasto.
    entradas = 0.0
    gastos = 0.0
    por_categoria: dict[str, float] = {}

    for transacao in transacoes:
        if _eh_categoria_neutra(transacao.get("categoria_id")):
            continue

        valor = float(transacao.get("valor") or 0)
        if valor > 0:
            entradas += valor
        elif valor < 0:
            gasto = -valor
            gastos += gasto
            categoria = transacao.get("categoria") or "Outros"
            por_categoria[categoria] = por_categoria.get(categoria, 0.0) + gasto

    gastos_por_categoria = [
        {"categoria": categoria, "total": round(total, 2)}
        for categoria, total in sorted(
            por_categoria.items(), key=lambda item: item[1], reverse=True
        )
    ]

    return {
        "conexoes": conexoes_info,
        "contas": contas,
        "saldo_total": saldo_total,
        "entradas": round(entradas, 2),
        "gastos": round(gastos, 2),
        "saldo_periodo": round(entradas - gastos, 2),
        "gastos_por_categoria": gastos_por_categoria,
        "periodo_dias": dias,
        "total_transacoes": len(transacoes),
        "transacoes_recentes": transacoes[:20],
        "erros": erros,
    }
