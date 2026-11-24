import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, Alert, Image, Platform } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { carregarEventos, salvarEventos } from './agendaStorage';
import styles from './stylesAgenda';

LocaleConfig.locales['pt-br'] = {
  monthNames: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
  monthNamesShort: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  dayNames: ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'],
  dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  today: 'Hoje'
};
LocaleConfig.defaultLocale = 'pt-br';

const dataLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatarData = (data) => data.split('-').reverse().join('/');

const formatarHorario = (valor) => {
  const numeros = valor.replace(/\D/g, '').slice(0, 4);
  if (numeros.length <= 2) return numeros;
  return `${numeros.slice(0, 2)}:${numeros.slice(2)}`;
};

const horarioValido = (hora) => /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);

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
        Alert.alert('Erro', 'Não foi possível carregar os compromissos.');
      } finally {
        setCarregando(false);
      }
    }
    iniciar();
  }, []);

  const atualizarEventos = async (novos) => {
    try {
      await salvarEventos(novos);
      setEventos(novos);
      return true;
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar as alterações.');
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
      Alert.alert('Atenção', 'Preencha o título e os horários.');
      return;
    }

    if (!horarioValido(inicio) || !horarioValido(fim)) {
      Alert.alert('Horário inválido', 'Informe horários válidos entre 00:00 e 23:59.');
      return;
    }

    if (inicio >= fim) {
      Alert.alert('Horário inválido', 'O horário final deve ser posterior ao inicial.');
      return;
    }

    const conflito = eventos.some(e =>
      e.data === data &&
      e.id !== editando?.id &&
      inicio < e.fim &&
      fim > e.inicio
    );

    if (conflito) {
      Alert.alert('Conflito de horário', 'Já existe um compromisso nesse período.');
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
      if (await atualizarEventos(novos)) setModalVisivel(false);
    } finally {
      setSalvando(false);
    }
  };

  const excluir = (evento) => {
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
      Alert.alert('Excluir compromisso', 'Deseja excluir este evento?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmar }
      ]);
    }
  };

  const marcacoes = {};
  eventos.forEach(e => {
    marcacoes[e.data] = { marked: true, dotColor: '#A17D3B' };
  });
  marcacoes[data] = {
    ...marcacoes[data],
    selected: true,
    selectedColor: '#A17D3B',
    selectedTextColor: '#FFFFFF'
  };

  const eventosDoDia = eventos
    .filter(e => e.data === data)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  return (
   <View style={styles.container}>
    <ScrollView contentContainerStyle={styles.conteudo}>

      <TouchableOpacity onPress={() => navigation.navigate('Home')}>
        <Text style={{ color: '#A17D3B', fontSize: 16, marginBottom: 15 }}>
          ← Voltar
        </Text>
      </TouchableOpacity>

      <Image
        source={require('../../../assets/logoMinimal.png')}
        style={styles.logo}
        resizeMode="contain"
      />

        <Text style={styles.titulo}>Minha Agenda</Text>
        <Text style={styles.subtitulo}>Organize seus compromissos</Text>

        <Calendar
          current={data}
          key={data.slice(0, 7)}
          onDayPress={dia => setData(dia.dateString)}
          markedDates={marcacoes}
          enableSwipeMonths
          firstDay={0}
          theme={{
            calendarBackground: '#242365',
            monthTextColor: '#A17D3B',
            dayTextColor: '#FFFFFF',
            textDisabledColor: '#77769D',
            todayTextColor: '#E7BE72',
            arrowColor: '#A17D3B',
            textSectionTitleColor: '#A17D3B',
            selectedDayBackgroundColor: '#A17D3B'
          }}
          style={styles.calendario}/>

        <View style={styles.linha}>
          <Text style={styles.tituloSecao}>{formatarData(data)}</Text>
          <TouchableOpacity
            style={styles.botao}
            onPress={() => abrirFormulario()}
            disabled={carregando || salvando}>

            <Text style={styles.textoBotao}>+ Novo</Text>
          </TouchableOpacity>
        </View>

        {carregando ? (
          <Text style={styles.textoVazio}>Carregando agenda...</Text>
        ) : eventosDoDia.length === 0 ? (
          <Text style={styles.textoVazio}>Nenhum compromisso neste dia.</Text>
        ) : eventosDoDia.map(evento => (
          <TouchableOpacity
            key={evento.id}
            style={styles.cardEvento}
            onPress={() => abrirFormulario(evento)}>

            <Text style={styles.horario}>{evento.inicio} - {evento.fim}</Text>
            
            <Text style={styles.nomeEvento}>{evento.titulo}</Text>
            {!!evento.descricao && (
              <Text style={styles.descricao}>{evento.descricao}</Text>
            )}

            <Text style={styles.editar}>Toque para editar</Text>
          </TouchableOpacity>
        ))}

      </ScrollView>

      <Modal
        visible={modalVisivel}
        transparent
        animationType="slide"
        onRequestClose={() => !salvando && setModalVisivel(false)}>

        <View style={styles.modalFundo}>

          <View style={styles.modalConteudo}>

            <ScrollView keyboardShouldPersistTaps="handled">

              <Text style={styles.tituloSecao}>
                {editando ? 'Editar compromisso' : 'Novo compromisso'}
              </Text>

              <Text style={styles.label}>{formatarData(data)}</Text>

              <TextInput
                style={styles.input}
                placeholder="Título"
                placeholderTextColor="#B9B9D5"
                value={titulo}
                onChangeText={setTitulo}/>

              <TextInput
                style={styles.input}
                placeholder="Descrição"
                placeholderTextColor="#B9B9D5"
                value={descricao}
                onChangeText={setDescricao}
                multiline/>

              <View style={styles.linha}>
                <TextInput
                  style={[styles.input, styles.inputHora]}
                  placeholder="Início 00:00"
                  placeholderTextColor="#B9B9D5"
                  value={inicio}
                  onChangeText={valor => setInicio(formatarHorario(valor))}
                  maxLength={5}
                  keyboardType="number-pad"/>

                <TextInput
                  style={[styles.input, styles.inputHora]}
                  placeholder="Fim 00:00"
                  placeholderTextColor="#B9B9D5"
                  value={fim}
                  onChangeText={valor => setFim(formatarHorario(valor))}
                  maxLength={5}
                  keyboardType="number-pad"/>

              </View>

              <TouchableOpacity
                style={styles.botao}
                onPress={salvar}
                disabled={salvando}>

                <Text style={styles.textoBotao}>
                  {salvando ? 'Salvando...' : 'Salvar compromisso'}
                </Text>
              </TouchableOpacity>

              {editando && (
                <TouchableOpacity
                  style={styles.botaoExcluir}
                  onPress={() => excluir(editando)}
                  disabled={salvando}>

                  <Text style={styles.textoBotao}>Excluir compromisso</Text>
                </TouchableOpacity>
              )};

              <TouchableOpacity
                onPress={() => setModalVisivel(false)}
                disabled={salvando}>

                <Text style={styles.cancelar}>Cancelar</Text>
              </TouchableOpacity>

            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};
