"""add escala_trabalho

Revision ID: b7c1d9e4f2a8
Revises: d0e7b1c3f5a9
Create Date: 2026-11-24 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7c1d9e4f2a8'
down_revision: Union[str, Sequence[str], None] = 'd0e7b1c3f5a9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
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


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(op.f('ix_escala_trabalho_id_usuario'), table_name='escala_trabalho')
    op.drop_table('escala_trabalho')
