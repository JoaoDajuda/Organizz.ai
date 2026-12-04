# Open Finance (Pluggy) — integração no Organizz.ai

Integração de leitura de contas bancárias via Open Finance, usando a Pluggy
como agregador. Nenhuma credencial bancária passa pelo Organizz.ai: o usuário
consente no widget e o backend guarda apenas o `item_id`.

A tela de **Finanças** (`FRONTEND/web/src/pages/financas/Financas.jsx`) mostra
saldos, contas, transações recentes e permite revogar o acesso.

## 1. Configurar o `.env` do backend

Esta branch não versiona o `.env` (ele está no `.gitignore`). Crie
`BACKEND/.env` a partir do modelo:

```bash
cp BACKEND/.env.example BACKEND/.env
```

Preencha ao menos:

```env
DATABASE_URL=mysql+pymysql://organizz_app@127.0.0.1:3306/organizz_ai
SECRET_KEY=uma-chave-aleatoria
ALGORITHM=HS256
TIMER=30

PLUGGY_CLIENT_ID=seu-client-id
PLUGGY_CLIENT_SECRET=seu-client-secret
PLUGGY_API_URL=https://api.pluggy.ai
```

As credenciais da Pluggy ficam em https://dashboard.pluggy.ai (o secret
aparece uma única vez). **Nunca** coloque `CLIENT_ID`/`CLIENT_SECRET` no
frontend.

> Enquanto estiver desenvolvendo, use o **sandbox** (gratuito e sem prazo).
> O **trial de produção** dura 15 dias a partir da criação da conta.

## 2. Criar a tabela `conexaobancaria`

O histórico atual do projeto termina em `d4a2e9f5b8c1`. A migration do Open
Finance é `e1f4b8c2d7a9` e encadeia nela:

```bash
cd BACKEND
.venv/bin/alembic upgrade head
```

Para apenas conferir o SQL, sem alterar o banco:

```bash
cd BACKEND
.venv/bin/alembic upgrade head --sql
```

Se o histórico local estiver inconsistente, existe um contorno idempotente
que cria **somente** a tabela nova e não mexe no `alembic_version`:

```bash
cd BACKEND
.venv/bin/python create_conexao_bancaria.py
```

## 3. Rodar os serviços

Backend (porta 8000):

```bash
cd BACKEND
.venv/bin/uvicorn main:app --reload --port 8000
```

Bot/Niza (porta 8001):

```bash
cd BOTS
../.venv/bin/uvicorn main:app --reload --port 8001
```

Frontend (porta 5173):

```bash
cd FRONTEND/web
npm run dev
```

O CORS do backend aceita `http://localhost:5173` e `http://127.0.0.1:5173`.

## 4. Endpoints

Todos exigem `Authorization: Bearer <jwt do Organizz.ai>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/openfinance/connect-token` | Gera o token de 30 min para o widget |
| `POST` | `/openfinance/items` | Valida e salva o `item_id` (body `{"item_id": "..."}`) |
| `GET` | `/openfinance/items` | Lista conexões ativas |
| `GET` | `/openfinance/summary?dias=30` | Saldos + transações recentes |
| `DELETE` | `/openfinance/items/{item_id}` | Revoga o consentimento |

O `/summary` devolve `saldo_total` (somente contas `BANK`), `contas`,
`transacoes_recentes`, `total_transacoes` e `erros`. Falha em um banco não
derruba o resumo inteiro: o erro vai para a lista `erros`.

## 5. Como o frontend usa

- O widget é carregado via CDN
  (`https://cdn.pluggy.ai/pluggy-connect/v2.7.0/pluggy-connect.js`) pelo
  helper `FRONTEND/web/src/services/pluggy.js`, sem adicionar dependência npm.
- O componente `FRONTEND/web/src/components/OpenFinance/OpenFinance.jsx` é
  renderizado dentro da página **Finanças**.
- Ao conectar, o widget devolve `item.id`; o front envia para
  `POST /openfinance/items` e recarrega o resumo.
- O botão **Revogar acesso** chama `DELETE /openfinance/items/{item_id}`.
- Variáveis opcionais no frontend:
  - `VITE_PLUGGY_CONNECT_URL`: URL do script do widget.
  - `VITE_PLUGGY_INCLUDE_SANDBOX=true|false`: força mostrar (ou não) os
    conectores de sandbox. Por padrão, aparece apenas em `npm run dev`.

## 6. Teste rápido com sandbox

No widget, selecione **Pluggy Bank** (sandbox) e use:

- Usuário: `user-ok`
- Senha: `password-ok`
- MFA: `123456`

Fluxo Open Finance do sandbox: CPF `761.092.776-73`, login
`ralph.bragg@gmail.com` / `P@ssword01`.

## 7. Teste via curl

```bash
# login
TOKEN=$(curl -s -X POST http://localhost:8000/auth/fazer_login \
  -H 'Content-Type: application/json' \
  -d '{"email":"SEU_EMAIL","senha":"SUA_SENHA"}' | jq -r .acess_token)

# connect token (o accessToken vai para o widget)
curl -s -X POST http://localhost:8000/openfinance/connect-token \
  -H "Authorization: Bearer $TOKEN"

# resumo
curl -s http://localhost:8000/openfinance/summary \
  -H "Authorization: Bearer $TOKEN" | jq
```

## 8. Segurança e LGPD

- O `CLIENT_SECRET` nunca vai para o frontend; só o `accessToken` de 30 min.
- O backend confere o `clientUserId` do item antes de salvar, impedindo que um
  usuário vincule a conta de outra pessoa. Ele é enviado dentro de
  `options.clientUserId` no `POST /connect_token`.
- O `DELETE /openfinance/items/{item_id}` revoga o consentimento na Pluggy e
  marca a conexão local como removida.
- O backend não expõe `paymentData` (contém CPF/CNPJ de terceiros), `owner`
  nem `taxNumber` das contas.
- Em produção: rotacione segredos, restrinja o CORS, remova o sandbox
  (`VITE_PLUGGY_INCLUDE_SANDBOX=false`) e configure webhooks para não perder
  itens quando o usuário fechar o navegador antes do fim da conexão.
