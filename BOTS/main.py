import json
import os
import urllib.error
import urllib.request
from typing import List, Optional, Union

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage
from langchain_core.tools import tool
from langchain_ollama import ChatOllama
from pydantic import BaseModel

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

BACKEND_URL = os.getenv("NIZZA_BACKEND_URL", "http://127.0.0.1:8000").rstrip("/")
CORS_ORIGINS = [
    origem.strip()
    for origem in os.getenv(
        "NIZZA_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origem.strip()
]

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MessageItem(BaseModel):
    id: Union[int, str]
    sender: str
    content: str
    type: str = "text"


class ChatRequest(BaseModel):
    input: List[MessageItem]


llm = ChatOllama(
    model="llama3.2",
    temperature=0.7,
    num_predict=300,
)

SYSTEM_PROMPT = SystemMessage(
    content=(
        "Você é a Niza, uma assistente virtual amigável focada exclusivamente em "
        "finanças pessoais, planejamento financeiro e investimentos. Responda de "
        "forma clara, prática e em português do Brasil."
        "REGRA OBRIGATÓRIA: Responda de forma curta, prática e direta, "
        "com no máximo 3 frases ou 300 caracteres. Seja extremamente objetiva."
        "Se houver dados financeiros reais do usuário no contexto, use-os e cite "
        "os valores. Nunca invente saldos, contas ou transações: se não houver "
        "dados, diga que o usuário ainda não conectou uma conta bancária."
    )
)

PALAVRAS_FINANCEIRAS = (
    "saldo",
    "minha conta",
    "conta banc",
    "conta corrente",
    "banco",
    "extrato",
    "gasto",
    "despesa",
    "receita",
    "transaç",
    "transac",
    "fatura",
    "cartão",
    "cartao",
    "quanto tenho",
    "financ",
    "orçamento",
    "orcamento",
    "investi",
)


def _token_do_header(request: Request) -> Optional[str]:
    """Extrai o JWT do Organizz.ai repassado pelo frontend."""
    authorization = request.headers.get("authorization", "")
    if authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
        return token or None
    return None


def _buscar_resumo(token: str, dias: int = 30) -> Optional[dict]:
    """Consulta o resumo financeiro no backend usando o JWT do usuário."""
    url = f"{BACKEND_URL}/openfinance/summary?dias={dias}"
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "Authorization": f"Bearer {token}",
        },
    )

    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.loads(response.read().decode("utf-8"))
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ValueError):
        # Sem conta conectada (404), backend fora do ar ou token inválido:
        # a conversa continua, só que sem dados reais.
        return None


def _resumo_compacto(resumo: dict) -> dict:
    """Reduz o resumo ao necessário para o LLM, sem CPF/conta/nome."""
    contas = [
        {
            "banco": conta.get("banco"),
            "tipo": conta.get("tipo"),
            "subtipo": conta.get("subtipo"),
            "nome": conta.get("nome"),
            "saldo": conta.get("saldo"),
            "limite_disponivel": conta.get("limite_disponivel"),
        }
        for conta in resumo.get("contas", [])
    ]

    transacoes = [
        {
            "data": str(transacao.get("data"))[:10],
            "descricao": transacao.get("descricao"),
            "valor": transacao.get("valor"),
            "tipo": transacao.get("tipo"),
        }
        for transacao in resumo.get("transacoes_recentes", [])[:10]
    ]

    return {
        "saldo_total": resumo.get("saldo_total"),
        "contas": contas,
        "transacoes_recentes": transacoes,
    }


def _precisa_dados(texto: str) -> bool:
    texto = (texto or "").lower()
    return any(palavra in texto for palavra in PALAVRAS_FINANCEIRAS)


def _ultimo_texto_usuario(payload: ChatRequest) -> str:
    for mensagem in reversed(payload.input):
        if mensagem.sender == "user":
            return mensagem.content
    return ""


def _criar_tool_resumo(token: str):
    @tool
    def consultar_saldos() -> str:
        """Consulta saldos e transações recentes das contas bancárias conectadas do usuário."""
        resumo = _buscar_resumo(token)
        if not resumo:
            return "Nenhuma conta bancária conectada ou dados indisponíveis."
        return json.dumps(_resumo_compacto(resumo), ensure_ascii=False)

    return consultar_saldos


async def _responder_com_dados(formatted_messages: list, token: str, payload: ChatRequest):
    """Tenta tool calling e cai para injeção de contexto se o modelo não chamar a tool."""
    ferramenta = _criar_tool_resumo(token)
    modelo_com_tools = llm.bind_tools([ferramenta])

    resposta = await modelo_com_tools.ainvoke(formatted_messages)
    tool_calls = getattr(resposta, "tool_calls", None) or []

    if tool_calls:
        formatted_messages.append(resposta)
        for indice, chamada in enumerate(tool_calls):
            try:
                resultado = ferramenta.invoke({})
            except Exception as exc:  # noqa: BLE001 - erro da tool não deve derrubar o chat
                resultado = f"Erro ao consultar dados financeiros: {exc}"

            formatted_messages.append(
                ToolMessage(
                    content=str(resultado),
                    tool_call_id=chamada.get("id") or f"call_{indice}",
                )
            )
        return await modelo_com_tools.ainvoke(formatted_messages)

    # Fallback: modelos pequenos às vezes ignoram as tools.
    if _precisa_dados(_ultimo_texto_usuario(payload)):
        resumo = _buscar_resumo(token)
        if resumo:
            contexto = json.dumps(_resumo_compacto(resumo), ensure_ascii=False)
            formatted_messages.insert(
                1,
                SystemMessage(
                    content=(
                        "Dados financeiros reais do usuário (use apenas se for "
                        f"relevante para a pergunta; não invente valores): {contexto}"
                    )
                ),
            )
            return await llm.ainvoke(formatted_messages)

    return resposta


@app.post("/robo")
async def chat_niza(payload: ChatRequest, request: Request):
    try:
        formatted_messages = [SYSTEM_PROMPT]

        for msg in payload.input:
            if msg.sender == "user":
                formatted_messages.append(HumanMessage(content=msg.content))
            elif msg.sender == "bot":
                formatted_messages.append(AIMessage(content=msg.content))

        token = _token_do_header(request)

        if token:
            response = await _responder_com_dados(formatted_messages, token, payload)
        else:
            response = await llm.ainvoke(formatted_messages)

        return {"reply": response.content}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
