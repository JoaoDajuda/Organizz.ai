import React, { useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GreekBackground from './GreekBackground';
import Sidebar from './Sidebar';
import Nizza from '../pages/nizza';
import styles from './stylesMainLayout';

export default function MainLayout({
    children, navigation, paginaAtual, titulo, subtitulo
}) {
    const [menuAberto, setMenuAberto] = useState(false);
    const [nizzaAberta, setNizzaAberta] = useState(false);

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

            {!menuAberto && (
                <Pressable
                    accessibilityLabel="Abrir NIZZA"
                    onPress={() => setNizzaAberta(true)}
                    style={({ pressed }) => [
                        estiloNizza.botao,
                        pressed && { opacity: 0.8 }
                    ]}
                >
                    <Text style={estiloNizza.letra}>N</Text>
                </Pressable>
            )}

            <Sidebar
                aberto={menuAberto}
                fechar={() => setMenuAberto(false)}
                navigation={navigation}
                paginaAtual={paginaAtual}
            />

            <Nizza
                aberto={nizzaAberta}
                fechar={() => setNizzaAberta(false)}
            />
        </View>
    );
}

const estiloNizza = StyleSheet.create({
    botao: {
        position: 'absolute',
        right: 28,
        bottom: 48,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#061827',
        borderWidth: 2,
        borderColor: '#D4B16A',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        zIndex: 10
    },
    letra: {
        fontSize: 33,
        fontFamily: 'serif',
        fontWeight: 'bold',
        color: '#D4B16A'
    }
});