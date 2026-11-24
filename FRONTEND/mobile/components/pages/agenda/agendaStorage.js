import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = '@organizzai:agenda';

export async function carregarEventos() {
  const dados = await AsyncStorage.getItem(CHAVE);
  const eventos = dados ? JSON.parse(dados) : [];
  if (!Array.isArray(eventos)) throw new Error('Dados inválidos');
  return eventos;
}

export async function salvarEventos(eventos) {
  await AsyncStorage.setItem(CHAVE, JSON.stringify(eventos));
}
