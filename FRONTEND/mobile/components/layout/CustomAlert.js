import React from 'react';
import { Modal, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Botao from '../ui/Botao';
import styles from './stylesCustomAlert';

export default function CustomAlert({
    visivel,
    titulo = 'Atenção',
    mensagem,
    tipo = 'aviso',
    icone,
    textoConfirmar = 'Excluir',
    textoCancelar = 'Cancelar',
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
            statusBarTranslucent
        >
            <View style={styles.fundo}>
                <View style={styles.card}>
                    <View style={[
                        styles.iconeCirculo,
                        { borderColor: config.cor, backgroundColor: `${config.cor}1A` }
                    ]}>
                        <Ionicons
                            name={config.icone}
                            size={40}
                            color={config.cor}
                        />
                    </View>

                    <Text style={styles.titulo}>{titulo}</Text>
                    <Text style={styles.mensagem}>{mensagem}</Text>

                    <View style={styles.divisoria} />

                    <View style={styles.acoes}>
                        {confirmacao ? (
                            <>
                                <Botao
                                    variante="secundario"
                                    onPress={fechar}
                                    style={styles.acao}
                                >
                                    {textoCancelar}
                                </Botao>

                                <Botao
                                    variante="perigo"
                                    onPress={() => {
                                        fechar();
                                        confirmar?.();
                                    }}
                                    style={styles.acao}
                                >
                                    {textoConfirmar}
                                </Botao>
                            </>
                        ) : (
                            <Botao
                                variante="primario"
                                onPress={fechar}
                                style={styles.acao}
                            >
                                Entendido
                            </Botao>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}
