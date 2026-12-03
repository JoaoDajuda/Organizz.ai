from pydantic import BaseModel
from typing import Literal, Optional
from datetime import datetime
from pydantic import EmailStr, Field as SchemaField

#parametros para a criação de usuários
class UsuarioSchemas(BaseModel):
    nome: str
    email: str
    senha: str
    emailrec: Optional[str] = None
    ativo: Optional[bool]
    admin: Optional[bool]

    class Config:
        from_attributes = True


#parametros para login
class LoginSchemas(BaseModel):
    email: str
    senha: str

    class Config:
        from_attributes = True

#parametros para entrada de dados
class EntradaSchema(BaseModel):
    id_usuario: int
    valor: float

    class Config:
        from_attributes = True

class RotinaSchema(BaseModel):
    id_usuario: int
    rotina: str

    class Config:
        from_attributes = True


class AgendaCreateSchema(BaseModel):
    titulo: str = SchemaField(min_length=1, max_length=200)
    data: str = SchemaField(min_length=1, max_length=64)
    data_fim: Optional[str] = SchemaField(default=None, max_length=64)
    dia_inteiro: bool = False


class AgendaStatusSchema(BaseModel):
    status: Literal["pendente", "concluida", "atrasada"]


class AgendaResponseSchema(BaseModel):
    id_agenda: int
    titulo: str
    data: str
    data_fim: Optional[str] = None
    dia_inteiro: bool
    status: Literal["pendente", "concluida", "atrasada"]

    class Config:
        from_attributes = True


# compromissos diários recorrentes (trabalho, faculdade, academia, etc.)
class CompromissoDiarioSchema(BaseModel):
    titulo: str = SchemaField(min_length=1, max_length=120)
    tipo: Literal["5x2", "6x1", "alternado", "24x48", "personalizado"]
    dias_semana: Optional[str] = SchemaField(default=None, max_length=13)
    data_inicio: str = SchemaField(min_length=10, max_length=10)
    hora_inicio: str = SchemaField(min_length=5, max_length=5)
    hora_fim: str = SchemaField(min_length=5, max_length=5)
    ativo: bool = True


class CompromissoDiarioResponseSchema(CompromissoDiarioSchema):
    id_compromisso: int

    class Config:
        from_attributes = True


# parametros para movimentações financeiras (modelo "Valores")
class ValoresCreateSchema(BaseModel):
    tipo_valor: Literal["Entrada", "Saida"]
    valor: float = SchemaField(gt=0)
    # "tipo de gasto" — obrigatório para saídas, opcional para entradas
    categoria: Optional[str] = SchemaField(default=None, min_length=1, max_length=32)
    # data da movimentação no formato AAAA-MM-DD (padrão: agora)
    data: Optional[str] = SchemaField(default=None, max_length=64)

    class Config:
        from_attributes = True


class ValoresResponseSchema(BaseModel):
    id: int
    tipo_valor: str
    valor: float
    saldo: Optional[float] = None
    categoria: Optional[str] = None
    data_movimentacao: datetime

    class Config:
        from_attributes = True


class SolicitarEmailSchema(BaseModel):
    email: EmailStr

    class Config:
        from_attributes = True

class ResetSenhaSchema(BaseModel):
    email: EmailStr
    codigo: str
    nova_senha: str

    class Config:
        from_attributes = True


class PerfilOnboardingSchema(BaseModel):
    objetivo_financeiro: str = SchemaField(min_length=3, max_length=300)
    faixa_renda_mensal: Literal[
        "ate_2000",
        "2001_5000",
        "5001_10000",
        "acima_10000",
        "prefiro_nao_informar",
    ]
    faixa_despesas_mensais: Literal[
        "ate_2000",
        "2001_5000",
        "5001_10000",
        "acima_10000",
        "prefiro_nao_informar",
    ]
    possui_dividas: bool
    reserva_emergencia: Literal[
        "nenhuma",
        "menos_1_mes",
        "1_3_meses",
        "mais_3_meses",
        "prefiro_nao_informar",
    ]
    perfil_risco: Literal["conservador", "moderado", "arrojado", "nao_sei"]


class EstadoOnboardingSchema(BaseModel):
    completed: bool
    profile: Optional[PerfilOnboardingSchema] = None


class ConexaoBancariaSchema(BaseModel):
    """Payload devolvido pelo widget da Pluggy no onSuccess."""

    item_id: str = SchemaField(min_length=1, max_length=100)

    class Config:
        from_attributes = True