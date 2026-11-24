import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#292872'
  },
  conteudo: {
    padding: 20,
    paddingTop: 35,
    paddingBottom: 60
  },
  logo: {
    width: 145,
    height: 95,
    alignSelf: 'center'
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#A17D3B',
    textAlign: 'center'
  },
  subtitulo: {
    fontSize: 15,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 25
  },
  calendario: {
    borderRadius: 14,
    padding: 10,
    marginBottom: 25
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#A17D3B'
  },
  botao: {
    backgroundColor: '#A17D3B',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center'
  },
  textoBotao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15
  },
  textoVazio: {
    color: '#B9B9D5',
    textAlign: 'center',
    padding: 25
  },
  cardEvento: {
    backgroundColor: '#242365',
    borderLeftWidth: 4,
    borderLeftColor: '#A17D3B',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12
  },
  horario: {
    color: '#A17D3B',
    fontWeight: 'bold',
    fontSize: 14
  },
  nomeEvento: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 6
  },
  descricao: {
    color: '#B9B9D5',
    fontSize: 14,
    marginTop: 5
  },
  editar: {
    color: '#A17D3B',
    fontSize: 12,
    marginTop: 12
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20
  },
  modalConteudo: {
    backgroundColor: '#242365',
    borderRadius: 15,
    padding: 22,
    maxHeight: '85%'
  },
  label: {
    color: '#FFFFFF',
    marginVertical: 15
  },
  input: {
    backgroundColor: '#383780',
    color: '#FFFFFF',
    borderRadius: 8,
    padding: 13,
    marginBottom: 12,
    fontSize: 15
  },
  inputHora: {
    flex: 1,
    minWidth: 0,
    marginBottom: 0
  },
  botaoExcluir: {
    backgroundColor: '#B33A46',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 12
  },
  cancelar: {
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 20,
    padding: 8
  }
});

export default styles;
