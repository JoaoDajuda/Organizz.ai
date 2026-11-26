import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#061827',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 10,
  },
  botaoMenu: {
    width: 42,
    height: 42,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoMenuHover: {
    backgroundColor: 'rgba(212,177,106,0.15)',
  },
  containerTitulo: {
    flex: 1,
    alignItems: 'center',
  },
  titulo: {
    color: '#D4B16A',
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center',
  },
  subtitulo: {
    color: '#E8DFC8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  logo: {
    width: 55,
    height: 55,
  },
  divisoria: {
    width: '100%',
    height: 10,
    marginBottom: 15,
  },
  conteudo: {
    flex: 1,
    minHeight: 0,
  },
});