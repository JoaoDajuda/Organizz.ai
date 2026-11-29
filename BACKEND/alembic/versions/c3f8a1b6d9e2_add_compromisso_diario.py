"""add compromisso_diario (substitui escala_trabalho)

A escala única por usuário vira uma lista de compromissos recorrentes. As
escalas já cadastradas são preservadas como um compromisso "Trabalho".

Revision ID: c3f8a1b6d9e2
Revises: b7c1d9e4f2a8
Create Date: 2026-11-24 01:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c3f8a1b6d9e2'
down_revision: Union[str, Sequence[str], None] = 'b7c1d9e4f2a8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'compromisso_diario',
        sa.Column('id_compromisso', sa.Integer(), nullable=False),
        sa.Column('id_usuario', sa.Integer(), nullable=False),
        sa.Column('titulo', sa.String(length=120), nullable=False),
        sa.Column('tipo', sa.String(length=16), nullable=False),
        sa.Column('dias_semana', sa.String(length=13), nullable=True),
        sa.Column('data_inicio', sa.String(length=10), nullable=False),
        sa.Column('hora_inicio', sa.String(length=5), nullable=False),
        sa.Column('hora_fim', sa.String(length=5), nullable=False),
        sa.Column('ativo', sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['id_usuario'], ['usuario.id_usuario'], ),
        sa.PrimaryKeyConstraint('id_compromisso'),
    )
    op.create_index(
        op.f('ix_compromisso_diario_id_usuario'),
        'compromisso_diario',
        ['id_usuario'],
        unique=False,
    )

    # preserva a escala que já existia como um compromisso "Trabalho"
    op.execute(
        """
        INSERT INTO compromisso_diario
            (id_usuario, titulo, tipo, dias_semana, data_inicio, hora_inicio,
             hora_fim, ativo, created_at, updated_at)
        SELECT id_usuario, 'Trabalho', tipo, NULL, data_inicio, hora_inicio,
               hora_fim, ativo, created_at, updated_at
        FROM escala_trabalho
        """
    )

    # o índice da chave estrangeira sai junto com a tabela
    op.drop_table('escala_trabalho')


def downgrade() -> None:
    """Downgrade schema."""
    op.create_table(
        'escala_trabalho',
        sa.Column('id_escala', sa.Integer(), nullable=False),
        sa.Column('id_usuario', sa.Integer(), nullable=False),
        sa.Column('tipo', sa.String(length=10), nullable=False),
        sa.Column('data_inicio', sa.String(length=10), nullable=False),
        sa.Column('hora_inicio', sa.String(length=5), nullable=False),
        sa.Column('hora_fim', sa.String(length=5), nullable=False),
        sa.Column('ativo', sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['id_usuario'], ['usuario.id_usuario'], ),
        sa.PrimaryKeyConstraint('id_escala'),
    )
    op.create_index(
        op.f('ix_escala_trabalho_id_usuario'),
        'escala_trabalho',
        ['id_usuario'],
        unique=True,
    )

    # o modelo antigo só suportava uma escala por usuário: mantém o primeiro
    # compromisso de tipo fixo/rotativo e ignora os personalizados
    op.execute(
        """
        INSERT INTO escala_trabalho
            (id_usuario, tipo, data_inicio, hora_inicio, hora_fim, ativo,
             created_at, updated_at)
        SELECT c.id_usuario, c.tipo, c.data_inicio, c.hora_inicio, c.hora_fim,
               c.ativo, c.created_at, c.updated_at
        FROM compromisso_diario c
        JOIN (
            SELECT id_usuario, MIN(id_compromisso) AS id_compromisso
            FROM compromisso_diario
            WHERE tipo <> 'personalizado'
            GROUP BY id_usuario
        ) escolhido ON escolhido.id_compromisso = c.id_compromisso
        """
    )

    op.drop_table('compromisso_diario')
