import React, { useState } from 'react';
import {
    Image, Text, View, TextInput, TouchableOpacity,
    ScrollView, KeyboardAvoidingView, Platform,
    Pressable, ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import GreekBackground from '../../layout/GreekBackground';
import { fazerLogin } from '../../../services/api';
import styles from './stylesLogin';

export default function Login() {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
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
                            <TextInput
                                style={styles.input}
                                placeholder="Digite seu email:"
                                placeholderTextColor="#FFFFFF"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                value={email}
                                onChangeText={setEmail}
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Digite sua senha:"
                                placeholderTextColor="#FFFFFF"
                                secureTextEntry
                                value={senha}
                                onChangeText={setSenha}
                            />

                            {!!mensagem && (
                                <Text style={{
                                    color: '#E47C7C',
                                    textAlign: 'center'
                                }}>
                                    {mensagem}
                                </Text>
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

                            <TouchableOpacity
                                style={styles.botao}
                                onPress={entrar}
                                disabled={carregando}
                            >
                                {carregando ? (
                                    <ActivityIndicator color="#D4B16A" />
                                ) : (
                                    <Text style={styles.textoBotao}>Login</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </GreekBackground>
    );
}