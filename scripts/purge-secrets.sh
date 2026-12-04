#!/usr/bin/env bash
#
# Remove BACKEND/.env e BACKEND/banco.db de TODO o histórico do Git e força
# o push. Leia SECURITY.md e rotacione as credenciais ANTES de executar.
#
# Uso:
#   CONFIRM=yes ./scripts/purge-secrets.sh
#
set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

if [ "${CONFIRM:-}" != "yes" ]; then
    echo "Este script reescreve o histórico e faz force-push."
    echo "Leia SECURITY.md, rotacione as credenciais e rode:"
    echo "  CONFIRM=yes ./scripts/purge-secrets.sh"
    exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
    echo "ERRO: a árvore de trabalho não está limpa."
    echo "Faça commit ou stash das alterações antes de continuar."
    exit 1
fi

if ! command -v git-filter-repo >/dev/null 2>&1; then
    echo "ERRO: git-filter-repo não encontrado."
    echo "Arch Linux: sudo pacman -S git-filter-repo"
    echo "Ou:         pip install --user git-filter-repo"
    exit 1
fi

ORIGIN_URL="$(git remote get-url origin)"
BACKUP_DIR="/tmp/opencode/organizz-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "Criando backup espelhado em: $BACKUP_DIR/repo.git"
git clone --mirror "$REPO_ROOT" "$BACKUP_DIR/repo.git"

echo "Buscando todas as branches e tags..."
git fetch --all --tags --prune

# Garante que todas as branches remotas existam localmente antes do filter.
git for-each-ref --format='%(refname:short)' refs/remotes/origin \
    | grep -v '^origin/HEAD$' \
    | while read -r ref; do
        branch="${ref#origin/}"
        if ! git show-ref --verify --quiet "refs/heads/$branch"; then
            git branch "$branch" "$ref"
        fi
    done

echo "Removendo BACKEND/.env e BACKEND/banco.db do histórico..."
git filter-repo --force \
    --path BACKEND/.env \
    --path BACKEND/banco.db \
    --invert-paths

# O filter-repo remove o remote; restaura a URL original.
git remote add origin "$ORIGIN_URL"

echo "Forçando push de todas as branches e tags..."
git push --force --all origin
git push --force --tags origin

echo
echo "Concluído. Verifique:"
echo "  git log --all --oneline -- BACKEND/.env"
echo "  git log --all --oneline -- BACKEND/banco.db"
