// Configuração do Metro para o monorepo (npm workspaces).
//
// O `node_modules` é único e fica na raiz do repositório. Sem esta
// configuração, o Metro do Expo procura dependências apenas em
// FRONTEND/mobile/node_modules e falha ao resolver pacotes do workspace.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Observa o repositório inteiro (hot reload de dependências compartilhadas).
config.watchFolders = [workspaceRoot];

// Procura primeiro no projeto e depois no node_modules da raiz.
config.resolver.nodeModulesPaths = [
    path.resolve(projectRoot, 'node_modules'),
    path.resolve(workspaceRoot, 'node_modules')
];

// Evita que o Metro suba a árvore e carregue cópias duplicadas
// (ex.: duas versões de React), o que quebra os hooks.
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
