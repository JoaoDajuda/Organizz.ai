"""troca o tipo 12x36 por alternado (dia sim, dia nao)

O 12x36 significava 12 h de trabalho a cada 36 h de folga, o que na pratica e
trabalhar em dias alternados. O novo tipo "alternado" expressa isso sem exigir
uma carga fixa, permitindo horarios como 18:00-22:40.

Revision ID: d4a2e9f5b8c1
Revises: c3f8a1b6d9e2
Create Date: 2026-11-24 02:30:00.000000

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'd4a2e9f5b8c1'
down_revision: Union[str, Sequence[str], None] = 'c3f8a1b6d9e2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Converte os compromissos 12x36 existentes para alternado."""
    op.execute(
        "UPDATE compromisso_diario SET tipo = 'alternado' WHERE tipo = '12x36'"
    )


def downgrade() -> None:
    """Volta alternado para 12x36 (o downgrade perde a carga livre)."""
    op.execute(
        "UPDATE compromisso_diario SET tipo = '12x36' WHERE tipo = 'alternado'"
    )
