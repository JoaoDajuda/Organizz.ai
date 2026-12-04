import React, { useState } from 'react';
import {
  View,
  Text,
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
import Botao from '../../ui/Botao';
import Campo from '../../ui/Campo';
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
                <Campo
                  label="E-mail"
                  icone="mail-outline"
                  placeholder="voce@exemplo.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}

              {etapa === 2 && (
                <Campo
                  label="Código de recuperação"
                  icone="key-outline"
                  placeholder="Digite o código recebido"
                  value={codigo}
                  onChangeText={setCodigo}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}

              {etapa === 3 && (
                <>
                  <Campo
                    label="Nova senha"
                    icone="lock-closed-outline"
                    placeholder="Mínimo de 8 caracteres"
                    value={senha}
                    onChangeText={setSenha}
                    secureTextEntry={!mostrarSenha}
                    autoCapitalize="none"
                    autoCorrect={false}
                    direita={(
                      <TouchableOpacity
                        style={styles.olho}
                        onPress={() => setMostrarSenha(!mostrarSenha)}
                        accessibilityLabel={mostrarSenha
                          ? 'Ocultar senha'
                          : 'Mostrar senha'}
                      >
                        <Ionicons
                          name={mostrarSenha
                            ? 'eye-off-outline'
                            : 'eye-outline'}
                          size={20}
                          color="#C49A46"
                        />
                      </TouchableOpacity>
                    )}
                  />

                  <Campo
                    label="Confirmar nova senha"
                    icone="shield-checkmark-outline"
                    placeholder="Repita a nova senha"
                    value={confirmarSenha}
                    onChangeText={setConfirmarSenha}
                    secureTextEntry={!mostrarConfirmacao}
                    autoCapitalize="none"
                    autoCorrect={false}
                    direita={(
                      <TouchableOpacity
                        style={styles.olho}
                        onPress={() =>
                          setMostrarConfirmacao(!mostrarConfirmacao)
                        }
                        accessibilityLabel={mostrarConfirmacao
                          ? 'Ocultar confirmação'
                          : 'Mostrar confirmação'}
                      >
                        <Ionicons
                          name={mostrarConfirmacao
                            ? 'eye-off-outline'
                            : 'eye-outline'}
                          size={20}
                          color="#C49A46"
                        />
                      </TouchableOpacity>
                    )}
                  />
                </>
              )}
            </View>

            {mensagem !== '' && (
              <View style={styles.alerta}>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color="#D4B16A"
                />

                <Text style={styles.alertaTexto}>{mensagem}</Text>
              </View>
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

              <Botao
                variante="primario"
                onPress={avancar}
                style={styles.botaoAvancar}
              >
                {etapa === 1
                  ? 'Enviar código'
                  : etapa === 2
                  ? 'Continuar'
                  : 'Redefinir senha'}
              </Botao>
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