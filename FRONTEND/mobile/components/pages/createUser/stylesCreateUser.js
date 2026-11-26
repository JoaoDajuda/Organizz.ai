import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    width: '65%',
    maxWidth: 160,
    height: 145,
    marginBottom: 15,
  },

  containerInputs: {
    width: '100%',
    maxWidth: 290,
    gap: 16,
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

  containerSenha: {
    width: '100%',
    minHeight: 45,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#49443E',
    borderRadius: 6,
  },

  inputSenha: {
    flex: 1,
    minWidth: 0,
    minHeight: 45,
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },

  olho: {
    paddingHorizontal: 12,
    minHeight: 45,
    justifyContent: 'center',
    alignItems: 'center',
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

  login: {
    color: '#D4B16A',
    fontSize: 14,
  },

  loginHover: {
    color: '#9C7938',
  },

  links: {
    flexShrink: 1,
    gap: 4,
  },

  link: {
    color: '#E0E0E0',
    fontSize: 14,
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

  mensagem: {
    width: '100%',
    maxWidth: 290,
    color: '#D4B16A',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
  },
})
