import { useEffect, useRef, useState } from 'react';
import './Event.css';

function hojeLocal() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
}

function chaveDataLocal(data) {
  if (!(data instanceof Date) || Number.isNaN(data.getTime())) return '';
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
}

function valorData(valor, padrao = hojeLocal()) {
  const chave = String(valor || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(chave) ? chave : padrao;
}

function valorHora(valor, padrao) {
  const encontrado = /[T ](\d{2}):(\d{2})/.exec(String(valor || ''));
  return encontrado ? `${encontrado[1]}:${encontrado[2]}` : padrao;
}

function deslocarDia(data, dias) {
  const base = new Date(`${data}T00:00:00`);
  if (Number.isNaN(base.getTime())) return '';
  base.setDate(base.getDate() + dias);
  return chaveDataLocal(base);
}

function valoresIniciaisDoFormulario(valoresIniciais) {
  const diaInteiro = valoresIniciais?.dia_inteiro ?? true;
  const data = valorData(valoresIniciais?.data);
  const horaInicio = valorHora(valoresIniciais?.data, '09:00');
  const horaFim = valorHora(valoresIniciais?.data_fim, '10:00');

  let dataFim = '';
  if (diaInteiro && valoresIniciais?.data_fim) {
    const inclusivo = deslocarDia(valorData(valoresIniciais.data_fim, data), -1);
    if (inclusivo && inclusivo > data) dataFim = inclusivo;
  }

  return {
    titulo: valoresIniciais?.titulo || '',
    dataInicio: data,
    dataFim,
    horaInicio,
    horaFim,
    diaInteiro,
  };
}

export default function CriarEvent({ valoresIniciais, onSalvar, onFechar }) {
  const [formulario, setFormulario] = useState(() => valoresIniciaisDoFormulario(valoresIniciais));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const campoInicial = useRef(null);

  useEffect(() => {
    const foco = window.setTimeout(() => campoInicial.current?.focus(), 0);
    return () => window.clearTimeout(foco);
  }, []);

  useEffect(() => {
    const aoPressionarTecla = (evento) => {
      if (evento.key === 'Escape' && !salvando) onFechar();
    };
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [onFechar, salvando]);

  function alterarCampo(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    const titulo = formulario.titulo.trim();

    if (!titulo) {
      setErro('Informe o título do evento.');
      return;
    }
    if (!formulario.dataInicio) {
      setErro('Informe a data do evento.');
      return;
    }
    if (!formulario.diaInteiro && (!formulario.horaInicio || !formulario.horaFim)) {
      setErro('Informe o horário de início e de fim.');
      return;
    }
    if (formulario.diaInteiro && formulario.dataFim && formulario.dataFim < formulario.dataInicio) {
      setErro('A data final não pode ser anterior à data inicial.');
      return;
    }

    let dados;
    if (formulario.diaInteiro) {
      dados = {
        titulo,
        data: formulario.dataInicio,
        data_fim: formulario.dataFim ? deslocarDia(formulario.dataFim, 1) : null,
        dia_inteiro: true,
      };
    } else {
      const terminaNoDiaSeguinte = formulario.horaFim <= formulario.horaInicio;
      const dataFim = terminaNoDiaSeguinte
        ? deslocarDia(formulario.dataInicio, 1)
        : formulario.dataInicio;
      dados = {
        titulo,
        data: `${formulario.dataInicio}T${formulario.horaInicio}:00`,
        data_fim: `${dataFim}T${formulario.horaFim}:00`,
        dia_inteiro: false,
      };
    }

    setErro('');
    setSalvando(true);
    try {
      await onSalvar(dados);
    } catch (requestError) {
      setErro(requestError.message || 'Não foi possível salvar o evento.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !salvando) onFechar();
      }}
    >
      <div
        className="modal event-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-titulo"
        onMouseDown={(evento) => evento.stopPropagation()}
      >
        <header className="modal__cabecalho">
          <div>
            <p className="modal__eyebrow">NOVA TAREFA</p>
            <h2 id="event-modal-titulo">Criar evento</h2>
          </div>
          <button
            type="button"
            className="modal__fechar"
            aria-label="Fechar"
            onClick={onFechar}
            disabled={salvando}
          >
            ×
          </button>
        </header>

        <form className="modal__corpo" onSubmit={enviar}>
          <label className="modal__campo">
            <span>Título</span>
            <input
              ref={campoInicial}
              type="text"
              value={formulario.titulo}
              maxLength={200}
              placeholder="Ex.: Reunião do projeto"
              onChange={(evento) => alterarCampo('titulo', evento.target.value)}
            />
          </label>

          <div className="event-modal__linha">
            <label className="modal__campo">
              <span>Data</span>
              <input
                type="date"
                value={formulario.dataInicio}
                onChange={(evento) => alterarCampo('dataInicio', evento.target.value)}
              />
            </label>

            {formulario.diaInteiro ? (
              <label className="modal__campo">
                <span>Data final (opcional)</span>
                <input
                  type="date"
                  value={formulario.dataFim}
                  min={formulario.dataInicio}
                  onChange={(evento) => alterarCampo('dataFim', evento.target.value)}
                />
              </label>
            ) : (
              <label className="modal__campo">
                <span>Horário final</span>
                <input
                  type="time"
                  value={formulario.horaFim}
                  onChange={(evento) => alterarCampo('horaFim', evento.target.value)}
                />
              </label>
            )}
          </div>

          <label className="modal__checkbox">
            <input
              type="checkbox"
              checked={formulario.diaInteiro}
              onChange={(evento) => alterarCampo('diaInteiro', evento.target.checked)}
            />
            <span>Dia inteiro</span>
          </label>

          {!formulario.diaInteiro && (
            <label className="modal__campo">
              <span>Horário inicial</span>
              <input
                type="time"
                value={formulario.horaInicio}
                onChange={(evento) => alterarCampo('horaInicio', evento.target.value)}
              />
            </label>
          )}

          <p className="event-modal__dica">
            {formulario.diaInteiro
              ? 'O evento ocupa o dia inteiro. Para horários específicos, desmarque "Dia inteiro".'
              : 'Se o horário final for menor que o inicial, o evento termina no dia seguinte.'}
          </p>

          {erro && <p className="modal__erro" role="alert">{erro}</p>}

          <div className="modal__acoes">
            <button type="button" className="modal__botao modal__botao--secundario" onClick={onFechar} disabled={salvando}>
              Cancelar
            </button>
            <button type="submit" className="modal__botao modal__botao--primario" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
