const PLUGGY_SCRIPT_URL =
    import.meta.env.VITE_PLUGGY_CONNECT_URL ||
    "https://cdn.pluggy.ai/pluggy-connect/v2.7.0/pluggy-connect.js";

// O sandbox é útil no desenvolvimento/demonstração, mas não deve aparecer
// em produção. Pode ser forçado com VITE_PLUGGY_INCLUDE_SANDBOX=true|false.
export const INCLUIR_SANDBOX = import.meta.env.VITE_PLUGGY_INCLUDE_SANDBOX
    ? import.meta.env.VITE_PLUGGY_INCLUDE_SANDBOX === "true"
    : import.meta.env.DEV;

let promessaCarregamento = null;

/**
 * Carrega o script do widget da Pluggy via CDN e resolve com o construtor
 * global `window.PluggyConnect`. O carregamento é compartilhado entre
 * chamadas para não inserir o script mais de uma vez.
 */
export function carregarPluggyConnect() {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("O widget da Pluggy só funciona no navegador."));
    }
    if (window.PluggyConnect) {
        return Promise.resolve(window.PluggyConnect);
    }
    if (promessaCarregamento) {
        return promessaCarregamento;
    }

    promessaCarregamento = new Promise((resolve, reject) => {
        const existente = document.querySelector('script[data-pluggy-connect="true"]');
        if (existente) {
            existente.addEventListener("load", () => {
                if (window.PluggyConnect) resolve(window.PluggyConnect);
                else reject(new Error("O widget da Pluggy não foi inicializado."));
            });
            existente.addEventListener("error", () => {
                reject(new Error("Falha ao carregar o widget da Pluggy."));
            });
            return;
        }

        const script = document.createElement("script");
        script.src = PLUGGY_SCRIPT_URL;
        script.async = true;
        script.dataset.pluggyConnect = "true";
        script.onload = () => {
            if (window.PluggyConnect) {
                resolve(window.PluggyConnect);
            } else {
                reject(new Error("O widget da Pluggy não foi inicializado."));
            }
        };
        script.onerror = () => {
            reject(
                new Error(
                    "Não foi possível carregar o widget da Pluggy. Verifique sua conexão."
                )
            );
        };
        document.body.appendChild(script);
    }).catch((erro) => {
        // Permite tentar de novo depois de uma falha de rede.
        promessaCarregamento = null;
        throw erro;
    });

    return promessaCarregamento;
}
