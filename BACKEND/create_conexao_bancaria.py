"""Cria apenas a tabela `conexaobancaria` no banco atual.

Use este script enquanto a cadeia de migrations do projeto estiver
inconsistente: o banco está na revision `d4a2e9f5b8c1`, cujo arquivo `.py`
não existe mais no repositório (só restou o `.pyc`). Por isso o
`alembic upgrade head` não consegue resolver a história atual.

O script é idempotente (`checkfirst=True`) e não altera o `alembic_version`.
A migration `b7e2c4a9d1f0_add_conexao_bancaria.py` continua sendo a forma
correta de criar a tabela em um banco com histórico limpo.

Uso:
    cd BACKEND
    .venv/bin/python create_conexao_bancaria.py
"""

from database import engine
from models import ConexaoBancaria


if __name__ == "__main__":
    ConexaoBancaria.__table__.create(engine, checkfirst=True)
    print("Tabela conexaobancaria criada/verificada com sucesso.")
