
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView
} from 'react-native';
import styles from './stylesHome';

export default function Home({ navigation }) {
  const [menuAberto, setMenuAberto] = useState(false);

  const navegar = (pagina) => {
    setMenuAberto(false);
    navigation.navigate(pagina);
  };

  const sair = () => {
    setMenuAberto(false);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }]
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={() => setMenuAberto(true)}>
          <Text style={styles.iconeMenu}>☰</Text>
        </TouchableOpacity>

        <Image
          source={require('../../../assets/logoMinimal.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo}>Bem-vindo ao Organizz.ai</Text>
        <Text style={styles.subtitulo}>
          Organize sua rotina e suas finanças em um só lugar.
        </Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navegar('Agenda')}
        >
          <Text style={styles.tituloCard}>Minha Agenda</Text>
          <Text style={styles.descricaoCard}>
            Gerencie seus compromissos e horários.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navegar('Planner')}
        >
          <Text style={styles.tituloCard}>Minhas Finanças</Text>
          <Text style={styles.descricaoCard}>
            Acompanhe seu planejamento financeiro.
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {menuAberto && (
        <View style={styles.fundoMenu}>
          <View style={styles.menuLateral}>
            <TouchableOpacity onPress={() => setMenuAberto(false)}>
              <Text style={styles.fecharMenu}>✕</Text>
            </TouchableOpacity>

            <Image
              source={require('../../../assets/logoMinimal.png')}
              style={styles.logoMenu}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={styles.itemMenu}
              onPress={() => navegar('Home')}
            >
              <Text style={styles.textoMenu}>Início</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemMenu}
              onPress={() => navegar('Agenda')}
            >
              <Text style={styles.textoMenu}>Agenda</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemMenu}
              onPress={() => navegar('Planner')}
            >
              <Text style={styles.textoMenu}>Minhas Finanças</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemMenu}
              onPress={() => navegar('CreateUser')}
            >
              <Text style={styles.textoMenu}>Cadastrar Usuário</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemMenu}
              onPress={sair}
            >
              <Text style={styles.textoMenu}>Sair</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.areaExterna}
            onPress={() => setMenuAberto(false)}
            activeOpacity={1}
          />
        </View>
      )}
    </View>
  );
};
