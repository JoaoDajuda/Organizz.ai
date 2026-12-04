import { useEffect, useMemo, useRef, useState } from "react"
import {
    CriarConnectToken,
    ListarConexoesBancarias,
    ObterResumoOpenFinance,
    RevogarConexaoBancaria,
    SalvarConexaoBancaria,
} from "../../services/api.js"
import { INCLUIR_SANDBOX, carregarPluggyConnect } from "../../services/pluggy.js"
import "./OpenFinance.css"

const formatoMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
})

const TIPOS_CONTA = {
    BANK: "Conta bancária",
    CREDIT: "Cartão de crédito",
}

const SUBTIPOS_CONTA = {
    CHECKING_ACCOUNT: "Conta corrente",
    SAVINGS_ACCOUNT: "Poupança",
    CREDIT_CARD: "Cartão de crédito",
}

const STATUS_CONEXAO = {
    CREATING: "Criando",
    UPDATED: "Atualizada",
    UPDATING: "Atualizando",
    OUTDATED: "Desatualizada",
    LOGIN_ERROR: "Erro de login",
    WAITING_USER_INPUT: "Aguardando você",
    WAITING_USER_ACTION: "Aguardando ação",
    USER_AUTHORIZATION_PENDING: "Autorização pendente",
}

const PERIODOS = [
    { value: 7, label: "7 dias" },
    { value: 30, label: "30 dias" },
    { value: 90, label: "90 dias" },
]

function formatarMoeda(valor) {
    const numero = Number(valor)
    return Number.isFinite(numero) ? formatoMoeda.format(numero) : "—"
}

function formatarData(valor) {
    if (!valor) return "—"
    const texto = String(valor).slice(0, 10)
    const [ano, mes, dia] = texto.split("-")
    if (!ano || !mes || !dia) return texto
    return `${dia}/${mes}/${ano}`
}

function descreverTipo(conta) {
    const tipo = TIPOS_CONTA[conta?.tipo] || "Conta"
    const subtipo = SUBTIPOS_CONTA[conta?.subtipo]
    return subtipo ? `${tipo} · ${subtipo}` : tipo
}

function descreverStatus(status) {
    if (!status) return "Status desconhecido"
    return STATUS_CONEXAO[status] || String(status)
}

export default function OpenFinance({ onResumo }) {
    const [conexoes, setConexoes] = useState([])
    const [resumo, setResumo] = useState(null)
    const [dias, setDias] = useState(30)
    const [versao, setVersao] = useState(0)
    const [carregando, setCarregando] = useState(true)
    const [conectando, setConectando] = useState(false)
    const [revogando, setRevogando] = useState(null)
    const [erro, setErro] = useState("")
    const [erroStatus, setErroStatus] = useState(null)
    const [aviso, setAviso] = useState("")

    // Mantém o callback sempre atual sem colocá-lo nas dependências do efeito
    // (evita recarregar os dados a cada render do componente pai).
    const onResumoRef = useRef(onResumo)
    useEffect(() => {
        onResumoRef.current = onResumo
    }, [onResumo])

    useEffect(() => {
        let ativo = true

        async function carregar() {
            setCarregando(true)
            setErro("")
            setErroStatus(null)

            try {
                const lista = await ListarConexoesBancarias()
                if (!ativo) return
                setConexoes(lista)

                if (lista.length === 0) {
                    setResumo(null)
                    onResumoRef.current?.({ conexoes: [], resumo: null })
                    return
                }

                const dados = await ObterResumoOpenFinance(dias)
                if (!ativo) return
                setResumo(dados)
                onResumoRef.current?.({ conexoes: lista, resumo: dados })
            } catch (error) {
                if (!ativo) return
                setErro(error.message || "Não foi possível carregar os dados bancários.")
                setErroStatus(error.status ?? null)
            } finally {
                if (ativo) setCarregando(false)
            }
        }

        carregar()

        return () => {
            ativo = false
        }
    }, [dias, versao])

    const conexoesPorItem = useMemo(
        () => new Map((resumo?.conexoes ?? []).map((conexao) => [conexao.item_id, conexao])),
        [resumo]
    )

    function recarregar() {
        setVersao((atual) => atual + 1)
    }

    async function conectarBanco() {
        if (conectando) return

        setConectando(true)
        setErro("")
        setErroStatus(null)
        setAviso("")

        try {
            const { accessToken } = await CriarConnectToken()
            if (!accessToken) {
                throw new Error("O backend não retornou o token de conexão.")
            }

            const PluggyConnect = await carregarPluggyConnect()

            let widget
            widget = new PluggyConnect({
                connectToken: accessToken,
                includeSandbox: INCLUIR_SANDBOX,
                language: "pt",
                theme: "dark",
                onSuccess: async ({ item }) => {
                    try {
                        if (!item?.id) {
                            throw new Error("A Pluggy não retornou o identificador da conexão.")
                        }
                        await SalvarConexaoBancaria(item.id)
                        setAviso("Banco conectado! Carregando seus saldos...")
                        recarregar()
                    } catch (error) {
                        setErro(error.message || "Não foi possível salvar a conexão bancária.")
                    } finally {
                        setConectando(false)
                        try {
                            widget?.close?.()
                        } catch {
                            // O widget pode já estar fechado.
                        }
                    }
                },
                onError: (evento) => {
                    setErro(evento?.message || "Não foi possível conectar o banco.")
                    setConectando(false)
                },
                onClose: () => setConectando(false),
            })

            widget.init()
        } catch (error) {
            setErro(error.message || "Não foi possível abrir o widget do banco.")
            setConectando(false)
        }
    }

    async function revogarConexao(itemId) {
        const confirmado = window.confirm(
            "Revogar o acesso a esta conexão bancária? Os saldos deixarão de ser atualizados."
        )
        if (!confirmado) return

        setRevogando(itemId)
        setErro("")
        setAviso("")

        try {
            await RevogarConexaoBancaria(itemId)
            setAviso("Conexão revogada. O banco não será mais consultado.")
            recarregar()
        } catch (error) {
            setErro(error.message || "Não foi possível revogar a conexão bancária.")
        } finally {
            setRevogando(null)
        }
    }

    const semConexoes = !carregando && conexoes.length === 0
    const naoConfigurado = erroStatus === 503

    return (
        <section className="openfinance" aria-labelledby="openfinance-titulo">
            <header className="openfinance__cabecalho">
                <div className="openfinance__introducao">
                    <p className="openfinance__eyebrow">OPEN FINANCE</p>
                    <h2 id="openfinance-titulo">Contas bancárias</h2>
                    <p className="openfinance__descricao">
                        Conecte seus bancos para acompanhar saldos e transações reais.
                        Você pode revogar o acesso quando quiser.
                    </p>
                </div>

                <div className="openfinance__acoes">
                    <button
                        type="button"
                        className="openfinance__botao openfinance__botao--primario"
                        onClick={conectarBanco}
                        disabled={conectando || naoConfigurado}
                    >
                        {conectando ? "Conectando..." : "Conectar banco"}
                    </button>

                    {conexoes.length > 0 && (
                        <button
                            type="button"
                            className="openfinance__botao openfinance__botao--secundario"
                            onClick={recarregar}
                            disabled={carregando}
                        >
                            Atualizar
                        </button>
                    )}

                    <label className="openfinance__periodo">
                        <span>Período</span>
                        <select
                            value={dias}
                            onChange={(evento) => setDias(Number(evento.target.value))}
                            disabled={carregando || conexoes.length === 0}
                        >
                            {PERIODOS.map((periodo) => (
                                <option key={periodo.value} value={periodo.value}>
                                    {periodo.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </header>

            {erro && (
                <p className="openfinance__mensagem openfinance__mensagem--erro" role="alert">
                    {erro}
                </p>
            )}
            {aviso && (
                <p className="openfinance__mensagem openfinance__mensagem--sucesso" role="status">
                    {aviso}
                </p>
            )}

            {naoConfigurado && (
                <p className="openfinance__dica">
                    No backend, defina <code>PLUGGY_CLIENT_ID</code> e{" "}
                    <code>PLUGGY_CLIENT_SECRET</code> em <code>BACKEND/.env</code> e
                    reinicie o servidor.
                </p>
            )}

            {carregando && (
                <p className="openfinance__estado" role="status">
                    Carregando dados bancários...
                </p>
            )}

            {semConexoes && !naoConfigurado && (
                <div className="openfinance__vazio">
                    <p>Nenhum banco conectado ainda.</p>
                    <p>
                        Use <strong>Conectar banco</strong> para autorizar a leitura de
                        saldos e transações via Open Finance.
                    </p>
                    {INCLUIR_SANDBOX && (
                        <p className="openfinance__dica">
                            Ambiente de testes: no sandbox, use usuário{" "}
                            <code>user-ok</code>, senha <code>password-ok</code> e MFA{" "}
                            <code>123456</code>.
                        </p>
                    )}
                </div>
            )}

            {!carregando && conexoes.length > 0 && resumo && (
                <>
                    <div className="openfinance__resumo">
                        <div className="openfinance__card">
                            <span className="openfinance__rotulo">Saldo em contas</span>
                            <span className="openfinance__valor openfinance__valor--positivo">
                                {formatarMoeda(resumo.saldo_total)}
                            </span>
                        </div>
                        <div className="openfinance__card">
                            <span className="openfinance__rotulo">Contas conectadas</span>
                            <span className="openfinance__valor">{resumo.contas?.length ?? 0}</span>
                        </div>
                        <div className="openfinance__card">
                            <span className="openfinance__rotulo">Transações no período</span>
                            <span className="openfinance__valor">
                                {resumo.total_transacoes ?? 0}
                            </span>
                        </div>
                        <div className="openfinance__card">
                            <span className="openfinance__rotulo">Período analisado</span>
                            <span className="openfinance__valor">
                                {resumo.periodo_dias ?? dias} dias
                            </span>
                        </div>
                    </div>

                    {resumo.erros?.length > 0 && (
                        <div className="openfinance__aviso" role="status">
                            <p>Alguns dados não puderam ser atualizados agora:</p>
                            <ul>
                                {resumo.erros.map((item, indice) => (
                                    <li key={`${item.item_id}-${item.conta_id ?? indice}`}>
                                        {item.erro}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="openfinance__grade">
                        <div className="openfinance__bloco openfinance__bloco--rolavel">
                            <h3 className="openfinance__titulo-bloco">Contas</h3>
                            {resumo.contas?.length ? (
                                <ul className="openfinance__contas">
                                    {resumo.contas.map((conta) => (
                                        <li key={conta.id} className="openfinance__conta">
                                            <div className="openfinance__conta-info">
                                                <p className="openfinance__conta-nome">
                                                    {conta.nome || descreverTipo(conta)}
                                                </p>
                                                <p className="openfinance__conta-banco">
                                                    {conta.banco || "Banco conectado"} ·{" "}
                                                    {descreverTipo(conta)}
                                                </p>
                                                {conta.tipo === "CREDIT" &&
                                                    conta.limite_disponivel != null && (
                                                        <p className="openfinance__conta-detalhe">
                                                            Limite disponível:{" "}
                                                            {formatarMoeda(conta.limite_disponivel)}
                                                        </p>
                                                    )}
                                                {conta.tipo === "CREDIT" &&
                                                    conta.vencimento_fatura && (
                                                        <p className="openfinance__conta-detalhe">
                                                            Fatura vence em{" "}
                                                            {formatarData(conta.vencimento_fatura)}
                                                        </p>
                                                    )}
                                            </div>
                                            <span
                                                className={`openfinance__saldo ${
                                                    Number(conta.saldo) < 0
                                                        ? "openfinance__saldo--negativo"
                                                        : ""
                                                }`}
                                            >
                                                {formatarMoeda(conta.saldo)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="openfinance__vazio-lista">
                                    Nenhuma conta encontrada para esta conexão.
                                </p>
                            )}
                        </div>

                        <div className="openfinance__bloco openfinance__bloco--rolavel">
                            <h3 className="openfinance__titulo-bloco">Transações recentes</h3>
                            {resumo.transacoes_recentes?.length ? (
                                <ul className="openfinance__transacoes">
                                    {resumo.transacoes_recentes.map((transacao) => (
                                        <li key={transacao.id} className="openfinance__transacao">
                                            <span className="openfinance__transacao-data">
                                                {formatarData(transacao.data)}
                                            </span>
                                            <span className="openfinance__transacao-descricao">
                                                <span className="openfinance__transacao-nome">
                                                    {transacao.descricao || "Transação"}
                                                </span>
                                                {transacao.categoria && (
                                                    <span className="openfinance__transacao-categoria">
                                                        {transacao.categoria}
                                                    </span>
                                                )}
                                            </span>
                                            <span
                                                className={`openfinance__transacao-valor ${
                                                    Number(transacao.valor) < 0
                                                        ? "openfinance__transacao-valor--saida"
                                                        : "openfinance__transacao-valor--entrada"
                                                }`}
                                            >
                                                {formatarMoeda(transacao.valor)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="openfinance__vazio-lista">
                                    Nenhuma transação encontrada neste período.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="openfinance__bloco openfinance__bloco--rolavel">
                        <h3 className="openfinance__titulo-bloco">Conexões autorizadas</h3>
                        <ul className="openfinance__conexoes">
                            {conexoes.map((conexao) => {
                                const info = conexoesPorItem.get(conexao.item_id)
                                const status = info?.status || conexao.status
                                return (
                                    <li key={conexao.item_id} className="openfinance__conexao">
                                        <div>
                                            <p className="openfinance__conexao-banco">
                                                {info?.banco || "Banco conectado"}
                                            </p>
                                            <p className="openfinance__conexao-status">
                                                Status: {descreverStatus(status)}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            className="openfinance__botao openfinance__botao--perigo"
                                            onClick={() => revogarConexao(conexao.item_id)}
                                            disabled={revogando === conexao.item_id}
                                        >
                                            {revogando === conexao.item_id
                                                ? "Revogando..."
                                                : "Revogar acesso"}
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </>
            )}
        </section>
    )
}
