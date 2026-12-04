import React from 'react';
import {
    TouchableOpacity,
    Text,
    ActivityIndicator,
    StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const variantes = {
    primario: {
        botao: {
            backgroundColor: '#D4B16A',
            borderColor: '#D4B16A'
        },
        texto: { color: '#061827' },
        indicador: '#061827',
        icone: '#061827'
    },
    secundario: {
        botao: {
            backgroundColor: 'rgba(201,169,77,0.10)',
            borderColor: '#A8863E'
        },
        texto: { color: '#D4B16A' },
        indicador: '#D4B16A',
        icone: '#D4B16A'
    },
    fantasma: {
        botao: {
            backgroundColor: 'transparent',
            borderColor: 'transparent'
        },
        texto: { color: '#D4B16A' },
        indicador: '#D4B16A',
        icone: '#D4B16A'
    },
    perigo: {
        botao: {
            backgroundColor: '#78343C',
            borderColor: '#A24B54'
        },
        texto: { color: '#FFFFFF' },
        indicador: '#FFFFFF',
        icone: '#FFFFFF'
    }
};

export default function Botao({
    variante = 'primario',
    carregando = false,
    icone,
    children,
    style,
    textoStyle,
    disabled = false,
    ...props
}) {
    const config = variantes[variante] || variantes.primario;
    const bloqueado = disabled || carregando;

    return (
        <TouchableOpacity
            activeOpacity={0.82}
            accessibilityRole="button"
            disabled={bloqueado}
            style={({ pressed }) => [
                styles.base,
                config.botao,
                bloqueado && styles.desabilitado,
                pressed && !bloqueado && styles.pressionado,
                style
            ]}
            {...props}
        >
            {carregando ? (
                <ActivityIndicator color={config.indicador} />
            ) : (
                <>
                    {!!icone && (
                        <Ionicons
                            name={icone}
                            size={18}
                            color={config.icone}
                            style={styles.icone}
                        />
                    )}

                    <Text style={[styles.texto, config.texto, textoStyle]}>
                        {children}
                    </Text>
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: 46,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1
    },
    texto: {
        fontSize: 14,
        fontWeight: '600'
    },
    icone: {
        marginTop: 1
    },
    desabilitado: {
        opacity: 0.5
    },
    pressionado: {
        opacity: 0.85,
        transform: [{ scale: 0.99 }]
    }
});
