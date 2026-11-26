import React, { useState } from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GreekBackground from './GreekBackground';
import Sidebar from './Sidebar';
import styles from './stylesMainLayout';

export default function MainLayout({
  children,
  navigation,
  paginaAtual,
  titulo,
  subtitulo
}) {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <View style={styles.container}>
      <GreekBackground variant="principal">
        <View style={styles.cabecalho}>
          <Pressable
            onPress={() => setMenuAberto(true)}
            accessibilityLabel="Abrir menu"
          >
            {({ hovered, pressed }) => (
              <View style={[
                styles.botaoMenu,
                (hovered || pressed) && styles.botaoMenuHover
              ]}>
                <Ionicons
                  name="menu-outline"
                  size={30}
                  color="#D4B16A"
                />
              </View>
            )}
          </Pressable>

          <View style={styles.containerTitulo}>
            <Text style={styles.titulo}>{titulo}</Text>
            <Text style={styles.subtitulo}>{subtitulo}</Text>
          </View>

          <Image
            source={require('../../assets/logoMinimal.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Image
          source={require('../../assets/bordaTopo.png')}
          style={styles.divisoria}
          resizeMode="stretch"
        />

        <View style={styles.conteudo}>
          {children}
        </View>
      </GreekBackground>

      <Sidebar
        aberto={menuAberto}
        fechar={() => setMenuAberto(false)}
        navigation={navigation}
        paginaAtual={paginaAtual}
      />
    </View>
  );
}