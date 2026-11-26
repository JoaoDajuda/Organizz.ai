import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  fundoMenu: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  menuLateral: {
    height: '100%',
    flexShrink: 0,
    backgroundColor: '#061827',
  },
  fundoMarmore: {
    flex: 1,
    width: '100%',
    height: '100%',
    minWidth: 0,
    minHeight: 0,
  },
  imagemFundo: {
    width: '100%',
    height: '100%',
  },
  estruturaMenu: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    minWidth: 0,
    minHeight: 0,
  },
  scroll: {
    flex: 1,
    minWidth: 0,
  },
  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 22,
  },
  fechar: {
    alignSelf: 'flex-end',
    padding: 5,
  },
  logo: {
    width: '100%',
    height: 115,
    alignSelf: 'center',
    marginBottom: 20,
  },
  divisoria: {
    width: '100%',
    height: 12,
    marginBottom: 25,
  },
  navegacao: {
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderRadius: 5,
    gap: 14,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  itemAtivo: {
    backgroundColor: 'rgba(201,169,77,0.15)',
    borderColor: '#A8863E',
  },
  itemHover: {
    backgroundColor: 'rgba(201,169,77,0.25)',
  },
  textoItem: {
    flex: 1,
    color: '#E8DFC8',
    fontSize: 16,
    fontWeight: '500',
  },
  textoAtivo: {
    color: '#D4B16A',
  },
  containerEstatua: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 30,
  },
  estatua: {
    width: '100%',
    height: 260,
  },
  bordaLateral: {
    width: 8,
    alignSelf: 'stretch',
    flexShrink: 0,
  },
  areaExterna: {
    flex: 1,
  },
});