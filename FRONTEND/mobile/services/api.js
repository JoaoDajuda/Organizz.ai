import {
    salvarTokens,
    obterAccessToken,
    obterRefreshToken,
    limparTokens
} from './authStorage';
import { obterHostDesenvolvimento } from './config';

// Resolve a URL da API conforme o ambiente:
// - EXPO_PUBLIC_API_URL tem prioridade (produção, staging, túnel).
// - Em desenvolvimento, reaproveita o host do bundler do Expo (IP da máquina).
// - Em produção sem configuração, não cai em localhost: falha explicitamente.
function resolverApiUrl() {
    const configurada = process.env.EXPO_PUBLIC_API_URL;

    if (configurada) {
        return configurada.replace(/\/+$/, '');
    }

    const host = obterHostDesenvolvimento();

    if (host) {
        return `http://${host}:8000`;
    }

    return null;
}

const API_URL = resolverApiUrl();

function obterApiUrl() {
    if (API_URL) {
        return API_URL;
    }

    throw new Error(
        'API não configurada. Defina EXPO_PUBLIC_API_URL no build de produção.'
    );
}

let renovacao = null;

async function renovarToken() {
    const refreshToken = await obterRefreshToken();

    if (!refreshToken) {
        throw new Error('Sessão expirada.');
    }

    const resposta = await fetch(`${obterApiUrl()}/auth/refresh`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${refreshToken}`
        }
    });

    if (!resposta.ok) {
        await limparTokens();
        throw new Error('Sessão expirada. Faça login novamente.');
    }

    const dados = await resposta.json();

    await salvarTokens(
        dados.acess_token,
        dados.refresh_token || refreshToken
    );

    return dados.acess_token;
}

async function requisicao(
    rota,
    metodo = 'GET',
    corpo = null,
    autenticado = true,
    repetir = true
) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (autenticado) {
        const token = await obterAccessToken();

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
    }

    const resposta = await fetch(`${obterApiUrl()}${rota}`, {
        method: metodo,
        headers,
        body: corpo !== null ? JSON.stringify(corpo) : undefined
    });

    if (resposta.status === 401 && autenticado && repetir) {
        if (!renovacao) {
            renovacao = renovarToken().finally(() => {
                renovacao = null;
            });
        }

        await renovacao;

        return requisicao(rota, metodo, corpo, autenticado, false);
    }

    if (resposta.status === 204) {
        return null;
    }

    const dados = await resposta.json().catch(() => null);

    if (!resposta.ok) {
        const detalhe = dados?.detail;

        const mensagem = Array.isArray(detalhe)
            ? detalhe.map(item => item.msg).join('\n')
            : typeof detalhe === 'string'
                ? detalhe
                : 'Não foi possível realizar a operação.';

        const erro = new Error(mensagem);
        erro.status = resposta.status;
        erro.dados = dados;

        throw erro;
    }

    return dados;
}

// Autenticação

export async function criarConta(nome, email, senha) {
    return requisicao('/auth/criar_conta', 'POST', {
        nome,
        email,
        senha,
        ativo: true,
        admin: false
    }, false);
}

export async function fazerLogin(email, senha) {
    const dados = await requisicao('/auth/fazer_login', 'POST', {
        email,
        senha
    }, false);

    await salvarTokens(dados.acess_token, dados.refresh_token);

    return dados;
}

export async function sair() {
    await limparTokens();
}

// Recuperação de senha

export function solicitarCodigo(email) {
    return requisicao('/auth/esqueci-senha', 'POST', {
        email
    }, false);
}

export function redefinirSenha(email, codigo, novaSenha) {
    return requisicao('/auth/resetar-senha', 'POST', {
        email,
        codigo,
        nova_senha: novaSenha
    }, false);
}

// Onboarding

export function buscarOnboarding() {
    return requisicao('/onboarding');
}

export function salvarOnboarding(dados) {
    return requisicao('/onboarding', 'PUT', dados);
}

// Agenda

export function listarAgendas() {
    return requisicao('/agendas');
}

export function criarAgenda(dados) {
    return requisicao('/agendas', 'POST', dados);
}

export function atualizarStatusAgenda(id, status) {
    return requisicao(`/agendas/${id}`, 'PATCH', { status });
}

export function excluirAgenda(id) {
    return requisicao(`/agendas/${id}`, 'DELETE');
}

// Compromissos recorrentes

export function listarCompromissos() {
    return requisicao('/compromissos');
}

export function criarCompromisso(dados) {
    return requisicao('/compromissos', 'POST', dados);
}

export function atualizarCompromisso(id, dados) {
    return requisicao(`/compromissos/${id}`, 'PUT', dados);
}

export function excluirCompromisso(id) {
    return requisicao(`/compromissos/${id}`, 'DELETE');
}

// Finanças

export function listarValores() {
    return requisicao('/valores');
}

export function criarValor(dados) {
    return requisicao('/valores', 'POST', dados);
}

export function excluirValor(id) {
    return requisicao(`/valores/${id}`, 'DELETE');
}

// Open Finance (Pluggy)

export function criarConnectToken() {
    return requisicao('/openfinance/connect-token', 'POST');
}

export async function listarConexoesBancarias() {
    const dados = await requisicao('/openfinance/items');

    return dados?.results ?? [];
}

export function salvarConexaoBancaria(itemId) {
    return requisicao('/openfinance/items', 'POST', {
        item_id: itemId
    });
}

export async function obterResumoOpenFinance(dias = 30) {
    try {
        return await requisicao(`/openfinance/summary?dias=${dias}`);
    } catch (e) {
        // Sem conexões o backend responde 404; tratamos como "sem resumo".
        if (e.status === 404) {
            return null;
        }

        throw e;
    }
}

export function revogarConexaoBancaria(itemId) {
    return requisicao(
        `/openfinance/items/${encodeURIComponent(itemId)}`,
        'DELETE'
    );
}
