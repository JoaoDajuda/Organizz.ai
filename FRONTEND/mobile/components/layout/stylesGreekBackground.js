import { StyleSheet, Platform } from 'react-native';

export default StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    backgroundColor: '#061827',
  },
  container: {
    flex: 1,
    width: '100%',
    paddingTop: Platform.OS === 'web' ? 15 : 45,
    paddingBottom: Platform.OS === 'web' ? 15 : 35,
  },
  frame: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    minHeight: 0,
  },
  imagemBorda: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    minHeight: 0,
  },
});