import React, { useState } from 'react';
import {
  View, Text, Image, ImageBackground,
  Pressable, ScrollView, Modal,
  useWindowDimensions, Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sair as encerrarSessao } from '../../services/api';
import styles from './stylesSidebar';

export default function Sidebar({
  aberto,
  fechar,
  navigation,
  paginaAtual
}) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const larguraMenu = Math.min(width * 0.78, 300);
  const [saindo, setSaindo] = useState(false);

  const itens = [
    {
      titulo: 'Rotina',
      icone: 'calendar-outline',
      pagina: 'Agenda'
    },
    {
      titulo: 'Finanças',
      icone: 'wallet-outline',
      pagina: 'Planner'
    }
  ];

  function navegar(pagina) {
    fechar();

    if (paginaAtual !== pagina) {
      navigation.navigate(pagina);
    }
  }

  async function sair() {
    if (saindo) return;

    try {
      setSaindo(true);

      await encerrarSessao();

      fechar();

      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }]
      });

    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível encerrar a sessão.');
    } finally {
      setSaindo(false);
    }
  }

  return (
    <Modal
      visible={aberto}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={fechar}
    >
      <View style={styles.fundoMenu}>
        <View style={[
          styles.menuLateral,
          { width: larguraMenu }
        ]}>
          <ImageBackground
            source={require('../../assets/fundo.png')}
            style={styles.fundoMarmore}
            imageStyle={styles.imagemFundo}
            resizeMode="cover"
          >
            <View style={styles.estruturaMenu}>
              <ScrollView
                style={styles.scroll}
                contentContainerStyle={[
                  styles.conteudo,
                  {
                    paddingTop: Math.max(insets.top, 15) + 10,
                    paddingBottom: Math.max(insets.bottom, 15) + 10
                  }
                ]}
                showsVerticalScrollIndicator={false}
              >
                <Pressable
                  style={styles.fechar}
                  onPress={fechar}
                  accessibilityLabel="Fechar menu"
                >
                  <Ionicons
                    name="close-outline"
                    size={28}
                    color="#D4B16A"
                  />
                </Pressable>

                <Image
                  source={require('../../assets/logoMinimal.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />

                <Image
                  source={require('../../assets/bordaTopo.png')}
                  style={styles.divisoria}
                  resizeMode="stretch"
                />

                <View style={styles.navegacao}>
                  {itens.map(item => (
                    <Pressable
                      key={item.pagina}
                      onPress={() => navegar(item.pagina)}
                      disabled={saindo}
                    >
                      {({ hovered, pressed }) => (
                        <View style={[
                          styles.item,
                          paginaAtual === item.pagina && styles.itemAtivo,
                          (hovered || pressed) && styles.itemHover
                        ]}>
                          <Ionicons
                            name={item.icone}
                            size={23}
                            color="#D4B16A"
                          />

                          <Text style={[
                            styles.textoItem,
                            paginaAtual === item.pagina && styles.textoAtivo
                          ]}>
                            {item.titulo}
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  ))}

                  <Pressable
                    onPress={sair}
                    disabled={saindo}
                  >
                    {({ hovered, pressed }) => (
                      <View style={[
                        styles.item,
                        (hovered || pressed) && styles.itemHover
                      ]}>
                        <Ionicons
                          name="log-out-outline"
                          size={23}
                          color="#D4B16A"
                        />

                        <Text style={styles.textoItem}>
                          {saindo ? 'Saindo...' : 'Sair'}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                </View>

                <View style={styles.containerEstatua}>
                  <Image
                    source={require('../../assets/davi.png')}
                    style={styles.estatua}
                    resizeMode="contain"
                  />
                </View>
              </ScrollView>

              <ImageBackground
                source={require('../../assets/bordaLateral.png')}
                style={styles.bordaLateral}
                resizeMode="stretch"
              />
            </View>
          </ImageBackground>
        </View>

        <Pressable
          style={styles.areaExterna}
          onPress={fechar}
          accessibilityLabel="Fechar menu lateral"
        />
      </View>
    </Modal>
  );
}