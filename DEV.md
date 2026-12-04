# Execução local do Organizz.ai

Requisitos locais: Python 3.10+, Node.js 20.19+ ou 22.12+, npm, Ollama instalado, MySQL instalado e iniciado, e `BACKEND/.env` configurado com `SECRET_KEY`, `ALGORITHM`, `TIMER` e `DATABASE_URL`. O script não instala nem inicia o MySQL.

Para preparar o arquivo local, copie `BACKEND/.env.example` para `BACKEND/.env` e preencha as configurações. O arquivo `.env` é ignorado pelo Git; não compartilhe nem versione credenciais. A URL do exemplo usa o banco `organizzai`, que deve existir no MySQL antes de iniciar o projeto. As migrations são aplicadas automaticamente pelo script.

No PowerShell, gere uma chave secreta aleatória e copie o valor mostrado para `SECRET_KEY`:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
```

Se aparecer `Access denied for user 'root'@'localhost'` (erro 1698), o MySQL provavelmente está configurado para autenticar `root` pelo socket do sistema. Crie um usuário da aplicação pelo cliente administrativo do MySQL e configure a URL desse usuário em `BACKEND/.env`:

```sql
CREATE DATABASE IF NOT EXISTS organizzai;
CREATE USER 'organizzai_app'@'localhost' IDENTIFIED BY 'escolha-uma-senha';
GRANT ALL PRIVILEGES ON organizzai.* TO 'organizzai_app'@'localhost';
FLUSH PRIVILEGES;
```

Use `DATABASE_URL=mysql+pymysql://organizzai_app:SENHA_URL_ENCODED@localhost:3306/organizzai`. Se a senha tiver caracteres reservados de URL, codifique-os (por exemplo, `@` como `%40`). Não coloque a senha no script ou no repositório.

No Windows, abra o PowerShell na raiz do repositório e execute:

```powershell
.\dev.ps1
```

O `dev.ps1` instala as dependências necessárias, aplica as migrations, inicia o Ollama e garante que o modelo `llama3.2` esteja instalado; em seguida, inicia backend, bot e frontend. No Windows, o SQLAlchemy é instalado sem extensões Cython compiladas para evitar bloqueios do Smart App Control. Se uma instância do Ollama já estiver ativa, ela é reutilizada e não é encerrada pelo script. Para verificar os pré-requisitos e a conexão ao banco sem iniciar os serviços:

```powershell
.\dev.ps1 -Check
```

Se a política de execução do PowerShell bloquear o script, execute-o assim:

```powershell
powershell -ExecutionPolicy Bypass -File .\dev.ps1
```

No Linux/WSL, na raiz do repositório, execute:

```sh
./dev.sh
```

Esse modo instala as dependências necessárias na primeira execução, aplica as migrations, inicia o Ollama e garante que o modelo `llama3.2` esteja instalado; em seguida, inicia backend, bot e frontend. Se uma instância do Ollama já estiver ativa, ela é reutilizada e não é encerrada pelo script.

Para iniciar a aplicação sem iniciar o Ollama:

```sh
./dev.sh --without-ollama
```

O Ollama iniciado pelo script é encerrado com os outros serviços ao pressionar Ctrl+C. Se já houver uma instância do Ollama ativa, o script a reutiliza e não a encerra.

Para conferir pré-requisitos sem iniciar a aplicação, use `./dev.sh --check`. Os logs ficam em `.dev-logs/`; o script encerra os serviços que ele próprio iniciou quando recebe Ctrl+C.