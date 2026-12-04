import axios from "axios";

const apiBaseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
    baseURL: apiBaseURL,
    headers: { "Content-Type": "application/json" }
});

function registrarFalhaApi(operacao, error) {
    const response = error.response;
    const detail = response?.data?.detail;
    const safeDetail = typeof detail === "string"
        ? detail
        : Array.isArray(detail)
            ? `${detail.length} erro(s) de validação`
            : undefined;
    const diagnostico = {
        status: response?.status ?? "sem resposta HTTP",
        codigo: response?.headers?.["x-error-code"] || error.code || "desconhecido",
        requestId: response?.headers?.["x-request-id"],
        detalhe: safeDetail,
    };

    console.error(`[API] ${operacao} falhou`, diagnostico);
    return diagnostico;
}

export async function CadastrarUsuario(nome, email, senha) {
    try {
        const response = await api.post("auth/criar_conta", { nome, email, senha, ativo: true , admin: false });
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("POST /auth/criar_conta", error);
        const mensagem = diagnostico.detalhe
            || `Não foi possível cadastrar (HTTP ${diagnostico.status}; ${diagnostico.codigo}).`;
        throw new Error(mensagem);
    }
}

export async function LoginUsuario(email, senha) {
    try {
        const response = await api.post("auth/fazer_login", { email, senha });
        const { acess_token, refresh_token } = response.data;
        localStorage.setItem("acess_token", acess_token);
        localStorage.setItem("refresh_token", refresh_token);
        return response.data;
    } catch (error) {
        const mensagem = error.response?.data?.detail || "Erro ao fazer login";
        throw new Error(mensagem);
    }
}

export async function ObterOnboarding() {
    try {
        const response = await api.get("/onboarding");
        return response.data;
    } catch (error) {
        const mensagem = error.response?.data?.detail || "Não foi possível carregar seu perfil financeiro";
        throw new Error(mensagem);
    }
}

export async function SalvarOnboarding(respostas) {
    try {
        const response = await api.put("/onboarding", respostas);
        return response.data;
    } catch (error) {
        const mensagem = error.response?.data?.detail || "Não foi possível salvar seu perfil financeiro";
        throw new Error(mensagem);
    }
}

export async function ListarAgendas() {
    try {
        const response = await api.get("/agendas");
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("GET /agendas", error);
        throw new Error(diagnostico.detalhe || "Não foi possível carregar suas tarefas.");
    }
}

export async function CriarAgenda(agenda) {
    try {
        const response = await api.post("/agendas", agenda);
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("POST /agendas", error);
        throw new Error(diagnostico.detalhe || "Não foi possível salvar a tarefa.");
    }
}

export async function AtualizarStatusAgenda(idAgenda, status) {
    try {
        const response = await api.patch(`/agendas/${idAgenda}`, { status });
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi(`PATCH /agendas/${idAgenda}`, error);
        throw new Error(diagnostico.detalhe || "Não foi possível atualizar a tarefa.");
    }
}

export async function ExcluirAgenda(idAgenda) {
    try {
        await api.delete(`/agendas/${idAgenda}`);
    } catch (error) {
        const diagnostico = registrarFalhaApi(`DELETE /agendas/${idAgenda}`, error);
        throw new Error(diagnostico.detalhe || "Não foi possível excluir a tarefa.");
    }
}

export async function ListarCompromissos() {
    try {
        const response = await api.get("/compromissos");
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("GET /compromissos", error);
        throw new Error(diagnostico.detalhe || "Não foi possível carregar seus compromissos.");
    }
}

export async function CriarCompromisso(compromisso) {
    try {
        const response = await api.post("/compromissos", compromisso);
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("POST /compromissos", error);
        throw new Error(diagnostico.detalhe || "Não foi possível salvar o compromisso.");
    }
}

export async function AtualizarCompromisso(idCompromisso, compromisso) {
    try {
        const response = await api.put(`/compromissos/${idCompromisso}`, compromisso);
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi(`PUT /compromissos/${idCompromisso}`, error);
        throw new Error(diagnostico.detalhe || "Não foi possível atualizar o compromisso.");
    }
}

export async function RemoverCompromisso(idCompromisso) {
    try {
        await api.delete(`/compromissos/${idCompromisso}`);
    } catch (error) {
        const diagnostico = registrarFalhaApi(`DELETE /compromissos/${idCompromisso}`, error);
        throw new Error(diagnostico.detalhe || "Não foi possível remover o compromisso.");
    }
}

export async function ListarValores() {
    try {
        const response = await api.get("/valores");
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("GET /valores", error);
        throw new Error(diagnostico.detalhe || "Não foi possível carregar suas movimentações.");
    }
}

export async function CriarValor(valor) {
    try {
        const response = await api.post("/valores", valor);
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("POST /valores", error);
        throw new Error(diagnostico.detalhe || "Não foi possível registrar o valor.");
    }
}

export async function ExcluirValor(idValor) {
    try {
        await api.delete(`/valores/${idValor}`);
    } catch (error) {
        const diagnostico = registrarFalhaApi(`DELETE /valores/${idValor}`, error);
        throw new Error(diagnostico.detalhe || "Não foi possível excluir a movimentação.");
    }
}

function criarErroApi(mensagem, diagnostico) {
    const erro = new Error(mensagem);
    erro.status = diagnostico?.status;
    erro.codigo = diagnostico?.codigo;
    return erro;
}

export async function CriarConnectToken() {
    try {
        const response = await api.post("/openfinance/connect-token");
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("POST /openfinance/connect-token", error);
        throw criarErroApi(
            diagnostico.detalhe || "Não foi possível iniciar a conexão com o banco.",
            diagnostico
        );
    }
}

export async function ListarConexoesBancarias() {
    try {
        const response = await api.get("/openfinance/items");
        return response.data?.results ?? [];
    } catch (error) {
        const diagnostico = registrarFalhaApi("GET /openfinance/items", error);
        throw criarErroApi(
            diagnostico.detalhe || "Não foi possível carregar suas conexões bancárias.",
            diagnostico
        );
    }
}

export async function SalvarConexaoBancaria(itemId) {
    try {
        const response = await api.post("/openfinance/items", { item_id: itemId });
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi("POST /openfinance/items", error);
        throw criarErroApi(
            diagnostico.detalhe || "Não foi possível salvar a conexão bancária.",
            diagnostico
        );
    }
}

export async function ObterResumoOpenFinance(dias = 30) {
    try {
        const response = await api.get("/openfinance/summary", { params: { dias } });
        return response.data;
    } catch (error) {
        // 404 significa "nenhuma conta conectada", não é uma falha real.
        if (error.response?.status === 404) return null;
        const diagnostico = registrarFalhaApi("GET /openfinance/summary", error);
        throw criarErroApi(
            diagnostico.detalhe || "Não foi possível carregar o resumo bancário.",
            diagnostico
        );
    }
}

export async function RevogarConexaoBancaria(itemId) {
    try {
        const response = await api.delete(`/openfinance/items/${encodeURIComponent(itemId)}`);
        return response.data;
    } catch (error) {
        const diagnostico = registrarFalhaApi(`DELETE /openfinance/items/${itemId}`, error);
        throw criarErroApi(
            diagnostico.detalhe || "Não foi possível revogar a conexão bancária.",
            diagnostico
        );
    }
}

// Para enviar o token em toda requisição
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("acess_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Renova o token quando expira
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const status = error.response?.status;

        if (status === 401 && !original._retry && !original.url.includes("auth/")) {
            original._retry = true;
            try {
                const refresh = localStorage.getItem("refresh_token");
                const { data } = await axios.get(`${apiBaseURL}/auth/refresh`, {
                    headers: { Authorization: `Bearer ${refresh}` },
                });
                localStorage.setItem("acess_token", data.acess_token);
                original.headers.Authorization = `Bearer ${data.acess_token}`;
                return api(original);
            } catch {
                Logout();
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export function Logout() {
    localStorage.removeItem("acess_token");
    localStorage.removeItem("refresh_token");
}

export async function EsqueciSenha(email) {
    try {
        const response = await api.post("auth/esqueci-senha", { email });
        return response.data;
    } catch (error) {
        const mensagem = error.response?.data?.detail || "Erro ao solicitar redefinição de senha";
        throw new Error(mensagem);
    }
}

export async function RedefinirSenha(email, codigo, novaSenha) {
    try {
        const response = await api.post("auth/resetar-senha", {
            email,
            codigo,
            nova_senha: novaSenha,
        });
        return response.data;
    } catch (error) {
        const mensagem = error.response?.data?.detail || "Erro ao redefinir senha";
        throw new Error(mensagem);
    }
}

