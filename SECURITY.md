# Segurança e segredos

## Regra principal

Nunca versione arquivos com credenciais: `.env`, chaves privadas, tokens ou
bancos de dados locais. O `.gitignore` da raiz já bloqueia esses arquivos.

Use sempre os modelos:

- `BACKEND/.env.example`
- `FRONTEND/mobile/.env.example`

## Histórico do Git

O arquivo `BACKEND/.env` foi commitado no passado e permanece no histórico de
`main` e de outras branches remotas. Remover do índice **não** remove do
histórico: qualquer pessoa com acesso ao repositório consegue recuperar os
valores em commits antigos.

### 1. Rotacione as credenciais (faça isto primeiro)

Considere comprometidas todas as chaves que já estiveram no `.env`:

- [ ] `SECRET_KEY` — gere uma nova chave aleatória. Isso invalida todos os JWT
      emitidos; os usuários precisarão fazer login de novo.
- [ ] `EMAIL_SENHA` — revogue a senha de app de e-mail e gere outra.
- [ ] Senha do MySQL em `DATABASE_URL` — altere a senha do usuário do banco e
      atualize o `.env`.
- [ ] `PLUGGY_CLIENT_SECRET` — gere um novo segredo no dashboard da Pluggy.
- [ ] Verifique alertas de *secret scanning* no GitHub.

Gere uma `SECRET_KEY` nova com:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

### 2. Purge do histórico

Depois de rotacionar e de commitar a reorganização, execute:

```bash
./scripts/purge-secrets.sh
```

O script:

1. exige árvore de trabalho limpa;
2. cria um backup espelhado em `/tmp`;
3. remove `BACKEND/.env` e `BACKEND/banco.db` de **todo** o histórico;
4. força o push de todas as branches e tags.

> **Atenção:** reescrever histórico e fazer force-push é destrutivo. Combine
> com todos os colaboradores. Quem tiver clones antigos precisará clonar de
> novo.

### 3. Verificação

```bash
git log --all --oneline -- BACKEND/.env
git log --all --oneline -- BACKEND/banco.db
```

Ambos devem retornar vazio. No GitHub, use a busca de código para confirmar que
não há mais `.env` exposto.

> O GitHub pode manter commits inacessíveis em cache por um tempo. Se o
> repositório for público, considere abrir um chamado no suporte do GitHub
> para limpar as visualizações em cache.

## Boas práticas

- Não use `git add -f` em arquivos ignorados.
- Revise `git diff --cached` antes de commitar.
- Prefira variáveis de ambiente do sistema em produção.
- Em CI/CD, use *secrets* do provedor, nunca arquivos versionados.
