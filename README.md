# Organizz.ai

Aplicação de organização financeira e pessoal com backend FastAPI, frontend web
(React + Vite), aplicativo mobile (Expo/React Native) e a assistente **Nizza**
(bot com LangChain + Ollama). Integra Open Finance via Pluggy.

## Estrutura

```
.
├── BACKEND/              API FastAPI (auth, valores, agendas, compromissos,
│                         onboarding e Open Finance)
├── BOTS/                 Nizza (FastAPI + LangChain + WebSocket /robo/ws)
├── FRONTEND/
│   ├── web/              React 19 + Vite
│   └── mobile/           Expo + React Native
├── scripts/              Utilitários de manutenção
├── package.json          Workspace raiz (web + mobile)
└── SECURITY.md           Política e checklist de segredos
```

O JavaScript usa **npm workspaces**: existe um único `node_modules` na raiz do
repositório, compartilhado por web e mobile. O `metro.config.js` do mobile está
configurado para resolver pacotes a partir da raiz.

## Pré-requisitos

- Node.js 20+ e npm
- Python 3.11+
- MySQL 8
- Ollama com o modelo `llama3.2` (somente para a Nizza)

## Instalação (JavaScript)

Na raiz do repositório:

```bash
npm install
```

Isso instala as dependências da web e do mobile no `node_modules` da raiz.

Rodar a web:

```bash
npm run dev:web
```

Rodar o mobile:

```bash
npm run start:mobile
# ou
npm run android
```

## Instalação (backend)

Na raiz do repositório:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r BACKEND/requirements.txt

cp BACKEND/.env.example BACKEND/.env
# edite BACKEND/.env com DATABASE_URL, SECRET_KEY e credenciais Pluggy

cd BACKEND
alembic upgrade head
uvicorn main:app --host 0.0.0.0 --port 8000
```

> O `alembic.ini` e as migrations ficam em `BACKEND/`. Não use o antigo
> `alembic/` da raiz (removido).

## Nizza (bot)

Com o Ollama em execução:

```bash
cd BOTS
../.venv/bin/uvicorn main:app --host 0.0.0.0 --port 8001
```

O app mobile conecta em `ws://<IP-da-máquina>:8001/robo/ws`. Em produção,
defina `EXPO_PUBLIC_BOT_WS_URL` com uma URL `wss://`.

## Variáveis de ambiente

- `BACKEND/.env` — credenciais reais (nunca versionar). Modelo em
  `BACKEND/.env.example`.
- `FRONTEND/mobile/.env` — opcional em desenvolvimento. Modelo em
  `FRONTEND/mobile/.env.example`.
  - `EXPO_PUBLIC_API_URL`: URL da API (obrigatória em produção).
  - `EXPO_PUBLIC_BOT_WS_URL`: URL do WebSocket da Nizza (obrigatória em produção).

As variáveis `EXPO_PUBLIC_*` são embutidas no bundle. Após alterá-las, reinicie
o Expo com `npx expo start --clear`.

## Scripts úteis (raiz)

| Comando | Descrição |
| --- | --- |
| `npm run dev:web` | Vite em modo desenvolvimento |
| `npm run build:web` | Build de produção da web |
| `npm run lint:web` | Lint da web (oxlint) |
| `npm run start:mobile` | Expo start |
| `npm run android` | Expo no Android |
| `npm run ios` | Expo no iOS |

## Lembrete aos que estiverem lendo

Nunca, de jeito nenhum, em hipótese alguma, faça commit de `.env`, chaves ou bancos de dados locais. 
Consulte [`SECURITY.md`](SECURITY.md) para rotação de credenciais e limpeza de
histórico.
