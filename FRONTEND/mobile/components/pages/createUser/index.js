import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform, Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import GreekBackground from '../../layout/GreekBackground';
import styles from './stylesCreateUser';

export default function CreateUser() {
  const navigation = useNavigation();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  function cadastrar() {
    if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) {
      setMensagem('Preencha todos os campos.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
  setMensagem('Digite um email válido.');
  return;
}

    if (senha.length < 8) {
      setMensagem('A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setMensagem('As senhas não coincidem.');
      return;
    }

    setMensagem('Dados válidos. Aguardando integração com a API.');
  }

  return (
    <GreekBackground variant="login">
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <Image
              style={styles.logo}
              source={require('../../../assets/logoMinimal.png')}
              resizeMode="contain"
            />

            <View style={styles.containerInputs}>
              <TextInput
                style={styles.input}
                placeholder="Digite seu nome:"
                placeholderTextColor="#FFFFFF"
                value={nome}
                onChangeText={setNome}
                maxLength={150}
              />

              <TextInput
                style={styles.input}
                placeholder="Digite seu email:"
                placeholderTextColor="#FFFFFF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={200}
              />

              <View style={styles.containerSenha}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="Digite sua senha:"
                  placeholderTextColor="#FFFFFF"
                  value={senha}
                  onChangeText={setSenha}
                  secureTextEntry={!mostrarSenha}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <TouchableOpacity
                  style={styles.olho}
                  onPress={() => setMostrarSenha(!mostrarSenha)}
                  accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  <Ionicons
                    name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color="#C49A46"
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.containerSenha}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="Confirme sua senha:"
                  placeholderTextColor="#FFFFFF"
                  value={confirmarSenha}
                  onChangeText={setConfirmarSenha}
                  secureTextEntry={!mostrarConfirmacao}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <TouchableOpacity
                  style={styles.olho}
                  onPress={() => setMostrarConfirmacao(!mostrarConfirmacao)}
                  accessibilityLabel={mostrarConfirmacao ? 'Ocultar confirmação' : 'Mostrar confirmação'}
                >
                  <Ionicons
                    name={mostrarConfirmacao ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color="#C49A46"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {mensagem !== '' && (
              <Text style={styles.mensagem}>{mensagem}</Text>
            )}

            <View style={styles.containerActions}>
              <View style={styles.links}>
                <TouchableOpacity
                onPress={() => navigation.navigate('Password')}
                >
                  <Text style={styles.link}>
                    Esqueceu sua senha?
                  </Text>
                </TouchableOpacity>

                <Pressable
                  onPress={() => navigation.navigate('Login')}
                >
                    {({ hovered, pressed }) =>(
                        <Text
                        style = {[
                            styles.login,
                            (hovered || pressed) && styles.loginHover
                        ]}
                        >
                            Login
                        </Text>
                    )}
                  
                </Pressable>
              </View>

              <TouchableOpacity
                style={styles.botao}
                activeOpacity={0.8}
                onPress={cadastrar}
              >
                <Text style={styles.textoBotao}>Cadastrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GreekBackground>
  );
}
