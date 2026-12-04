from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from dependencies import pegar_sessao, verificar_token
from models import CompromissoDiario, Usuario
from schemas import CompromissoDiarioResponseSchema, CompromissoDiarioSchema

compromissos_router = APIRouter(prefix="/compromissos", tags=["compromissos"])

MINUTOS_NO_DIA = 24 * 60
DURACAO_POR_TIPO = {"24x48": 24 * 60}


def _minutos(horario: str) -> int:
    partes = horario.split(":")
    if len(partes) != 2 or not all(parte.isdigit() for parte in partes):
        raise HTTPException(status_code=422, detail="Horário inválido. Use o formato HH:MM.")
    horas, minutos = (int(parte) for parte in partes)
    if not (0 <= horas <= 23 and 0 <= minutos <= 59):
        raise HTTPException(status_code=422, detail="Horário inválido. Use o formato HH:MM.")
    return horas * 60 + minutos


def _normalizar_dias(tipo: str, dias_semana: Optional[str]) -> Optional[str]:
    if tipo != "personalizado":
        return None

    if not dias_semana:
        raise HTTPException(
            status_code=422, detail="Selecione ao menos um dia da semana."
        )

    partes = [parte.strip() for parte in dias_semana.split(",") if parte.strip()]
    try:
        dias = sorted({int(parte) for parte in partes})
    except ValueError as error:
        raise HTTPException(
            status_code=422, detail="Dias da semana inválidos."
        ) from error

    if not dias or any(dia < 0 or dia > 6 for dia in dias):
        raise HTTPException(
            status_code=422, detail="Dias da semana inválidos."
        )
    return ",".join(str(dia) for dia in dias)


def _validar_compromisso(dados: CompromissoDiarioSchema) -> None:
    if not dados.titulo.strip():
        raise HTTPException(status_code=422, detail="O título do compromisso é obrigatório.")

    try:
        datetime.strptime(dados.data_inicio, "%Y-%m-%d")
    except ValueError as error:
        raise HTTPException(
            status_code=422, detail="Data inicial inválida. Use o formato AAAA-MM-DD."
        ) from error

    inicio = _minutos(dados.hora_inicio)
    fim = _minutos(dados.hora_fim)
    duracao = (fim - inicio) % MINUTOS_NO_DIA

    duracao_esperada = DURACAO_POR_TIPO.get(dados.tipo)
    if duracao_esperada is not None and duracao != duracao_esperada % MINUTOS_NO_DIA:
        horas_esperadas = duracao_esperada // 60
        raise HTTPException(
            status_code=422,
            detail=f"A escala {dados.tipo} exige {horas_esperadas} horas de trabalho.",
        )
    if duracao_esperada is None and duracao == 0:
        raise HTTPException(
            status_code=422,
            detail="O horário final deve ser diferente do horário inicial.",
        )


@compromissos_router.get("", response_model=list[CompromissoDiarioResponseSchema])
def listar_compromissos(
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    return (
        session.query(CompromissoDiario)
        .filter(CompromissoDiario.id_usuario == usuario.id_usuario)
        .order_by(CompromissoDiario.id_compromisso)
        .all()
    )


@compromissos_router.post(
    "", response_model=CompromissoDiarioResponseSchema, status_code=status.HTTP_201_CREATED
)
def criar_compromisso(
    dados: CompromissoDiarioSchema,
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    _validar_compromisso(dados)
    dias_semana = _normalizar_dias(dados.tipo, dados.dias_semana)

    compromisso = CompromissoDiario(
        id_usuario=usuario.id_usuario,
        titulo=dados.titulo.strip(),
        tipo=dados.tipo,
        dias_semana=dias_semana,
        data_inicio=dados.data_inicio,
        hora_inicio=dados.hora_inicio,
        hora_fim=dados.hora_fim,
        ativo=dados.ativo,
    )
    session.add(compromisso)
    session.commit()
    session.refresh(compromisso)
    return compromisso


@compromissos_router.put("/{id_compromisso}", response_model=CompromissoDiarioResponseSchema)
def atualizar_compromisso(
    id_compromisso: int,
    dados: CompromissoDiarioSchema,
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    compromisso = (
        session.query(CompromissoDiario)
        .filter(
            CompromissoDiario.id_compromisso == id_compromisso,
            CompromissoDiario.id_usuario == usuario.id_usuario,
        )
        .first()
    )
    if compromisso is None:
        raise HTTPException(status_code=404, detail="Compromisso não encontrado.")

    _validar_compromisso(dados)

    compromisso.titulo = dados.titulo.strip()
    compromisso.tipo = dados.tipo
    compromisso.dias_semana = _normalizar_dias(dados.tipo, dados.dias_semana)
    compromisso.data_inicio = dados.data_inicio
    compromisso.hora_inicio = dados.hora_inicio
    compromisso.hora_fim = dados.hora_fim
    compromisso.ativo = dados.ativo
    compromisso.updated_at = datetime.now(timezone.utc)

    session.commit()
    session.refresh(compromisso)
    return compromisso


@compromissos_router.delete("/{id_compromisso}", status_code=status.HTTP_204_NO_CONTENT)
def remover_compromisso(
    id_compromisso: int,
    usuario: Usuario = Depends(verificar_token),
    session: Session = Depends(pegar_sessao),
):
    compromisso = (
        session.query(CompromissoDiario)
        .filter(
            CompromissoDiario.id_compromisso == id_compromisso,
            CompromissoDiario.id_usuario == usuario.id_usuario,
        )
        .first()
    )
    if compromisso is None:
        raise HTTPException(status_code=404, detail="Compromisso não encontrado.")

    session.delete(compromisso)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
