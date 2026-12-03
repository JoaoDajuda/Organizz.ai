from typing import Optional
from sqlmodel import Field, SQLModel, Relationship
from enum import Enum
from datetime import datetime, timezone

# ENUMS
class StatusAgenda(str, Enum):
    pendente = "pendente"
    concluida = "concluida"
    atrasada = "atrasada"


class TipoTransacao(str, Enum):
    entrada = "Entrada"
    saida = "Saida"

# Entidades e atributos

class Usuario(SQLModel, table=True):
    id_usuario: Optional[int] = Field(default=None, primary_key=True)
    nome: str = Field(max_length=150, index=True)
    senha: str = Field(max_length=60)
    email: str = Field(max_length=200, index=True)
    emailrec: Optional[str] = Field(default=None, max_length=200)
    ativo: bool = Field(default=True)
    admin: bool = Field(default=False)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = Field(default=None)
    codigo_recuperacao: Optional[str] = Field(default=None, max_length=6)
    codigo_recuperacao_expira: Optional[datetime] = Field(default=None)

    agendas: list["Agenda"] = Relationship(back_populates="usuario")
    valores: list["Valores"] = Relationship(back_populates="usuario")
    perfil_onboarding: Optional["PerfilOnboarding"] = Relationship(back_populates="usuario")
    compromissos: list["CompromissoDiario"] = Relationship(back_populates="usuario")
    conexoes_bancarias: list["ConexaoBancaria"] = Relationship(back_populates="usuario")


class PerfilOnboarding(SQLModel, table=True):
    __tablename__ = "perfil_onboarding"

    id_perfil: Optional[int] = Field(default=None, primary_key=True)
    id_usuario: int = Field(foreign_key="usuario.id_usuario", unique=True)
    objetivo_financeiro: str = Field(max_length=300)
    faixa_renda_mensal: str = Field(max_length=32)
    faixa_despesas_mensais: str = Field(max_length=32)
    possui_dividas: bool
    reserva_emergencia: str = Field(max_length=32)
    perfil_risco: str = Field(max_length=32)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # Relacionamento
    usuario: Optional[Usuario] = Relationship(back_populates="perfil_onboarding")


class CompromissoDiario(SQLModel, table=True):
    __tablename__ = "compromisso_diario"

    id_compromisso: Optional[int] = Field(default=None, primary_key=True)
    id_usuario: int = Field(foreign_key="usuario.id_usuario", index=True)
    titulo: str = Field(max_length=120)
    # 5x2, 6x1, alternado, 24x48 ou personalizado (dias_semana define os dias)
    tipo: str = Field(max_length=16)
    dias_semana: Optional[str] = Field(default=None, max_length=13)
    data_inicio: str = Field(max_length=10)
    hora_inicio: str = Field(max_length=5)
    hora_fim: str = Field(max_length=5)
    ativo: bool = Field(default=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # Relacionamento
    usuario: Optional[Usuario] = Relationship(back_populates="compromissos")


class Agenda(SQLModel, table=True):
    id_agenda: Optional[int] = Field(default=None, primary_key=True)
    id_usuario: int = Field(foreign_key="usuario.id_usuario", index=True)
    titulo: str = Field(max_length=200)
    data: str = Field()
    data_fim: Optional[str] = Field(default=None, max_length=64)
    dia_inteiro: bool = Field(default=False)
    status: StatusAgenda = Field(default=StatusAgenda.pendente)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = Field(default=None)

    # Relacionamento
    usuario: Optional[Usuario] = Relationship(back_populates="agendas")

class Valores(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    id_usuario: int = Field(foreign_key="usuario.id_usuario", index=True)
    tipo_valor: TipoTransacao = Field()
    valor: float = Field()
    saldo: Optional[float] = Field(default=0.0)
    categoria: Optional[str] = Field(default=None, max_length=32)
    data_movimentacao: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    usuario: Optional[Usuario] = Relationship(back_populates="valores")


class ConexaoBancaria(SQLModel, table=True):
    """Vínculo entre um usuário do Organizz.ai e um item da Pluggy.

    O item representa o consentimento do usuário em um banco. Nunca guardamos
    credenciais bancárias: apenas o `item_id` retornado pelo widget.
    """

    id_conexao: Optional[int] = Field(default=None, primary_key=True)
    id_usuario: int = Field(foreign_key="usuario.id_usuario", index=True)
    item_id: str = Field(max_length=100, unique=True, index=True)
    status: Optional[str] = Field(default=None, max_length=50)
    status_detail: Optional[str] = Field(default=None, max_length=200)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = Field(default=None)

    usuario: Optional[Usuario] = Relationship(back_populates="conexoes_bancarias")