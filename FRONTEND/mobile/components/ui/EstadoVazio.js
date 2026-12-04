import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EstadoVazio({
    icone = 'sparkles-outline',
    titulo,
    descricao,
    compacto = false,
    children
}) {
    return (
        <View style={[styles.container, compacto && styles.compacto]}>
            <View style={styles.circulo}>
                <Ionicons name={icone} size={22} color="#D4B16A" />
            </View>

            {!!titulo && <Text style={styles.titulo}>{titulo}</Text>}
            {!!descricao && (
                <Text style={styles.descricao}>{descricao}</Text>
            )}

            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 26,
        paddingHorizontal: 18,
        gap: 8
    },
    compacto: {
        paddingVertical: 18
    },
    circulo: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(212,177,106,0.10)',
        borderWidth: 1,
        borderColor: 'rgba(168,134,62,0.45)',
        marginBottom: 2
    },
    titulo: {
        color: '#E8DFC8',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center'
    },
    descricao: {
        color: '#A6B2BF',
        fontSize: 12,
        lineHeight: 18,
        textAlign: 'center',
        maxWidth: 300
    }
});
