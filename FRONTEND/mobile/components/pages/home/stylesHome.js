
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#292872'
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 55,
    paddingHorizontal: 24,
    paddingBottom: 15
  },
  iconeMenu: {
    color: '#A17D3B',
    fontSize: 30,
    marginRight: 20
  },
  logo: {
    width: 140,
    height: 55
  },
  conteudo: {
    padding: 24,
    paddingBottom: 50
  },
  titulo: {
    color: '#A17D3B',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 12
  },
  subtitulo: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 30,
    lineHeight: 23
  },
  card: {
    backgroundColor: '#242365',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#A17D3B',
    padding: 22,
    marginBottom: 18
  },
  tituloCard: {
    color: '#A17D3B',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 8
  },
  descricaoCard: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 21
  },
  fundoMenu: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.55)',
    zIndex: 10,
    elevation: 10
  },
  menuLateral: {
    width: '75%',
    maxWidth: 320,
    backgroundColor: '#242365',
    paddingTop: 55,
    paddingHorizontal: 22,
    borderRightWidth: 1,
    borderRightColor: '#A17D3B'
  },
  areaExterna: {
    flex: 1
  },
  fecharMenu: {
    color: '#A17D3B',
    fontSize: 25,
    alignSelf: 'flex-end'
  },
  logoMenu: {
    width: 170,
    height: 85,
    alignSelf: 'center',
    marginBottom: 35
  },
  itemMenu: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: '#49477D'
  },
  textoMenu: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500'
  }
});
