import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#292872',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 45,
  },
  header: {
    alignItems: 'center',
    marginBottom: 25,
  },
  logo: {
    width: 155,
    height: 105,
    marginBottom: 8,
  },
  titulo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#A17D3B',
  },
  subtitulo: {
    fontSize: 15,
    color: '#FFFFFF',
    marginTop: 5,
  },
  cardSaldo: {
    borderWidth: 1,
    borderColor: '#A17D3B',
    borderRadius: 14,
    padding: 22,
    marginBottom: 15,
    backgroundColor: '#242365',
  },
  labelSaldo: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  valorSaldo: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: 'bold',
    marginTop: 8,
  },
  linhaCards: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  cardResumo: {
    flex: 1,
    backgroundColor: '#242365',
    borderWidth: 1,
    borderColor: '#A17D3B',
    borderRadius: 12,
    padding: 15,
  },
  labelCard: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 10,
  },
  valorReceita: {
    color: '#46D98A',
    fontSize: 16,
    fontWeight: 'bold',
  },
  valorDespesa: {
    color: '#FF6262',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tituloSecao: {
    color: '#A17D3B',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 10,
  },
  cardGrafico: {
    backgroundColor: '#242365',
    borderRadius: 12,
    padding: 18,
    marginBottom: 20,
  },
  labelGrafico: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 8,
  },
  trilha: {
    width: '100%',
    height: 12,
    borderRadius: 10,
    backgroundColor: '#383780',
    overflow: 'hidden',
    marginBottom: 8,
  },
  barraReceita: {
    height: '100%',
    backgroundColor: '#46D98A',
    borderRadius: 10,
  },
  barraDespesa: {
    height: '100%',
    backgroundColor: '#FF6262',
    borderRadius: 10,
  },
  botaoAcao: {
    flex: 1,
    backgroundColor: '#A17D3B',
    paddingVertical: 17,
    borderRadius: 12,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardHistorico: {
    backgroundColor: '#242365',
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  movimentacao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#414080',
    gap: 10,
  },
  detalhesMovimentacao: {
    flex: 1,
  },
  descricao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  data: {
    color: '#B9B9D5',
    fontSize: 12,
    marginTop: 4,
  },
});

export default styles;
