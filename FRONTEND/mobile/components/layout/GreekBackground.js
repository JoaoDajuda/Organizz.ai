import React from 'react';
import {
  View,
  ImageBackground,
  useWindowDimensions
} from 'react-native';
import styles from './stylesGreekBackground';

export default function GreekBackground({ children, variant = 'login' }) {
  const { width } = useWindowDimensions();

  const margin = Math.max(10, Math.min(width * 0.04, 28));
  const padding = Math.max(18, Math.min(width * 0.06, 42));

  const borda = variant === 'login'
    ? require('../../assets/bordaLogin.png')
    : require('../../assets/bordaPrincipal.png');

  return (
    <ImageBackground
      source={require('../../assets/fundo.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={[styles.container, { paddingHorizontal: margin }]}>
        <ImageBackground
          source={borda}
          style={styles.frame}
          resizeMode="stretch"
          imageStyle={styles.imagemBorda}
        >
          <View style={[styles.content, { padding }]}>
            {children}
          </View>
        </ImageBackground>
      </View>
    </ImageBackground>
  );
}