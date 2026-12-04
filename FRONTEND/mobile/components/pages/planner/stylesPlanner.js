import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  conteudo: {
    width: '100%',
    maxWidth: 1250,
    alignSelf: 'center',
    paddingVertical: 10,
    paddingBottom: 25,
  },
  resumo: {
    gap: 12,
    marginBottom: 20,
  },
  resumoDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  cardSaldo: {
    flexGrow: 1,
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 8,
    padding: 20,
    backgroundColor: 'rgba(16,35,55,0.92)',
    gap: 8,
  },
  labelSaldo: {
    color: '#E8DFC8',
    fontSize: 15,
  },
  valorSaldo: {
    color: '#D4B16A',
    fontSize: 28,
    fontWeight: 'bold',
  },
  linhaCards: {
    flexDirection: 'row',
    gap: 12,
  },
  colunaCards: {
    flexDirection: 'column',
  },
  cardsDesktop: {
    flex: 2,
  },
  cardResumo: {
    flex: 1,
    minWidth: 0,
    backgroundColor: 'rgba(16,35,55,0.92)',
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 8,
    padding: 14,
    gap: 8,
  },
  labelCard: {
    color: '#E8DFC8',
    fontSize: 14,
  },
  valorReceita: {
    color: '#79C99E',
    fontSize: 14,
    fontWeight: 'bold',
  },
  valorDespesa: {
    color: '#E47C7C',
    fontSize: 14,
    fontWeight: 'bold',
  },
  painel: {
    gap: 20,
  },
  painelDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  colunaPainel: {
    flex: 1,
    minWidth: 0,
    gap: 12,
  },
  tituloSecao: {
    color: '#D4B16A',
    fontSize: 19,
    fontWeight: '500',
    marginTop: 8,
  },
  cabecalhoGrafico: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fonteSeletor: {
    flexDirection: 'row',
    backgroundColor: 'rgba(201,169,77,0.10)',
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 6,
    overflow: 'hidden',
  },
  fonteBotao: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  fonteBotaoAtivo: {
    backgroundColor: 'rgba(201,169,77,0.30)',
  },
  textoFonte: {
    color: '#A6B2BF',
    fontSize: 13,
    fontWeight: '500',
  },
  textoFonteAtivo: {
    color: '#D4B16A',
  },
  cardGrafico: {
    backgroundColor: 'rgba(16,35,55,0.92)',
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 8,
    padding: 18,
  },
  labelGrafico: {
    color: '#E8DFC8',
    fontSize: 14,
    marginBottom: 8,
  },
  espacoGrafico: {
    marginTop: 20,
  },
  trilha: {
    width: '100%',
    height: 10,
    borderRadius: 5,
    backgroundColor: '#263B50',
    overflow: 'hidden',
    marginBottom: 8,
  },
  barraReceita: {
    height: '100%',
    backgroundColor: '#79C99E',
    borderRadius: 5,
  },
  barraDespesa: {
    height: '100%',
    backgroundColor: '#E47C7C',
    borderRadius: 5,
  },
  botaoAcao: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(201,169,77,0.12)',
    borderWidth: 1,
    borderColor: '#A8863E',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  textoBotao: {
    color: '#D4B16A',
    fontSize: 14,
    fontWeight: '500',
  },
  cardHistorico: {
    backgroundColor: 'rgba(16,35,55,0.92)',
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  movimentacao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(168,134,62,0.25)',
    gap: 8,
  },
  iconeMovimentacao: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detalhesMovimentacao: {
    flex: 1,
    minWidth: 0,
  },
  descricao: {
    color: '#E8DFC8',
    fontSize: 14,
    fontWeight: '500',
  },
  data: {
    color: '#A6B2BF',
    fontSize: 11,
    marginTop: 4,
  },
})