import { useEffect, useMemo, useState } from "react"
import CalendarGrid, { DayUsageDashboard } from "../../components/Calendar/Calendar.jsx"
import CompromissoModal from "../../components/Compromisso/Compromisso.jsx"
import { descreverCompromisso, eventosCompromissosComoAgendas } from "../../components/Compromisso/compromisso.js"
import Task from "../../components/Task/Task.jsx"
import {
    AtualizarCompromisso,
    AtualizarStatusAgenda,
    CriarAgenda,
    CriarCompromisso,
    ExcluirAgenda,
    ListarAgendas,
    ListarCompromissos,
    RemoverCompromisso,
} from "../../services/api.js"
import './Rotina.css';

function dataAtualLocal() {
    const hoje = new Date()
    return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
}

function inicioDoDiaLocal(deslocamentoDias = 0) {
    const data = new Date()
    data.setHours(0, 0, 0, 0)
    data.setDate(data.getDate() + deslocamentoDias)
    return data
}

export default function Rotina() {
    const [agendas, setAgendas] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState("")
    const [dataSelecionada, setDataSelecionada] = useState(dataAtualLocal)
    const [compromissos, setCompromissos] = useState([])
    const [compromissoSelecionado, setCompromissoSelecionado] = useState(null)
    const [compromissoModalAberto, setCompromissoModalAberto] = useState(false)
    const [erroCompromissos, setErroCompromissos] = useState("")

    useEffect(() => {
        let ativo = true

        ListarAgendas()
            .then((dados) => {
                if (ativo) setAgendas(dados)
            })
            .catch((error) => {
                if (ativo) setErro(error.message || "Não foi possível carregar suas tarefas.")
            })
            .finally(() => {
                if (ativo) setCarregando(false)
            })

        return () => {
            ativo = false
        }
    }, [])

    useEffect(() => {
        let ativo = true

        ListarCompromissos()
            .then((dados) => {
                if (ativo) setCompromissos(dados)
            })
            .catch((error) => {
                if (ativo) setErroCompromissos(error.message || "Não foi possível carregar seus compromissos.")
            })

        return () => {
            ativo = false
        }
    }, [])

    async function criarAgenda(dados) {
        const criada = await CriarAgenda(dados)
        setAgendas((atuais) => [...atuais, criada])
        return criada
    }

    async function atualizarStatus(idAgenda, status) {
        const atualizada = await AtualizarStatusAgenda(idAgenda, status)
        setAgendas((atuais) => atuais.map((agenda) => (
            agenda.id_agenda === atualizada.id_agenda ? atualizada : agenda
        )))
    }

    async function excluirAgenda(idAgenda) {
        await ExcluirAgenda(idAgenda)
        setAgendas((atuais) => atuais.filter((agenda) => agenda.id_agenda !== Number(idAgenda)))
    }

    function abrirNovoCompromisso() {
        setCompromissoSelecionado(null)
        setCompromissoModalAberto(true)
    }

    function abrirCompromisso(compromisso) {
        setCompromissoSelecionado(compromisso)
        setCompromissoModalAberto(true)
    }

    function fecharModalCompromisso() {
        setCompromissoModalAberto(false)
        setCompromissoSelecionado(null)
    }

    async function salvarCompromisso(dados) {
        if (compromissoSelecionado) {
            const atualizado = await AtualizarCompromisso(compromissoSelecionado.id_compromisso, dados)
            setCompromissos((atuais) => atuais.map((compromisso) => (
                compromisso.id_compromisso === atualizado.id_compromisso ? atualizado : compromisso
            )))
        } else {
            const criado = await CriarCompromisso(dados)
            setCompromissos((atuais) => [...atuais, criado])
        }
        setErroCompromissos("")
        fecharModalCompromisso()
    }

    async function removerCompromisso() {
        if (!compromissoSelecionado) return
        await RemoverCompromisso(compromissoSelecionado.id_compromisso)
        setCompromissos((atuais) => atuais.filter(
            (compromisso) => compromisso.id_compromisso !== compromissoSelecionado.id_compromisso
        ))
        setErroCompromissos("")
        fecharModalCompromisso()
    }

    // Ocorrências dos compromissos para hoje e os próximos 7 dias, exibidas
    // como itens somente leitura na lista de tarefas.
    const compromissosDaSemana = useMemo(() => {
        const ativos = compromissos.filter((compromisso) => compromisso.ativo)
        if (ativos.length === 0) return []

        const inicio = inicioDoDiaLocal()
        const fim = inicioDoDiaLocal(8)

        return eventosCompromissosComoAgendas(ativos, inicio, fim)
    }, [compromissos])

    const agendasDoDia = useMemo(() => {
        const ativos = compromissos.filter((compromisso) => compromisso.ativo)
        if (ativos.length === 0) return agendas

        const inicio = new Date(`${dataSelecionada}T00:00:00`)
        if (Number.isNaN(inicio.getTime())) return agendas
        const fim = new Date(inicio)
        fim.setDate(fim.getDate() + 1)

        return [...agendas, ...eventosCompromissosComoAgendas(ativos, inicio, fim)]
    }, [agendas, compromissos, dataSelecionada])

    return (
        <div className="PaginaRotina">
            <div className="rotinaTop">
                <div className="rotinaLeft">
                    <div className="rotinaToolbar">
                        <div className="rotinaCompromissos">
                            <span className="rotinaCompromissos__rotulo">Compromissos diários</span>
                            {compromissos.length === 0 ? (
                                <span className="rotinaCompromissos__vazio">
                                    Nenhum compromisso configurado
                                </span>
                            ) : (
                                <ul className="rotinaCompromissos__lista">
                                    {compromissos.map((compromisso) => (
                                        <li key={compromisso.id_compromisso}>
                                            <button
                                                type="button"
                                                className={`compromissoChip${compromisso.ativo ? "" : " compromissoChip--inativo"}`}
                                                onClick={() => abrirCompromisso(compromisso)}
                                                title="Editar compromisso"
                                            >
                                                <strong>{compromisso.titulo}</strong>
                                                <span>{descreverCompromisso(compromisso)}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <button
                            type="button"
                            className="rotinaCompromissoBotao"
                            onClick={abrirNovoCompromisso}
                        >
                            + Adicionar compromisso
                        </button>
                    </div>
                    {erroCompromissos && <p role="alert">{erroCompromissos}</p>}
                    <CalendarGrid
                        agendas={agendas}
                        compromissos={compromissos}
                        onCreateAgenda={criarAgenda}
                        onDeleteAgenda={excluirAgenda}
                        onDataSelect={setDataSelecionada}
                    />
                </div>
                <div className="rotinaRight">
                    {carregando && <p role="status">Carregando tarefas...</p>}
                    {erro && <p role="alert">{erro}</p>}
                    <Task
                        agendas={agendas}
                        compromissos={compromissosDaSemana}
                        onUpdateStatus={atualizarStatus}
                        onDeleteAgenda={excluirAgenda}
                    />
                </div>
            </div>
            <DayUsageDashboard agendas={agendasDoDia} dataSelecionada={dataSelecionada} />
            {compromissoModalAberto && (
                <CompromissoModal
                    compromisso={compromissoSelecionado}
                    onSalvar={salvarCompromisso}
                    onRemover={compromissoSelecionado ? removerCompromisso : undefined}
                    onFechar={fecharModalCompromisso}
                />
            )}
        </div>
    )
}
