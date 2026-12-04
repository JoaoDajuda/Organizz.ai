import { useEffect, useRef, useState } from 'react';
import {
  NOMES_DIAS,
  TIPOS_COMPROMISSO,
  calcularHoraFim,
  descreverCompromisso,
  diasDaSemanaDoCompromisso,
  horarioParaMinutos,
  minutosParaHorario,
} from './compromisso.js';
import './Compromisso.css';

function hojeLocal() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
}

function somarHoras(horario, horas) {
  const minutos = horarioParaMinutos(horario);
  if (minutos === null) return '';
  return minutosParaHorario(minutos + horas * 60);
}

function valoresDoFormulario(compromisso) {
  const dias = diasDaSemanaDoCompromisso(compromisso);
  return {
    titulo: compromisso?.titulo || '',
    tipo: compromisso?.tipo || '5x2',
    dias_semana: dias.length ? dias : [1, 2, 3, 4, 5],
    data_inicio: compromisso?.data_inicio || hojeLocal(),
    hora_inicio: compromisso?.hora_inicio || '08:00',
    hora_fim: compromisso?.hora_fim || '17:00',
    ativo: compromisso?.ativo ?? true,
  };
}

export default function CompromissoModal({ compromisso, onSalvar, onFechar, onRemover }) {
  const [formulario, setFormulario] = useState(() => valoresDoFormulario(compromisso));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [removendo, setRemovendo] = useState(false);
  const campoInicial = useRef(null);

  useEffect(() => {
    const foco = window.setTimeout(() => campoInicial.current?.focus(), 0);
    return () => window.clearTimeout(foco);
  }, []);

  useEffect(() => {
    const aoPressionarTecla = (evento) => {
      if (evento.key === 'Escape' && !salvando && !removendo) onFechar();
    };
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [onFechar, salvando, removendo]);

  const configuracao = TIPOS_COMPROMISSO[formulario.tipo] || TIPOS_COMPROMISSO['5x2'];
  const rotativa = Boolean(configuracao.duracaoMinutos);
  const alternado = formulario.tipo === 'alternado';
  const personalizado = formulario.tipo === 'personalizado';
  const ocupado = salvando || removendo;

  const rotuloDataInicio = rotativa
    ? 'Início do primeiro turno'
    : alternado
      ? 'Primeiro dia de trabalho'
      : 'Data de início';

  function alterarCampo(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  function alterarTipo(novoTipo) {
    setFormulario((atual) => {
      const novaConfiguracao = TIPOS_COMPROMISSO[novoTipo];
      const eraRotativa = Boolean(TIPOS_COMPROMISSO[atual.tipo]?.duracaoMinutos);
      let horaFim = atual.hora_fim;

      if (novaConfiguracao.duracaoMinutos) {
        horaFim = calcularHoraFim(novoTipo, atual.hora_inicio);
      } else if (eraRotativa) {
        horaFim = somarHoras(atual.hora_inicio, novoTipo === 'personalizado' ? 2 : 8) || atual.hora_fim;
      }

      return { ...atual, tipo: novoTipo, hora_fim: horaFim };
    });
  }

  function alterarHoraInicio(valor) {
    setFormulario((atual) => ({
      ...atual,
      hora_inicio: valor,
      hora_fim: TIPOS_COMPROMISSO[atual.tipo]?.duracaoMinutos
        ? calcularHoraFim(atual.tipo, valor)
        : atual.hora_fim,
    }));
  }

  function alternarDia(dia) {
    setFormulario((atual) => {
      const selecionados = new Set(atual.dias_semana);
      if (selecionados.has(dia)) selecionados.delete(dia);
      else selecionados.add(dia);
      return { ...atual, dias_semana: [...selecionados].sort((a, b) => a - b) };
    });
  }

  async function enviar(evento) {
    evento.preventDefault();
    const titulo = formulario.titulo.trim();

    if (!titulo) {
      setErro('Informe o nome do compromisso.');
      return;
    }
    if (!formulario.hora_inicio || !formulario.hora_fim) {
      setErro('Informe o horário de início e de fim.');
      return;
    }
    if (!formulario.data_inicio) {
      setErro('Informe a data de início.');
      return;
    }
    if (personalizado && formulario.dias_semana.length === 0) {
      setErro('Selecione ao menos um dia da semana.');
      return;
    }

    setErro('');
    setSalvando(true);
    try {
      await onSalvar({
        titulo,
        tipo: formulario.tipo,
        dias_semana: personalizado
          ? [...formulario.dias_semana].sort((a, b) => a - b).join(',')
          : null,
        data_inicio: formulario.data_inicio,
        hora_inicio: formulario.hora_inicio,
        hora_fim: formulario.hora_fim,
        ativo: formulario.ativo,
      });
    } catch (requestError) {
      setErro(requestError.message || 'Não foi possível salvar o compromisso.');
    } finally {
      setSalvando(false);
    }
  }

  async function remover() {
    if (!onRemover) return;
    setErro('');
    setRemovendo(true);
    try {
      await onRemover();
    } catch (requestError) {
      setErro(requestError.message || 'Não foi possível remover o compromisso.');
    } finally {
      setRemovendo(false);
    }
  }

  const previa = descreverCompromisso({
    ...formulario,
    dias_semana: formulario.dias_semana.join(','),
  });

  return (
    <div
      className="modal-overlay"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !ocupado) onFechar();
      }}
    >
      <div
        className="modal compromisso-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compromisso-modal-titulo"
        onMouseDown={(evento) => evento.stopPropagation()}
      >
        <header className="modal__cabecalho">
          <div>
            <p className="modal__eyebrow">ROTINA RECORRENTE</p>
            <h2 id="compromisso-modal-titulo">
              {compromisso ? 'Editar compromisso' : 'Novo compromisso'}
            </h2>
          </div>
          <button
            type="button"
            className="modal__fechar"
            aria-label="Fechar"
            onClick={onFechar}
            disabled={ocupado}
          >
            ×
          </button>
        </header>

        <form className="modal__corpo" onSubmit={enviar}>
          <label className="modal__campo">
            <span>Nome</span>
            <input
              ref={campoInicial}
              type="text"
              value={formulario.titulo}
              maxLength={120}
              placeholder="Ex.: Trabalho, Faculdade, Academia"
              onChange={(evento) => alterarCampo('titulo', evento.target.value)}
            />
          </label>

          <label className="modal__campo">
            <span>Frequência</span>
            <select value={formulario.tipo} onChange={(evento) => alterarTipo(evento.target.value)}>
              {Object.entries(TIPOS_COMPROMISSO).map(([valor, configuracaoTipo]) => (
                <option key={valor} value={valor}>
                  {configuracaoTipo.rotulo} — {configuracaoTipo.resumo}
                </option>
              ))}
            </select>
          </label>

          {personalizado && (
            <div className="compromisso-dias" role="group" aria-label="Dias da semana">
              {NOMES_DIAS.map((nome, dia) => {
                const marcado = formulario.dias_semana.includes(dia);
                return (
                  <label
                    key={nome}
                    className={`compromisso-dia${marcado ? ' compromisso-dia--marcado' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={marcado}
                      onChange={() => alternarDia(dia)}
                    />
                    <span>{nome}</span>
                  </label>
                );
              })}
            </div>
          )}

          <div className="compromisso-modal__linha">
            <label className="modal__campo">
              <span>{rotuloDataInicio}</span>
              <input
                type="date"
                value={formulario.data_inicio}
                onChange={(evento) => alterarCampo('data_inicio', evento.target.value)}
              />
            </label>

            <label className="modal__campo">
              <span>Horário de início</span>
              <input
                type="time"
                value={formulario.hora_inicio}
                onChange={(evento) => alterarHoraInicio(evento.target.value)}
              />
            </label>

            <label className="modal__campo">
              <span>Horário de fim</span>
              <input
                type="time"
                value={formulario.hora_fim}
                readOnly={rotativa}
                aria-readonly={rotativa}
                onChange={(evento) => alterarCampo('hora_fim', evento.target.value)}
              />
            </label>
          </div>

          <p className="compromisso-modal__previa">{previa}</p>

          <label className="modal__checkbox">
            <input
              type="checkbox"
              checked={formulario.ativo}
              onChange={(evento) => alterarCampo('ativo', evento.target.checked)}
            />
            <span>Mostrar no calendário</span>
          </label>

          {erro && <p className="modal__erro" role="alert">{erro}</p>}

          <div className="modal__acoes compromisso-modal__acoes">
            {compromisso && onRemover && (
              <button
                type="button"
                className="modal__botao modal__botao--perigo"
                onClick={remover}
                disabled={ocupado}
              >
                {removendo ? 'Removendo...' : 'Remover compromisso'}
              </button>
            )}
            <button
              type="button"
              className="modal__botao modal__botao--secundario"
              onClick={onFechar}
              disabled={ocupado}
            >
              Cancelar
            </button>
            <button type="submit" className="modal__botao modal__botao--primario" disabled={ocupado}>
              {salvando ? 'Salvando...' : 'Salvar compromisso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
