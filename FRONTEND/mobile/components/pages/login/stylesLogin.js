import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignSelf: 'stretch',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  formContainer: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  logo: {
    width: 180,
    maxWidth: '65%',
    height: 165,
    marginBottom: 15,
  },
  containerInputs: {
    width: '100%',
    maxWidth: 290,
    alignSelf: 'center',
    gap: 14,
  },
  olho: {
    paddingLeft: 8,
    paddingVertical: 10
  },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(228,124,124,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(228,124,124,0.35)',
    borderRadius: 8,
    padding: 11
  },
  alertaTexto: {
    color: '#E47C7C',
    fontSize: 12,
    flexShrink: 1
  },
  botaoLogin: {
    minWidth: 112
  },
  input: {
    width: '100%',
    minHeight: 45,
    borderRadius: 6,
    backgroundColor: '#49443E',
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  containerActions: {
    width: '100%',
    maxWidth: 290,
    marginTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  links: {
    flexShrink: 1,
    gap: 4,
  },
  esqueceuSenha: {
    color: '#E0E0E0',
    fontSize: 14,
  },
  cadastro: {
    color: '#D4B16A',
    fontSize: 14,
  },
  cadastroHover: {
    color: '#9C7938',
  },
  botao: {
    backgroundColor: '#49443E',
    borderRadius: 6,
    minWidth: 85,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
})