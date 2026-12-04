import React, { useEffect, useState } from 'react';
import {
    View, Text, TouchableOpacity, Modal, StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Campo from './Campo';
import Botao from './Botao';

if (!LocaleConfig.locales['pt-br']) {
    LocaleConfig.locales['pt-br'] = {
        monthNames: [
            'Janeiro', 'Fevereiro', 'Março', 'Abril',
            'Maio', 'Junho', 'Julho', 'Agosto',
            'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ],
        monthNamesShort: [
            'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
            'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
        ],
        dayNames: [
            'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
            'Quinta-feira', 'Sexta-feira', 'Sábado'
        ],
        dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
        today: 'Hoje'
    };
}

const hojeISO = () => {
    const d = new Date();

    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0')
    ].join('-');
};

const paraTexto = valor => {
    const [ano, mes, dia] = String(valor || '').slice(0, 10).split('-');

    if (!ano || !mes || !dia) return '';

    return `${dia}/${mes}/${ano}`;
};

const mascarar = texto => {
    const numeros = String(texto).replace(/\D/g, '').slice(0, 8);

    if (numeros.length <= 2) return numeros;
    if (numeros.length <= 4) {
        return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }

    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
};

const paraISO = texto => {
    const numeros = String(texto).replace(/\D/g, '');

    if (numeros.length !== 8) return '';

    const dia = Number(numeros.slice(0, 2));
    const mes = Number(numeros.slice(2, 4));
    const ano = Number(numeros.slice(4, 8));
    const data = new Date(ano, mes - 1, dia);

    const valida =
        data.getFullYear() === ano &&
        data.getMonth() === mes - 1 &&
        data.getDate() === dia;

    if (!valida) return '';

    return [
        String(ano).padStart(4, '0'),
        String(mes).padStart(2, '0'),
        String(dia).padStart(2, '0')
    ].join('-');
};

export default function DateField({
    label,
    valor,
    onChange,
    erro,
    disabled = false,
    style
}) {
    const [texto, setTexto] = useState(() => paraTexto(valor));
    const [aberto, setAberto] = useState(false);

    // Mantém o texto sincronizado quando a data é alterada por fora.
    useEffect(() => {
        if (paraISO(texto) !== (valor || '')) {
            setTexto(paraTexto(valor));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [valor]);

    const alterarTexto = entrada => {
        const mascarado = mascarar(entrada);
        setTexto(mascarado);
        onChange?.(paraISO(mascarado));
    };

    const selecionar = dia => {
        onChange?.(dia);
        setTexto(paraTexto(dia));
        setAberto(false);
    };

    const usarHoje = () => {
        const dia = hojeISO();
        onChange?.(dia);
        setTexto(paraTexto(dia));
        setAberto(false);
    };

    const limpar = () => {
        onChange?.('');
        setTexto('');
        setAberto(false);
    };

    return (
        <>
            <Campo
                label={label}
                icone="calendar-outline"
                erro={erro}
                style={style}
                value={texto}
                onChangeText={alterarTexto}
                placeholder="DD/MM/AAAA"
                keyboardType="number-pad"
                maxLength={10}
                editable={!disabled}
                direita={(
                    <TouchableOpacity
                        onPress={() => setAberto(true)}
                        disabled={disabled}
                        style={styles.atalho}
                        accessibilityLabel="Abrir calendário"
                    >
                        <Ionicons
                            name="calendar"
                            size={19}
                            color={disabled ? '#526174' : '#D4B16A'}
                        />
                    </TouchableOpacity>
                )}
            />

            <Modal
                visible={aberto}
                transparent
                animationType="fade"
                onRequestClose={() => setAberto(false)}
            >
                <View style={styles.fundo}>
                    <View style={styles.card}>
                        <View style={styles.cabecalho}>
                            <View>
                                <Text style={styles.titulo}>Selecionar data</Text>
                                <Text style={styles.subtitulo}>
                                    Escolha um dia no calendário
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={() => setAberto(false)}
                                style={styles.fechar}
                                accessibilityLabel="Fechar calendário"
                            >
                                <Ionicons
                                    name="close"
                                    size={22}
                                    color="#D4B16A"
                                />
                            </TouchableOpacity>
                        </View>

                        <Calendar
                            current={valor || hojeISO()}
                            onDayPress={dia => selecionar(dia.dateString)}
                            markedDates={{
                                [valor || hojeISO()]: {
                                    selected: true,
                                    selectedColor: '#D4B16A'
                                }
                            }}
                            enableSwipeMonths
                            theme={{
                                calendarBackground: '#102337',
                                monthTextColor: '#D4B16A',
                                dayTextColor: '#F5F0E6',
                                textDisabledColor: '#526174',
                                todayTextColor: '#E7BE72',
                                arrowColor: '#D4B16A',
                                textSectionTitleColor: '#D4B16A',
                                selectedDayBackgroundColor: '#D4B16A',
                                selectedDayTextColor: '#061827',
                                textMonthFontWeight: '600'
                            }}
                        />

                        <View style={styles.acoes}>
                            <Botao
                                variante="fantasma"
                                onPress={limpar}
                                style={styles.acao}
                            >
                                Limpar
                            </Botao>

                            <Botao
                                variante="secundario"
                                onPress={usarHoje}
                                style={styles.acao}
                            >
                                Hoje
                            </Botao>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    atalho: {
        paddingLeft: 10,
        paddingVertical: 10
    },
    fundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.78)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    card: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: '#0B1B2B',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#A8863E',
        padding: 16,
        gap: 12
    },
    cabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 17,
        fontWeight: '600'
    },
    subtitulo: {
        color: '#A6B2BF',
        fontSize: 12,
        marginTop: 2
    },
    fechar: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(212,177,106,0.10)'
    },
    acoes: {
        flexDirection: 'row',
        gap: 10
    },
    acao: {
        flex: 1
    }
});
