import React from 'react';
import {
  Image,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import GreekBackground from '../../layout/GreekBackground';
import styles from './stylesLogin';

export default function Login() {
  const navigation = useNavigation();

  return (
    <GreekBackground variant="login">
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={Platform.OS === 'ios'}
      >
        <ScrollView
          style={styles.scroll}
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
                placeholder="Digite seu email:"
                placeholderTextColor="#FFFFFF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TextInput
                style={styles.input}
                placeholder="Digite sua senha:"
                placeholderTextColor="#FFFFFF"
                secureTextEntry
              />
            </View>

            <View style={styles.containerActions}>
              <View style={styles.links}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Password')}
                >
                  <Text style={styles.esqueceuSenha}>
                    Esqueceu sua senha?
                  </Text>
                </TouchableOpacity>

                <Pressable
                  onPress={() => navigation.navigate('CreateUser')}
                >
                  {({ hovered, pressed }) => (
                    <Text style={[
                      styles.cadastro,
                      (hovered || pressed) && styles.cadastroHover
                    ]}>
                      Cadastre-se
                    </Text>
                  )}
                </Pressable>
              </View>

              <TouchableOpacity
                style={styles.botao}
                activeOpacity={0.8}
                onPress={() => navigation.reset({
                  index: 0,
                  routes: [{ name: 'Agenda' }]
                })}
              >
                <Text style={styles.textoBotao}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GreekBackground>
  );
}