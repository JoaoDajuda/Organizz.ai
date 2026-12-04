import React, { useState } from 'react';
import {
    Image, Text, View, TouchableOpacity,
    ScrollView, KeyboardAvoidingView, Platform,
    Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import GreekBackground from '../../layout/GreekBackground';
import Botao from '../../ui/Botao';
import Campo from '../../ui/Campo';
import { fazerLogin } from '../../../services/api';
import styles from './stylesLogin';

export default function Login() {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mensagem, setMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);

    async function entrar() {
        setMensagem('');

        if (!email.trim() || !senha) {
            setMensagem('Preencha o email e a senha.');
            return;
        }

        try {
            setCarregando(true);
            await fazerLogin(email.trim(), senha);

            navigation.reset({
                index: 0,
                routes: [{ name: 'Agenda' }]
            });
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
                            <Campo
                                label="E-mail"
                                icone="mail-outline"
                                placeholder="voce@exemplo.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                value={email}
                                onChangeText={setEmail}
                            />

                            <Campo
                                label="Senha"
                                icone="lock-closed-outline"
                                placeholder="Sua senha"
                                secureTextEntry={!mostrarSenha}
                                value={senha}
                                onChangeText={setSenha}
                                direita={(
                                    <TouchableOpacity
                                        onPress={() =>
                                            setMostrarSenha(!mostrarSenha)
                                        }
                                        style={styles.olho}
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

                            {!!mensagem && (
                                <View style={styles.alerta}>
                                    <Ionicons
                                        name="alert-circle-outline"
                                        size={16}
                                        color="#E47C7C"
                                    />

                                    <Text style={styles.alertaTexto}>
                                        {mensagem}
                                    </Text>
                                </View>
                            )}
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

                            <Botao
                                variante="primario"
                                onPress={entrar}
                                carregando={carregando}
                                style={styles.botaoLogin}
                            >
                                Entrar
                            </Botao>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </GreekBackground>
    );
}