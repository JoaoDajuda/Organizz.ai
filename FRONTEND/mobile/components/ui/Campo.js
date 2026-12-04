import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Campo({
    label,
    icone,
    erro,
    direita,
    style,
    inputStyle,
    caixaStyle,
    multiline = false,
    editable = true,
    onFocus,
    onBlur,
    ...props
}) {
    const [focado, setFocado] = useState(false);

    return (
        <View style={[styles.wrapper, style]}>
            {!!label && <Text style={styles.label}>{label}</Text>}

            <View style={[
                styles.caixa,
                multiline && styles.caixaMultilinha,
                focado && styles.caixaFocada,
                !!erro && styles.caixaErro,
                editable === false && styles.caixaDesabilitada,
                caixaStyle
            ]}>
                {!!icone && (
                    <Ionicons
                        name={icone}
                        size={18}
                        color={focado ? '#D4B16A' : '#8B98A5'}
                        style={styles.icone}
                    />
                )}

                <TextInput
                    style={[
                        styles.entrada,
                        multiline && styles.entradaMultilinha,
                        inputStyle
                    ]}
                    placeholderTextColor="#8B98A5"
                    editable={editable}
                    multiline={multiline}
                    onFocus={evento => {
                        setFocado(true);
                        onFocus?.(evento);
                    }}
                    onBlur={evento => {
                        setFocado(false);
                        onBlur?.(evento);
                    }}
                    {...props}
                />

                {direita}
            </View>

            {!!erro && <Text style={styles.erro}>{erro}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        gap: 6
    },
    label: {
        color: '#D4B16A',
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 0.6,
        textTransform: 'uppercase'
    },
    caixa: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
        backgroundColor: '#102337',
        borderWidth: 1,
        borderColor: '#304052',
        borderRadius: 8,
        paddingHorizontal: 12
    },
    caixaFocada: {
        borderColor: '#D4B16A',
        backgroundColor: 'rgba(16,35,55,0.96)'
    },
    caixaErro: {
        borderColor: '#E47C7C'
    },
    caixaDesabilitada: {
        opacity: 0.55
    },
    caixaMultilinha: {
        alignItems: 'flex-start',
        paddingVertical: 10
    },
    icone: {
        marginRight: 9
    },
    entrada: {
        flex: 1,
        minWidth: 0,
        color: '#F5F0E6',
        fontSize: 15,
        paddingVertical: 12
    },
    entradaMultilinha: {
        minHeight: 92,
        textAlignVertical: 'top'
    },
    erro: {
        color: '#E47C7C',
        fontSize: 12
    }
});
