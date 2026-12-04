import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from './stylesCustomAlert';

export default function CustomAlert({
    visivel,
    titulo = 'Atenção',
    mensagem,
    tipo = 'aviso',
    icone,
    textoConfirmar = 'Excluir',
    fechar,
    confirmar
}) {
    const tipos = {
        aviso: { icone: 'warning-outline', cor: '#D4B16A' },
        sucesso: { icone: 'checkmark-circle-outline', cor: '#79C99E' },
        erro: { icone: 'close-circle-outline', cor: '#E47C7C' },
        confirmacao: { icone: 'trash-outline', cor: '#D4B16A' }
    };

    const config = {
        ...(tipos[tipo] || tipos.aviso),
        ...(icone ? { icone } : {})
    };
    const confirmacao = tipo === 'confirmacao';

    return (
        <Modal
            visible={visivel}
            transparent
            animationType="fade"
            onRequestClose={fechar}
        >
            <View style={styles.fundo}>
                <View style={styles.card}>
                    <Ionicons
                        name={config.icone}
                        size={48}
                        color={config.cor}
                    />

                    <Text style={styles.titulo}>{titulo}</Text>
                    <Text style={styles.mensagem}>{mensagem}</Text>

                    <View style={styles.divisoria} />

                    <View style={styles.acoes}>
                        {confirmacao ? (
                            <>
                                <TouchableOpacity
                                    style={styles.botaoCancelar}
                                    onPress={fechar}
                                >
                                    <Text style={styles.textoCancelar}>
                                        Cancelar
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.botaoExcluir}
                                    onPress={() => {
                                        fechar();
                                        confirmar?.();
                                    }}
                                >
                                    <Text style={styles.textoExcluir}>
                                        {textoConfirmar}
                                    </Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <TouchableOpacity
                                style={styles.botao}
                                onPress={fechar}
                            >
                                <Text style={styles.textoBotao}>
                                    Entendido
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}