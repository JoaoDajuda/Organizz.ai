"""Cria apenas a tabela `conexaobancaria` no banco atual.

A migration `e1f4b8c2d7a9_add_conexao_bancaria.py` é a forma correta de criar
a tabela (`alembic upgrade head`). Este script é um contorno idempotente para
quando o histórico local de migrations estiver inconsistente: ele cria somente
a tabela nova e NÃO altera o `alembic_version`.

Uso:
    cd BACKEND
    .venv/bin/python create_conexao_bancaria.py
"""

from database import engine
from models import ConexaoBancaria


if __name__ == "__main__":
    ConexaoBancaria.__table__.create(engine, checkfirst=True)
    print("Tabela conexaobancaria criada/verificada com sucesso.")
