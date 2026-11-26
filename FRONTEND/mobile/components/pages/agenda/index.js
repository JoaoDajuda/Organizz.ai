import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { carregarEventos, salvarEventos } from './agendaStorage';
import MainLayout from '../../layout/MainLayout';
import styles from './stylesAgenda';

LocaleConfig.locales['pt-br'] = {
  monthNames: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril',
    'Maio', 'Junho', 'Julho', 'Agosto',
    'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ],
  monthNamesShort: [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ],
  dayNames: [
    'Domingo', 'Segunda-feira', 'Terça-feira',
    'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'
  ],
  dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  today: 'Hoje'
};

LocaleConfig.defaultLocale = 'pt-br';

const dataLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatarData = data => data.split('-').reverse().join('/');

const formatarHorario = valor => {
  const numeros = valor.replace(/\D/g, '').slice(0, 4);
  if (numeros.length <= 2) return numeros;
  return `${numeros.slice(0, 2)}:${numeros.slice(2)}`;
};

const horarioValido = hora => /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);

// Converte horários em minutos
const converterMinutos = hora => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

const formatarDuracao = minutos => {
  const horas = Math.floor(minutos / 60);
  const restante = minutos % 60;
  return `${horas}h ${String(restante).padStart(2, '0')}min`;
};

const avisar = (titulo, mensagem) => {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
};

export default function Agenda({ navigation }) {
  const [data, setData] = useState(dataLocal());
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [editando, setEditando] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');

  useEffect(() => {
    async function iniciar() {
      try {
        setEventos(await carregarEventos());
      } catch {
        avisar('Erro', 'Não foi possível carregar os compromissos.');
      } finally {
        setCarregando(false);
      }
    }
    iniciar();
  }, []);

  const atualizarEventos = async novos => {
    try {
      await salvarEventos(novos);
      setEventos(novos);
      return true;
    } catch {
      avisar('Erro', 'Não foi possível salvar as alterações.');
      return false;
    }
  };

  const abrirFormulario = (evento = null) => {
    setEditando(evento);
    setTitulo(evento?.titulo || '');
    setDescricao(evento?.descricao || '');
    setInicio(evento?.inicio || '');
    setFim(evento?.fim || '');
    setModalVisivel(true);
  };

  const salvar = async () => {
    if (salvando) return;

    if (!titulo.trim() || !inicio.trim() || !fim.trim()) {
      avisar('Atenção', 'Preencha o título e os horários.');
      return;
    }

    if (!horarioValido(inicio) || !horarioValido(fim)) {
      avisar('Horário inválido', 'Informe horários entre 00:00 e 23:59.');
      return;
    }

    if (inicio >= fim) {
      avisar('Horário inválido', 'O horário final deve ser posterior ao inicial.');
      return;
    }

    const conflito = eventos.some(e =>
      e.data === data &&
      e.id !== editando?.id &&
      inicio < e.fim &&
      fim > e.inicio
    );

    if (conflito) {
      avisar('Conflito de horário', 'Já existe um compromisso nesse período.');
      return;
    }

    const evento = {
      id: editando?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      data,
      inicio,
      fim
    };

    const novos = editando
      ? eventos.map(e => e.id === editando.id ? evento : e)
      : [...eventos, evento];

    setSalvando(true);

    try {
      if (await atualizarEventos(novos)) {
        setModalVisivel(false);
      }
    } finally {
      setSalvando(false);
    }
  };

  const excluir = evento => {
    const confirmar = async () => {
      if (salvando) return;
      setSalvando(true);

      try {
        if (await atualizarEventos(eventos.filter(e => e.id !== evento.id))) {
          setModalVisivel(false);
        }
      } finally {
        setSalvando(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Excluir este compromisso?')) confirmar();
    } else {
      Alert.alert(
        'Excluir compromisso',
        'Deseja excluir este evento?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Excluir', style: 'destructive', onPress: confirmar }
        ]
      );
    }
  };

  const marcacoes = {};

  eventos.forEach(e => {
    marcacoes[e.data] = {
      marked: true,
      dotColor: '#D4B16A'
    };
  });

  marcacoes[data] = {
    ...marcacoes[data],
    selected: true,
    selectedColor: '#A8863E',
    selectedTextColor: '#FFFFFF',
    selectedDotColor: '#FFFFFF'
  };

  const eventosDoDia = eventos
    .filter(e => e.data === data)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  // Distribuição das 24 horas do dia
  const minutosOcupados = eventosDoDia.reduce((total, evento) => {
    return total + converterMinutos(evento.fim) - converterMinutos(evento.inicio);
  }, 0);

  const minutosLivres = Math.max(0, 1440 - minutosOcupados);
  const percentual = Math.min(100, (minutosOcupados / 1440) * 100);

  return (
    <MainLayout
      navigation={navigation}
      paginaAtual="Agenda"
      titulo="Ἡμέρα"
      subtitulo="A ordem do dia"
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.painel}>
          <View style={styles.cabecalhoSecao}>
            <Ionicons name="calendar-outline" size={22} color="#D4B16A" />
            <Text style={styles.tituloSecao}>Calendário</Text>
          </View>

          <Calendar
            current={data}
            key={data.slice(0, 7)}
            onDayPress={dia => setData(dia.dateString)}
            markedDates={marcacoes}
            enableSwipeMonths
            firstDay={0}
            theme={{
              calendarBackground: '#102337',
              monthTextColor: '#D4B16A',
              dayTextColor: '#F5F0E6',
              textDisabledColor: '#526174',
              todayTextColor: '#E7BE72',
              arrowColor: '#D4B16A',
              textSectionTitleColor: '#D4B16A',
              selectedDayBackgroundColor: '#A8863E',
              selectedDayTextColor: '#FFFFFF',
              textDayFontSize: 14,
              textMonthFontSize: 17,
              textDayHeaderFontSize: 12,
              textMonthFontWeight: 'bold'
            }}
            style={styles.calendario}
          />
        </View>

        <View style={styles.painel}>
          <View style={styles.linha}>
            <View>
              <Text style={styles.tituloSecao}>Compromissos</Text>
              <Text style={styles.dataSelecionada}>
                {formatarData(data)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.botaoNovo}
              onPress={() => abrirFormulario()}
              disabled={carregando || salvando}
            >
              <Ionicons name="add" size={20} color="#061827" />
              <Text style={styles.textoBotao}>Novo</Text>
            </TouchableOpacity>
          </View>

          {carregando ? (
            <Text style={styles.textoVazio}>Carregando agenda...</Text>
          ) : eventosDoDia.length === 0 ? (
            <View style={styles.estadoVazio}>
              <Ionicons
                name="calendar-clear-outline"
                size={36}
                color="#A8863E"
              />
              <Text style={styles.textoVazio}>
                Nenhum compromisso neste dia.
              </Text>
            </View>
          ) : eventosDoDia.map(evento => (
            <TouchableOpacity
              key={evento.id}
              style={styles.cardEvento}
              onPress={() => abrirFormulario(evento)}
            >
              <View style={styles.linhaEvento}>
                <Text style={styles.horario}>
                  {evento.inicio} - {evento.fim}
                </Text>
                <Ionicons
                  name="create-outline"
                  size={20}
                  color="#D4B16A"
                />
              </View>

              <Text style={styles.nomeEvento}>{evento.titulo}</Text>

              {!!evento.descricao && (
                <Text style={styles.descricao}>{evento.descricao}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.painel}>
          <View style={styles.cabecalhoSecao}>
            <Ionicons name="time-outline" size={22} color="#D4B16A" />
            <Text style={styles.tituloSecao}>Distribuição do dia</Text>
          </View>

          <Text style={styles.percentual}>
            {carregando ? '—' : `${percentual.toFixed(0)}%`}
          </Text>

          <Text style={styles.textoDistribuicao}>
            Tempo comprometido
          </Text>

          <View style={styles.barraFundo}>
            <View style={[
              styles.barraPreenchida,
              { width: `${percentual}%` }
            ]} />
          </View>

          <View style={styles.resumo}>
            <View style={styles.resumoItem}>
              <View style={styles.indicadorOcupado} />
              <View style={styles.resumoTexto}>
                <Text style={styles.textoResumo}>Comprometido</Text>
                <Text style={styles.valorResumo}>
                  {carregando ? '—' : formatarDuracao(minutosOcupados)}
                </Text>
              </View>
            </View>

            <View style={styles.resumoItem}>
              <View style={styles.indicadorLivre} />
              <View style={styles.resumoTexto}>
                <Text style={styles.textoResumo}>Não agendado</Text>
                <Text style={styles.valorResumo}>
                  {carregando ? '—' : formatarDuracao(minutosLivres)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => !salvando && setModalVisivel(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalConteudo}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={styles.linha}>
                <Text style={styles.tituloSecao}>
                  {editando ? 'Editar compromisso' : 'Novo compromisso'}
                </Text>

                <TouchableOpacity
                  onPress={() => setModalVisivel(false)}
                  disabled={salvando}
                >
                  <Ionicons name="close" size={25} color="#D4B16A" />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>{formatarData(data)}</Text>

              <TextInput
                style={styles.input}
                placeholder="Título"
                placeholderTextColor="#A9ADB5"
                value={titulo}
                onChangeText={setTitulo}
                editable={!salvando}
              />

              <TextInput
                style={[styles.input, styles.inputDescricao]}
                placeholder="Descrição"
                placeholderTextColor="#A9ADB5"
                value={descricao}
                onChangeText={setDescricao}
                editable={!salvando}
                multiline
              />

              <View style={styles.linha}>
                <TextInput
                  style={[styles.input, styles.inputHora]}
                  placeholder="Início 00:00"
                  placeholderTextColor="#A9ADB5"
                  value={inicio}
                  onChangeText={valor => setInicio(formatarHorario(valor))}
                  maxLength={5}
                  keyboardType="number-pad"
                  editable={!salvando}
                />

                <TextInput
                  style={[styles.input, styles.inputHora]}
                  placeholder="Fim 00:00"
                  placeholderTextColor="#A9ADB5"
                  value={fim}
                  onChangeText={valor => setFim(formatarHorario(valor))}
                  maxLength={5}
                  keyboardType="number-pad"
                  editable={!salvando}
                />
              </View>

              <TouchableOpacity
                style={styles.botao}
                onPress={salvar}
                disabled={salvando}
              >
                <Text style={styles.textoBotao}>
                  {salvando ? 'Salvando...' : 'Salvar compromisso'}
                </Text>
              </TouchableOpacity>

              {editando && (
                <TouchableOpacity
                  style={styles.botaoExcluir}
                  onPress={() => excluir(editando)}
                  disabled={salvando}
                >
                  <Text style={styles.textoExcluir}>
                    Excluir compromisso
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={() => setModalVisivel(false)}
                disabled={salvando}
              >
                <Text style={styles.cancelar}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </MainLayout>
  );
}