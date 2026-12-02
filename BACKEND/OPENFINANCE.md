# Open Finance (Pluggy) — PoC

Integração mínima de leitura de contas bancárias via Open Finance, usando a
Pluggy como agregador. Nenhuma credencial bancária passa pelo Organizz.ai:
o usuário consente no widget e o backend guarda apenas o `item_id`.

## 1. Configurar credenciais

Crie uma aplicação em https://dashboard.pluggy.ai e copie `CLIENT_ID` e
`CLIENT_SECRET` (o secret aparece uma única vez).

No arquivo `BACKEND/.env` (que **não** deve ser versionado), adicione:

```env
PLUGGY_CLIENT_ID=seu-client-id
PLUGGY_CLIENT_SECRET=seu-client-secret
PLUGGY_API_URL=https://api.pluggy.ai
```

Referência de todas as variáveis: `BACKEND/.env.example`.

> Enquanto estiver desenvolvendo, use o **sandbox** (gratuito e sem prazo).
> O **trial de produção** dura 15 dias a partir da criação da conta, então
> ative-o apenas quando for gravar a demonstração.

## 2. Criar a tabela `conexaobancaria`

> **Atenção — estado atual do histórico de migrations:** o banco está na
> revision `d4a2e9f5b8c1`, mas esse arquivo `.py` não existe mais no
> repositório (só o `.pyc`). Além disso, a cadeia tem dois ramos
> (`9934bd71d9f7` e `d4a2e9f5b8c1`). Por isso `alembic upgrade head` **não
> funciona** hoje. Isso é anterior ao PoC.

Para o PoC rodar já, use o script idempotente que cria **somente** a tabela
nova, sem tocar no `alembic_version`:

```bash
cd BACKEND
.venv/bin/python create_conexao_bancaria.py
```

A migration `b7e2c4a9d1f0_add_conexao_bancaria.py` está pronta e é a forma
correta para um histórico limpo:

```bash
cd BACKEND
.venv/bin/alembic upgrade head
```

Se quiser, depois eu reconstruo os 7 arquivos de migration que sumiram e
faço o merge dos dois ramos (é um trabalho separado, e mexe no histórico).

## 3. Rodar os serviços

Backend (porta 8000):

```bash
cd BACKEND
.venv/bin/uvicorn main:app --reload --port 8000
```

Bot/Nizza (porta 8001):

```bash
cd BOTS
../.venv/bin/uvicorn main:app --reload --port 8001
```

Frontend de teste:

```bash
cd BOTS/testerobo
npm run dev
```

O front usa por padrão `VITE_BACKEND_URL=http://localhost:8000` e
`VITE_BOT_URL=http://localhost:8001`. Para mudar, crie
`BOTS/testerobo/.env.local`:

```env
VITE_BACKEND_URL=http://localhost:8000
VITE_BOT_URL=http://localhost:8001
```

## 4. Endpoints

Todos exigem `Authorization: Bearer <jwt do Organizz.ai>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/openfinance/connect-token` | Gera o token de 30 min para o widget |
| `POST` | `/openfinance/items` | Valida e salva o `item_id` (body `{"item_id": "..."}`) |
| `GET` | `/openfinance/items` | Lista conexões ativas |
| `GET` | `/openfinance/summary?dias=30` | Saldos + transações recentes |
| `DELETE` | `/openfinance/items/{item_id}` | Revoga o consentimento |

O `/summary` devolve `saldo_total`, `contas`, `transacoes_recentes` e `erros`.
Falha em um banco não derruba o resumo inteiro.

## 5. Como a Nizza usa os dados

O front envia o JWT também para o bot (`BOTS/main.py`). O bot:

1. tenta o tool calling (`consultar_saldos`);
2. se o modelo não chamar a ferramenta, injeta um resumo compacto no contexto
   quando a pergunta envolve finanças;
3. envia ao LLM apenas banco, tipo, saldo e transações recentes — **sem CPF,
   número de conta ou nome do titular**.

Sem JWT (ou sem conta conectada), a Nizza continua respondendo normalmente,
mas sem valores reais.

## 6. Teste rápido com sandbox

No widget, ative a opção "sandbox" (já vem com `includeSandbox: true`) e use:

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
  usuário vincule a conta de outra pessoa.
- O `DELETE /openfinance/items/{item_id}` revoga o consentimento na Pluggy.
- Não logamos `paymentData` (contém CPF/CNPJ de terceiros).
- Em produção: rotacione segredos, restrinja o CORS e remova
  `includeSandbox: true`.
