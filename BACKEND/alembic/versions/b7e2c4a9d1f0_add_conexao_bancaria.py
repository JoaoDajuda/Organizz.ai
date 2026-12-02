"""add conexao bancaria

Revision ID: b7e2c4a9d1f0
Revises: 9934bd71d9f7
Create Date: 2026-12-02 00:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = 'b7e2c4a9d1f0'
down_revision: Union[str, Sequence[str], None] = '9934bd71d9f7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'conexaobancaria',
        sa.Column('id_conexao', sa.Integer(), nullable=False),
        sa.Column('id_usuario', sa.Integer(), nullable=False),
        sa.Column('item_id', sqlmodel.sql.sqltypes.AutoString(length=100), nullable=False),
        sa.Column('status', sqlmodel.sql.sqltypes.AutoString(length=50), nullable=True),
        sa.Column('status_detail', sqlmodel.sql.sqltypes.AutoString(length=200), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.Column('deleted_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['id_usuario'], ['usuario.id_usuario'], ),
        sa.PrimaryKeyConstraint('id_conexao'),
    )
    op.create_index(
        'ix_conexaobancaria_id_usuario',
        'conexaobancaria',
        ['id_usuario'],
        unique=False,
    )
    op.create_index(
        'ix_conexaobancaria_item_id',
        'conexaobancaria',
        ['item_id'],
        unique=True,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index('ix_conexaobancaria_item_id', table_name='conexaobancaria')
    op.drop_index('ix_conexaobancaria_id_usuario', table_name='conexaobancaria')
    op.drop_table('conexaobancaria')
