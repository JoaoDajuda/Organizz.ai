import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import GreekBackground from '../../layout/GreekBackground';
import styles from './stylesPassword';

export default function Password() {
  const navigation = useNavigation();

  const [etapa, setEtapa] = useState(1);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  function avancar() {
    setMensagem('');

    if (etapa === 1) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setMensagem('Digite um email válido.');
        return;
      }

      setEtapa(2);
    } else if (etapa === 2) {
      if (!codigo.trim()) {
        setMensagem('Informe o código de recuperação.');
        return;
      }

      setEtapa(3);
    } else {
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
  }

  function voltar() {
    setMensagem('');

    if (etapa > 1) {
      setEtapa(etapa - 1);
    } else {
      navigation.navigate('Login');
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

            <Text style={styles.titulo}>
              {etapa === 1
                ? 'Recuperar senha'
                : etapa === 2
                ? 'Código de recuperação'
                : 'Redefinir senha'}
            </Text>

            <Text style={styles.descricao}>
              {etapa === 1
                ? 'Informe seu email para recuperar sua senha.'
                : etapa === 2
                ? 'Informe o código de recuperação.'
                : 'Cadastre sua nova senha.'}
            </Text>

            <View style={styles.containerInputs}>
              {etapa === 1 && (
                <TextInput
                  style={styles.input}
                  placeholder="Digite seu email:"
                  placeholderTextColor="#FFFFFF"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}

              {etapa === 2 && (
                <TextInput
                  style={styles.input}
                  placeholder="Digite o código:"
                  placeholderTextColor="#FFFFFF"
                  value={codigo}
                  onChangeText={setCodigo}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}

              {etapa === 3 && (
                <>
                  <View style={styles.containerSenha}>
                    <TextInput
                      style={styles.inputSenha}
                      placeholder="Digite sua nova senha:"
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
                      placeholder="Confirme sua nova senha:"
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
                </>
              )}
            </View>

            {mensagem !== '' && (
              <Text style={styles.mensagem}>{mensagem}</Text>
            )}

            <View style={styles.containerActions}>
              <Pressable onPress={voltar}>
                {({ hovered, pressed }) => (
                  <Text style={[
                    styles.link,
                    (hovered || pressed) && styles.linkHover
                  ]}>
                    Voltar
                  </Text>
                )}
              </Pressable>

              <TouchableOpacity
                style={styles.botao}
                activeOpacity={0.8}
                onPress={avancar}
              >
                <Text style={styles.textoBotao}>
                  {etapa === 1
                    ? 'Enviar código'
                    : etapa === 2
                    ? 'Continuar'
                    : 'Redefinir senha'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.indicadores}>
              {[1, 2, 3].map(numero => (
                <View
                  key={numero}
                  style={[
                    styles.indicador,
                    etapa === numero && styles.indicadorAtivo
                  ]}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GreekBackground>
  );
}