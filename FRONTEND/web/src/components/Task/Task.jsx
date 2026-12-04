import './Task.css';
import { LuCircleAlert, LuCheckCheck, LuRepeat } from "react-icons/lu";
import { FaTrash } from "react-icons/fa";
import { useState } from 'react';

function formatarData(data) {
    if (data === "sem-data") return "Data não definida";

    const [ano, mes, dia] = data.split("-").map(Number);
    return new Intl.DateTimeFormat("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(ano, mes - 1, dia));
}

function formatarHora(data) {
    if (!data) return null;
    const valor = /^\d{4}-\d{2}-\d{2}$/.test(data) ? `${data}T00:00:00` : data;
    const dataHora = new Date(valor);
    if (Number.isNaN(dataHora.getTime())) return null;
    return new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(dataHora);
}

function formatarHorario(agenda) {
    if (agenda.dia_inteiro || !agenda.data?.includes("T")) return "00:00–23:59";

    const inicio = formatarHora(agenda.data);
    if (!inicio) return "Horário não definido";

    let fim = formatarHora(agenda.data_fim);
    if (!fim) {
        const dataFim = new Date(agenda.data);
        dataFim.setHours(dataFim.getHours() + 1);
        fim = formatarHora(dataFim.toISOString());
    }

    return `${inicio}–${fim}`;
}

function chaveDoDia(entrada) {
    const data = typeof entrada.data === "string" ? entrada.data.slice(0, 10) : "";
    return /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : "sem-data";
}

function minutosDoDia(entrada) {
    if (typeof entrada.data !== "string" || !entrada.data.includes("T")) return -1;
    const [horas, minutos] = entrada.data.slice(11, 16).split(":").map(Number);
    if (!Number.isInteger(horas) || !Number.isInteger(minutos)) return -1;
    return horas * 60 + minutos;
}

export default function Task({ agendas, compromissos = [], onUpdateStatus, onDeleteAgenda }) {
    const [proceed, setProceed] = useState(false);
    const [error, setError] = useState("");

    // Compromissos recorrentes entram como itens somente leitura na lista.
    const entradas = [
        ...agendas.map((agenda) => ({ ...agenda, virtual: false })),
        ...compromissos.map((compromisso) => ({ ...compromisso, virtual: true })),
    ];

    const entradasPorDia = entradas.reduce((grupos, entrada) => {
        const chave = chaveDoDia(entrada);
        grupos[chave] ??= [];
        grupos[chave].push(entrada);
        return grupos;
    }, {});

    Object.values(entradasPorDia).forEach((lista) => {
        lista.sort((a, b) => {
            const diferenca = minutosDoDia(a) - minutosDoDia(b);
            if (diferenca !== 0) return diferenca;
            return String(a.titulo ?? "").localeCompare(String(b.titulo ?? ""));
        });
    });

    const diasOrdenados = Object.keys(entradasPorDia).sort((a, b) => {
        if (a === "sem-data") return 1;
        if (b === "sem-data") return -1;
        return b.localeCompare(a);
    });

    async function alternarStatus(agenda) {
        setError("");
        try {
            await onUpdateStatus(
                agenda.id_agenda,
                agenda.status === "concluida" ? "pendente" : "concluida",
            );
        } catch (requestError) {
            setError(requestError.message || "Não foi possível atualizar a tarefa.");
        }
    }

    async function excluir(agenda) {
        setError("");
        try {
            await onDeleteAgenda(agenda.id_agenda);
        } catch (requestError) {
            setError(requestError.message || "Não foi possível excluir a tarefa.");
        }
    }

    return (
        <div className="container">
            <div className="TaskList">
                {entradas.length === 0 && <p>Nenhuma tarefa agendada.</p>}
                {diasOrdenados.map((dia) => (
                    <section className="TaskDayGroup" key={dia}>
                        <h3 className="TaskDayTitle">{formatarData(dia)}</h3>
                        {entradasPorDia[dia].map((entrada) => {
                            if (entrada.virtual) {
                                return (
                                    <div className="Task Task--compromisso" key={entrada.id_agenda}>
                                        <LuRepeat className="TaskCompromissoIcon" aria-hidden="true" />
                                        <div className="TaskTitle TaskTitle--compromisso">
                                            <span className="TaskNome">
                                                {entrada.titulo}
                                                <span className="TaskBadge">compromisso</span>
                                            </span>
                                            <small className="TaskTime">{formatarHorario(entrada)}</small>
                                        </div>
                                    </div>
                                );
                            }

                            const completed = entrada.status === "concluida";
                            return (
                                <div
                                    className="Task"
                                    key={entrada.id_agenda}
                                    style={{ textDecoration: completed ? 'line-through' : 'none' }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={completed}
                                        disabled={!proceed}
                                        onChange={() => alternarStatus(entrada)}
                                        aria-label={`Marcar ${entrada.titulo} como ${completed ? "pendente" : "concluída"}`}
                                    />
                                    {completed ? <LuCheckCheck /> : <LuCircleAlert />}
                                    <div className="TaskTitle">
                                        <span>{entrada.titulo}</span>
                                        <small className="TaskTime">{formatarHorario(entrada)}</small>
                                    </div>
                                    <button
                                        className="TaskDelete"
                                        type="button"
                                        disabled={!proceed}
                                        aria-label={`Excluir ${entrada.titulo}`}
                                        onClick={() => excluir(entrada)}
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                            );
                        })}
                    </section>
                ))}
            </div>
            <div className="TaskFooter">
                {error && <p role="alert">{error}</p>}
                <button className="Confirm" onClick={() => setProceed(!proceed)}>
                    {proceed ? "Sair do modo de edição" : "Modificar"}
                </button>
            </div>
        </div>
    );
}
