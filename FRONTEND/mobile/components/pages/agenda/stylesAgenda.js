import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  conteudo: {
    paddingTop: 5,
    paddingBottom: 25,
    gap: 18
  },
  painel: {
    backgroundColor: '#102337',
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 8,
    padding: 14
  },
  cabecalhoSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15
  },
  tituloSecao: {
    color: '#D4B16A',
    fontSize: 18,
    fontWeight: '500',
    flexShrink: 1
  },
  calendario: {
    borderRadius: 6,
    paddingBottom: 5
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15
  },
  dataSelecionada: {
    color: '#E8DFC8',
    fontSize: 13,
    marginTop: 5
  },
  botaoNovo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4B16A',
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4
  },
  botao: {
    backgroundColor: '#D4B16A',
    padding: 13,
    borderRadius: 6,
    alignItems: 'center'
  },
  textoBotao: {
    color: '#061827',
    fontWeight: '600',
    fontSize: 14
  },
  estadoVazio: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 12
  },
  textoVazio: {
    color: '#A9ADB5',
    textAlign: 'center',
    fontSize: 13
  },
  cardEvento: {
    backgroundColor: '#1B2A4A',
    borderLeftWidth: 3,
    borderLeftColor: '#D4B16A',
    borderRadius: 5,
    padding: 13,
    marginBottom: 10
  },
  linhaEvento: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  horario: {
    color: '#D4B16A',
    fontWeight: '600',
    fontSize: 13
  },
  nomeEvento: {
    color: '#F5F0E6',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 6
  },
  descricao: {
    color: '#BFC4CC',
    fontSize: 13,
    marginTop: 5
  },
  percentual: {
    color: '#D4B16A',
    fontSize: 35,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8
  },
  textoDistribuicao: {
    color: '#E8DFC8',
    textAlign: 'center',
    fontSize: 13,
    marginTop: 5
  },
  barraFundo: {
    height: 12,
    backgroundColor: '#34465B',
    borderRadius: 6,
    overflow: 'hidden',
    marginVertical: 22
  },
  barraPreenchida: {
    height: '100%',
    backgroundColor: '#D4B16A',
    borderRadius: 6
  },
  resumo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15
  },
  resumoItem: {
    flex: 1,
    minWidth: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  resumoTexto: {
    flex: 1
  },
  indicadorOcupado: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#D4B16A'
  },
  indicadorLivre: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#52677F'
  },
  textoResumo: {
    color: '#BFC4CC',
    fontSize: 11
  },
  valorResumo: {
    color: '#F5F0E6',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 5
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalConteudo: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: '#102337',
    borderWidth: 1,
    borderColor: '#A8863E',
    borderRadius: 8,
    padding: 20
  },
  label: {
    color: '#D4B16A',
    fontSize: 14,
    marginBottom: 15
  },
  input: {
    backgroundColor: '#49443E',
    color: '#FFFFFF',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
    minHeight: 45
  },
  inputDescricao: {
    minHeight: 80,
    textAlignVertical: 'top'
  },
  inputHora: {
    flex: 1,
    minWidth: 0,
    marginBottom: 0
  },
  botaoExcluir: {
    backgroundColor: '#78343C',
    borderWidth: 1,
    borderColor: '#A24B54',
    padding: 13,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 12
  },
  textoExcluir: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500'
  },
  cancelar: {
    color: '#D4B16A',
    textAlign: 'center',
    marginTop: 15,
    padding: 8
  },
  botaoCompacto: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    alignSelf: 'flex-start'
  },
  textoPerigo: {
    color: '#E47C7C'
  },
  alertaErro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(228,124,124,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(228,124,124,0.35)',
    borderRadius: 8,
    padding: 12
  },
  alertaErroTexto: {
    color: '#E47C7C',
    fontSize: 13,
    flexShrink: 1
  },
  modalAcoes: {
    flexDirection: 'row',
    gap: 10
  },
  acaoModal: {
    flex: 1
  },
  grupoCampo: {
    gap: 8
  },
  labelCampo: {
    color: '#D4B16A',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase'
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  chip: {
    borderWidth: 1,
    borderColor: '#304052',
    backgroundColor: 'rgba(16,35,55,0.7)',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12
  },
  chipAtivo: {
    borderColor: '#D4B16A',
    backgroundColor: 'rgba(212,177,106,0.14)'
  },
  chipTexto: {
    color: '#BFC4CC',
    fontSize: 12
  },
  chipTextoAtivo: {
    color: '#F5F0E6',
    fontWeight: '600'
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: '#304052',
    backgroundColor: 'rgba(16,35,55,0.7)',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 13
  },
  toggleAtivo: {
    borderColor: 'rgba(121,201,158,0.55)',
    backgroundColor: 'rgba(121,201,158,0.08)'
  },
  toggleTexto: {
    color: '#E8DFC8',
    fontSize: 13,
    fontWeight: '500'
  },
  linhaCampos: {
    flexDirection: 'row',
    gap: 10
  },
  campoMetade: {
    flex: 1
  }
});

export default styles;