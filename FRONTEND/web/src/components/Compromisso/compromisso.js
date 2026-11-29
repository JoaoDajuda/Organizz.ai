const MINUTOS_NO_DIA = 24 * 60;

export const NOMES_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const TIPOS_COMPROMISSO = {
  '5x2': {
    rotulo: '5x2',
    resumo: 'Segunda a sexta',
    diasDaSemana: [1, 2, 3, 4, 5],
    duracaoMinutos: null,
    cicloMinutos: null,
  },
  '6x1': {
    rotulo: '6x1',
    resumo: 'Segunda a sábado',
    diasDaSemana: [1, 2, 3, 4, 5, 6],
    duracaoMinutos: null,
    cicloMinutos: null,
  },
  alternado: {
    rotulo: 'Dia sim, dia não',
    resumo: 'Trabalha um dia, folga no outro',
    diasDaSemana: null,
    duracaoMinutos: null,
    cicloMinutos: 48 * 60,
  },
  '24x48': {
    rotulo: '24x48',
    resumo: '24 h de trabalho a cada 48 h de folga',
    diasDaSemana: null,
    duracaoMinutos: 24 * 60,
    cicloMinutos: 72 * 60,
  },
  personalizado: {
    rotulo: 'Personalizado',
    resumo: 'Escolha os dias da semana',
    diasDaSemana: null,
    duracaoMinutos: null,
    cicloMinutos: null,
  },
};

export function horarioParaMinutos(horario) {
  const [horas, minutos] = String(horario || '').split(':').map(Number);
  if (!Number.isInteger(horas) || !Number.isInteger(minutos)) return null;
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) return null;
  return horas * 60 + minutos;
}

export function minutosParaHorario(minutos) {
  const valor = ((minutos % MINUTOS_NO_DIA) + MINUTOS_NO_DIA) % MINUTOS_NO_DIA;
  const horas = Math.floor(valor / 60);
  const restante = valor % 60;
  return `${String(horas).padStart(2, '0')}:${String(restante).padStart(2, '0')}`;
}

export function calcularHoraFim(tipo, horaInicio) {
  const minutos = horarioParaMinutos(horaInicio);
  if (minutos === null || !TIPOS_COMPROMISSO[tipo]?.duracaoMinutos) return '';
  return minutosParaHorario(minutos + TIPOS_COMPROMISSO[tipo].duracaoMinutos);
}

/**
 * Duração de cada ocorrência, em minutos.
 * Tipos com duração fixa usam a configuração; o "alternado" usa o intervalo
 * entre hora_inicio e hora_fim (inclusive quando atravessa a meia-noite).
 */
export function duracaoEmMinutos(compromisso) {
  const configuracao = TIPOS_COMPROMISSO[compromisso?.tipo];
  if (!configuracao) return 0;
  if (configuracao.duracaoMinutos) return configuracao.duracaoMinutos;

  const inicio = horarioParaMinutos(compromisso.hora_inicio);
  const fim = horarioParaMinutos(compromisso.hora_fim);
  if (inicio === null || fim === null) return 0;
  return ((fim - inicio) % MINUTOS_NO_DIA + MINUTOS_NO_DIA) % MINUTOS_NO_DIA;
}

export function chaveDataLocal(data) {
  if (!(data instanceof Date) || Number.isNaN(data.getTime())) return '';
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
}

export function diasDaSemanaDoCompromisso(compromisso) {
  if (!compromisso) return [];
  const configuracao = TIPOS_COMPROMISSO[compromisso.tipo];
  if (configuracao?.diasDaSemana) return configuracao.diasDaSemana;

  return String(compromisso.dias_semana || '')
    .split(',')
    .map((parte) => Number(parte.trim()))
    .filter((dia) => Number.isInteger(dia) && dia >= 0 && dia <= 6);
}

export function formatarDias(dias) {
  return dias.map((dia) => NOMES_DIAS[dia]).join(', ');
}

function dataHoraLocal(data) {
  return `${chaveDataLocal(data)}T${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}:00`;
}

function inicioDoDia(data) {
  const copia = new Date(data);
  copia.setHours(0, 0, 0, 0);
  return copia;
}

function criarData(dataInicio, horaInicio) {
  const minutos = horarioParaMinutos(horaInicio);
  if (minutos === null) return null;
  const data = new Date(`${dataInicio}T00:00:00`);
  if (Number.isNaN(data.getTime())) return null;
  data.setMinutes(minutos);
  return data;
}

function montarEvento(compromisso, inicio, fim) {
  const horario = `${String(inicio.getHours()).padStart(2, '0')}${String(inicio.getMinutes()).padStart(2, '0')}`;
  return {
    id: `compromisso-${compromisso.id_compromisso ?? compromisso.titulo}-${chaveDataLocal(inicio)}-${horario}`,
    title: compromisso.titulo,
    start: dataHoraLocal(inicio),
    end: dataHoraLocal(fim),
    allDay: false,
    classNames: ['evento-compromisso'],
    extendedProps: {
      compromisso: true,
      idCompromisso: compromisso.id_compromisso ?? null,
    },
    editable: false,
    startEditable: false,
    durationEditable: false,
  };
}

/**
 * Gera os eventos virtuais de um compromisso dentro do intervalo visível.
 * Nada é gravado no banco além da própria configuração do compromisso.
 */
export function gerarEventosCompromisso(compromisso, inicioIntervalo, fimIntervalo) {
  if (!compromisso?.ativo || !TIPOS_COMPROMISSO[compromisso.tipo]) return [];

  const inicioVisivel = inicioIntervalo instanceof Date ? inicioIntervalo.getTime() : NaN;
  const fimVisivel = fimIntervalo instanceof Date ? fimIntervalo.getTime() : NaN;
  if (Number.isNaN(inicioVisivel) || Number.isNaN(fimVisivel) || fimVisivel <= inicioVisivel) {
    return [];
  }

  const ancora = criarData(compromisso.data_inicio, compromisso.hora_inicio);
  if (!ancora) return [];

  const configuracao = TIPOS_COMPROMISSO[compromisso.tipo];
  const eventos = [];

  if (!configuracao.cicloMinutos) {
    const dias = new Set(diasDaSemanaDoCompromisso(compromisso));
    if (!dias.size) return [];

    const cursor = new Date(
      Math.max(inicioDoDia(ancora).getTime(), inicioDoDia(new Date(inicioVisivel)).getTime()),
    );

    while (cursor.getTime() < fimVisivel) {
      if (dias.has(cursor.getDay())) {
        const inicio = criarData(chaveDataLocal(cursor), compromisso.hora_inicio);
        const fim = criarData(chaveDataLocal(cursor), compromisso.hora_fim);
        if (inicio && fim) {
          if (fim <= inicio) fim.setDate(fim.getDate() + 1);
          if (fim.getTime() > inicioVisivel) {
            eventos.push(montarEvento(compromisso, inicio, fim));
          }
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return eventos;
  }

  const duracaoMinutos = duracaoEmMinutos(compromisso);
  if (duracaoMinutos <= 0) return [];

  const cicloMs = configuracao.cicloMinutos * 60 * 1000;
  const duracaoMs = duracaoMinutos * 60 * 1000;
  const indice = Math.max(0, Math.floor((inicioVisivel - ancora.getTime()) / cicloMs));
  let inicioEvento = ancora.getTime() + indice * cicloMs;

  // proteção contra intervalos muito largos (ex.: navegação por vários anos)
  let gerados = 0;
  while (inicioEvento < fimVisivel && gerados < 400) {
    const inicio = new Date(inicioEvento);
    const fim = new Date(inicioEvento + duracaoMs);
    if (fim.getTime() > inicioVisivel) {
      eventos.push(montarEvento(compromisso, inicio, fim));
    }
    inicioEvento += cicloMs;
    gerados += 1;
  }
  return eventos;
}

export function gerarEventosCompromissos(compromissos, inicioIntervalo, fimIntervalo) {
  return (compromissos || []).flatMap((compromisso) => (
    gerarEventosCompromisso(compromisso, inicioIntervalo, fimIntervalo)
  ));
}

/**
 * Formato equivalente ao de uma agenda da API, usado pela lista/dashboard.
 */
export function eventosCompromissosComoAgendas(compromissos, inicioIntervalo, fimIntervalo) {
  return gerarEventosCompromissos(compromissos, inicioIntervalo, fimIntervalo).map((evento) => ({
    id_agenda: evento.id,
    titulo: evento.title,
    data: evento.start,
    data_fim: evento.end,
    dia_inteiro: false,
    status: 'pendente',
    virtual: true,
  }));
}

export function descreverCompromisso(compromisso) {
  if (!compromisso) return '';
  const configuracao = TIPOS_COMPROMISSO[compromisso.tipo];
  if (!configuracao) return '';

  if (configuracao.cicloMinutos) {
    const [ano, mes, dia] = String(compromisso.data_inicio).split('-');
    const dataFormatada = dia ? `${dia}/${mes}/${ano}` : compromisso.data_inicio;

    if (compromisso.tipo === 'alternado') {
      return `Dia sim, dia não · ${compromisso.hora_inicio}–${compromisso.hora_fim}, desde ${dataFormatada}`;
    }

    return `${configuracao.duracaoMinutos / 60} h a cada ${configuracao.cicloMinutos / 60} h, desde ${dataFormatada} às ${compromisso.hora_inicio}`;
  }

  const dias = diasDaSemanaDoCompromisso(compromisso);
  const diasFormatados = compromisso.tipo === 'personalizado'
    ? (dias.length ? formatarDias(dias) : configuracao.resumo)
    : configuracao.resumo;
  return `${diasFormatados} · ${compromisso.hora_inicio}–${compromisso.hora_fim}`;
}
