import React from 'react';
import {
    Modal, View, Text, Pressable, ScrollView,
    KeyboardAvoidingView, Platform, StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ModalBase({
    visivel,
    fechar,
    titulo,
    subtitulo,
    children,
    acoes,
    bloquearFechamento = false,
    maxWidth = 460
}) {
    const fecharSeguro = () => {
        if (!bloquearFechamento) fechar?.();
    };

    return (
        <Modal
            visible={visivel}
            transparent
            animationType="fade"
            onRequestClose={fecharSeguro}
            statusBarTranslucent
        >
            <KeyboardAvoidingView
                style={styles.fundo}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={[styles.card, { maxWidth }]}>
                    <View style={styles.cabecalho}>
                        <View style={styles.titulos}>
                            {!!titulo && (
                                <Text style={styles.titulo}>{titulo}</Text>
                            )}
                            {!!subtitulo && (
                                <Text style={styles.subtitulo}>
                                    {subtitulo}
                                </Text>
                            )}
                        </View>

                        <Pressable
                            onPress={fecharSeguro}
                            disabled={bloquearFechamento}
                            accessibilityLabel="Fechar"
                            style={({ pressed }) => [
                                styles.fechar,
                                pressed && styles.fecharPressionado,
                                bloquearFechamento && styles.fecharDesabilitado
                            ]}
                        >
                            <Ionicons
                                name="close"
                                size={22}
                                color="#D4B16A"
                            />
                        </Pressable>
                    </View>

                    <ScrollView
                        style={styles.scroll}
                        contentContainerStyle={styles.conteudo}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {children}
                    </ScrollView>

                    {!!acoes && (
                        <View style={styles.acoes}>{acoes}</View>
                    )}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    fundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.78)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18
    },
    card: {
        width: '100%',
        maxHeight: '88%',
        backgroundColor: '#0B1B2B',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#A8863E',
        overflow: 'hidden'
    },
    cabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 18,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(168,134,62,0.35)',
        backgroundColor: '#102337'
    },
    titulos: {
        flex: 1,
        minWidth: 0
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 18,
        fontWeight: '600'
    },
    subtitulo: {
        color: '#A6B2BF',
        fontSize: 12,
        marginTop: 3
    },
    fechar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(212,177,106,0.10)'
    },
    fecharPressionado: {
        backgroundColor: 'rgba(212,177,106,0.22)'
    },
    fecharDesabilitado: {
        opacity: 0.4
    },
    scroll: {
        flexGrow: 0,
        flexShrink: 1
    },
    conteudo: {
        padding: 18,
        gap: 14
    },
    acoes: {
        flexDirection: 'row',
        gap: 10,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(168,134,62,0.35)',
        backgroundColor: 'rgba(16,35,55,0.65)'
    }
});
