import React, { useState } from 'react';
import {
  View, Text, TextInput, Image, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform,
  Pressable, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import GreekBackground from '../../layout/GreekBackground';
import { criarConta } from '../../../services/api';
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
  const [carregando, setCarregando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  async function cadastrar() {
    if (carregando || sucesso) return;

    setMensagem('');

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

    try {
      setCarregando(true);

      await criarConta(nome.trim(), email.trim(), senha);

      setSucesso(true);
      setMensagem('Conta criada com sucesso!');

      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }]
        });
      }, 1200);

    } catch (erro) {
      setMensagem(erro.message);
    } finally {
      setCarregando(false);
    }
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
                editable={!carregando && !sucesso}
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
                editable={!carregando && !sucesso}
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
                  editable={!carregando && !sucesso}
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
                  editable={!carregando && !sucesso}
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

            {!!mensagem && (
              <Text style={[
                styles.mensagem,
                { color: sucesso ? '#79C99E' : '#E47C7C' }
              ]}>
                {mensagem}
              </Text>
            )}

            <View style={styles.containerActions}>
              <View style={styles.links}>
                <TouchableOpacity
                  disabled={carregando || sucesso}
                  onPress={() => navigation.navigate('Password')}
                >
                  <Text style={styles.link}>
                    Esqueceu sua senha?
                  </Text>
                </TouchableOpacity>

                <Pressable
                  disabled={carregando || sucesso}
                  onPress={() => navigation.navigate('Login')}
                >
                  {({ hovered, pressed }) => (
                    <Text style={[
                      styles.login,
                      (hovered || pressed) && styles.loginHover
                    ]}>
                      Login
                    </Text>
                  )}
                </Pressable>
              </View>

              <TouchableOpacity
                style={styles.botao}
                activeOpacity={0.8}
                onPress={cadastrar}
                disabled={carregando || sucesso}
              >
                {carregando ? (
                  <ActivityIndicator color="#D4B16A" />
                ) : (
                  <Text style={styles.textoBotao}>
                    Cadastrar
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GreekBackground>
  );
}