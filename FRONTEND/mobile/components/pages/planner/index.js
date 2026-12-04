import React, { useState, useCallback } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    ScrollView, Modal, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Circle } from 'react-native-svg';
import MainLayout from '../../layout/MainLayout';
import useCustomAlert from '../../layout/useCustomAlert';
import OpenFinance from '../../OpenFinance';
import {
    listarValores,
    criarValor,
    excluirValor
} from '../../../services/api';
import s from './stylesPlanner';

const cats = {
    'Moradia': '#C9A94D',
    'Alimentação': '#E4C87A',
    'Transporte': '#A8863E',
    'Saúde': '#5B8C85',
    'Lazer': '#8C6A3F',
    'Educação': '#5B7DB1',
    'Outros': '#475569'
};

const hoje = () => {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const moeda = v => Number(v).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

const input = {
    backgroundColor: '#49443E',
    color: '#FFFFFF',
    padding: 12,
    borderRadius: 6,
    marginVertical: 6
};

const txt = {
    color: '#E8DFC8',
    paddingVertical: 5
};

export default function Planner({ navigation }) {
    const { aviso, confirmar, componente } = useCustomAlert();

    const [dados, setDados] = useState([]);
    const [mes, setMes] = useState(hoje().slice(0, 7));
    const [modal, setModal] = useState(false);
    const [tipo, setTipo] = useState('Saida');
    const [categoria, setCategoria] = useState('Moradia');
    const [valor, setValor] = useState('');
    const [data, setData] = useState(hoje());
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState('');
    const [dadosBanco, setDadosBanco] = useState({
        conexoes: [],
        resumo: null
    });
    const [fonte, setFonte] = useState('banco');

    const carregar = useCallback(async () => {
        try {
            setDados(await listarValores());
            setErro('');
        } catch (e) {
            setErro(e.message);
        }
    }, []);

    useFocusEffect(useCallback(() => {
        carregar();
        const timer = setInterval(carregar, 5000);
        return () => clearInterval(timer);
    }, [carregar]));

    const itens = dados.filter(x =>
        String(x.data_movimentacao).slice(0, 7) === mes
    );

    // Fonte dos dados: bancos conectados via Pluggy ou lançamentos manuais.
    const resumoBanco = dadosBanco.resumo;
    const temBanco = (dadosBanco.conexoes?.length ?? 0) > 0;
    const usarBanco =
        temBanco && Boolean(resumoBanco) && fonte === 'banco';

    const receitasManuais = itens
        .filter(x => x.tipo_valor === 'Entrada')
        .reduce((a, x) => a + Number(x.valor), 0);

    const despesasManuais = itens
        .filter(x => x.tipo_valor === 'Saida')
        .reduce((a, x) => a + Number(x.valor), 0);

    const gruposManuais = Object.keys(cats)
        .map(c => ({
            c,
            v: itens
                .filter(x =>
                    x.tipo_valor === 'Saida' &&
                    (cats[x.categoria] ? x.categoria : 'Outros') === c
                )
                .reduce((a, x) => a + Number(x.valor), 0)
        }))
        .filter(x => x.v > 0)
        .sort((a, b) => b.v - a.v);

    const grupos = usarBanco
        ? (resumoBanco.gastos_por_categoria ?? []).map(item => ({
            c: item.categoria || 'Outros',
            v: Number(item.total)
        }))
        : gruposManuais;

    const receitas = usarBanco
        ? Number(resumoBanco.entradas ?? 0)
        : receitasManuais;

    const despesas = usarBanco
        ? Number(resumoBanco.gastos ?? 0)
        : despesasManuais;

    const saldo = usarBanco
        ? Number(resumoBanco.saldo_periodo ?? 0)
        : receitas - despesas;

    const mudarMes = n => {
        const [a, m] = mes.split('-').map(Number);
        const d = new Date(a, m - 1 + n, 1);

        setMes(
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        );
    };

    const salvar = async () => {
        if (ocupado) return;

        const v = Number(valor.replace(',', '.'));

        if (
            !Number.isFinite(v) ||
            v <= 0 ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
            Number.isNaN(Date.parse(data)) ||
            new Date(data).toISOString().slice(0, 10) !== data
        ) {
            return aviso(
                'Informe um valor positivo e uma data válida (AAAA-MM-DD).'
            );
        }

        setOcupado(true);

        try {
            await criarValor({
                tipo_valor: tipo,
                valor: v,
                categoria: tipo === 'Saida' ? categoria : null,
                data
            });

            setMes(data.slice(0, 7));
            setModal(false);
            await carregar();
        } catch (e) {
            aviso(e.message, 'Erro', 'erro');
        } finally {
            setOcupado(false);
        }
    };

    const apagar = id => {
        if (ocupado) return;

        confirmar('Excluir esta movimentação?', async () => {
            setOcupado(true);

            try {
                await excluirValor(id);
                await carregar();
            } catch (e) {
                aviso(e.message, 'Erro', 'erro');
            } finally {
                setOcupado(false);
            }
        });
    };

    const botao = (label, fn) => (
        <TouchableOpacity
            style={s.botaoAcao}
            onPress={fn}
            disabled={ocupado}
        >
            <Text style={s.textoBotao}>{label}</Text>
        </TouchableOpacity>
    );

    let offset = 0;
    const circ = 2 * Math.PI * 65;

    return (
        <MainLayout
            navigation={navigation}
            paginaAtual="Planner"
            titulo="Οἰκονομία"
            subtitulo="Planejamento Financeiro"
        >
            <ScrollView
                contentContainerStyle={s.conteudo}
                refreshControl={
                    <RefreshControl
                        refreshing={false}
                        onRefresh={carregar}
                    />
                }
            >
                {usarBanco ? (
                    <View style={[s.linhaCards, { justifyContent: 'center' }]}>
                        <Text style={txt}>
                            Bancos conectados · últimos{' '}
                            {resumoBanco.periodo_dias ?? 30} dias
                        </Text>
                    </View>
                ) : (
                    <View style={s.linhaCards}>
                        {botao('‹', () => mudarMes(-1))}

                        <Text style={txt}>
                            {mes.split('-').reverse().join('/')}
                        </Text>

                        {botao('›', () => mudarMes(1))}
                    </View>
                )}

                {!!erro && <Text style={s.valorDespesa}>{erro}</Text>}

                <View style={s.resumo}>
                    <View style={s.cardSaldo}>
                        <Text style={s.labelSaldo}>
                            {usarBanco ? 'Saldo do período' : 'Saldo do mês'}
                        </Text>

                        <Text style={s.valorSaldo}>
                            {moeda(saldo)}
                        </Text>
                    </View>

                    <View style={s.linhaCards}>
                        <View style={s.cardResumo}>
                            <Text style={s.labelCard}>Receitas</Text>

                            <Text style={s.valorReceita}>
                                {moeda(receitas)}
                            </Text>
                        </View>

                        <View style={s.cardResumo}>
                            <Text style={s.labelCard}>Despesas</Text>

                            <Text style={s.valorDespesa}>
                                {moeda(despesas)}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={s.cabecalhoGrafico}>
                    <Text style={s.tituloSecao}>Gastos por categoria</Text>

                    {temBanco && resumoBanco && (
                        <View style={s.fonteSeletor}>
                            <TouchableOpacity
                                style={[
                                    s.fonteBotao,
                                    fonte === 'banco' && s.fonteBotaoAtivo
                                ]}
                                onPress={() => setFonte('banco')}
                            >
                                <Text style={[
                                    s.textoFonte,
                                    fonte === 'banco' && s.textoFonteAtivo
                                ]}>
                                    Banco
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    s.fonteBotao,
                                    fonte === 'manual' && s.fonteBotaoAtivo
                                ]}
                                onPress={() => setFonte('manual')}
                            >
                                <Text style={[
                                    s.textoFonte,
                                    fonte === 'manual' && s.textoFonteAtivo
                                ]}>
                                    Meus lançamentos
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View style={s.cardGrafico}>
                    <View style={{
                        alignSelf: 'center',
                        width: 180,
                        height: 180,
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <Svg
                            width={180}
                            height={180}
                            style={{ position: 'absolute' }}
                        >
                            <Circle
                                cx={90}
                                cy={90}
                                r={65}
                                stroke="#263B50"
                                strokeWidth={25}
                                fill="none"
                            />

                            {grupos.map(({ c, v }) => {
                                const len = despesas > 0
                                    ? v / despesas * circ
                                    : 0;
                                const o = offset;
                                offset += len;

                                return (
                                    <Circle
                                        key={c}
                                        cx={90}
                                        cy={90}
                                        r={65}
                                        stroke={cats[c] || '#475569'}
                                        strokeWidth={25}
                                        fill="none"
                                        strokeDasharray={[
                                            len,
                                            Math.max(0, circ - len)
                                        ]}
                                        strokeDashoffset={-o}
                                        rotation={-90}
                                        originX={90}
                                        originY={90}
                                    />
                                );
                            })}
                        </Svg>

                        <Text style={txt}>
                            {usarBanco ? 'Total do período' : 'Total do mês'}
                        </Text>

                        <Text style={s.valorDespesa}>
                            {moeda(despesas)}
                        </Text>
                    </View>

                    {grupos.map(({ c, v }) => (
                        <Text key={c} style={txt}>
                            <Text style={{ color: cats[c] || '#475569' }}>
                                ●{' '}
                            </Text>
                            {c}: {moeda(v)}
                            {' '}({Math.round(
                                despesas > 0 ? v / despesas * 100 : 0
                            )}%)
                        </Text>
                    ))}

                    {!grupos.length && (
                        <Text style={[txt, { textAlign: 'center' }]}>
                            {usarBanco
                                ? 'Nenhum gasto encontrado nos bancos conectados neste período.'
                                : 'Nenhuma despesa neste mês.'}
                        </Text>
                    )}
                </View>

                <Text style={s.tituloSecao}>Ações rápidas</Text>

                <View style={s.linhaCards}>
                    {['Entrada', 'Saida'].map(t => (
                        <React.Fragment key={t}>
                            {botao(
                                t === 'Entrada' ? '+ Receita' : '+ Despesa',
                                () => {
                                    setTipo(t);
                                    setValor('');
                                    setCategoria('Moradia');
                                    setData(hoje());
                                    setModal(true);
                                }
                            )}
                        </React.Fragment>
                    ))}
                </View>

                <OpenFinance onResumo={setDadosBanco} />

                <Text style={s.tituloSecao}>Movimentações manuais</Text>

                <View style={s.cardHistorico}>
                    {!itens.length && (
                        <Text style={txt}>
                            Nenhuma movimentação neste mês.
                        </Text>
                    )}

                    {itens.map(x => (
                        <View key={x.id} style={s.movimentacao}>
                            <View style={s.detalhesMovimentacao}>
                                <Text style={s.descricao}>
                                    {x.tipo_valor === 'Entrada'
                                        ? 'Receita'
                                        : x.categoria || 'Outros'}
                                </Text>

                                <Text style={s.data}>
                                    {String(x.data_movimentacao)
                                        .slice(0, 10)
                                        .split('-')
                                        .reverse()
                                        .join('/')}
                                </Text>
                            </View>

                            <Text style={
                                x.tipo_valor === 'Entrada'
                                    ? s.valorReceita
                                    : s.valorDespesa
                            }>
                                {moeda(x.valor)}
                            </Text>

                            <TouchableOpacity
                                onPress={() => apagar(x.id)}
                                disabled={ocupado}
                            >
                                <Text style={s.valorDespesa}>
                                    Excluir
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            </ScrollView>

            <Modal
                visible={modal}
                transparent
                animationType="fade"
                onRequestClose={() => !ocupado && setModal(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.75)',
                    justifyContent: 'center',
                    padding: 20
                }}>
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        style={{
                            flexGrow: 0,
                            maxHeight: '85%',
                            backgroundColor: '#102337',
                            padding: 18,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: '#A8863E'
                        }}
                    >
                        <Text style={s.tituloSecao}>
                            {tipo === 'Entrada'
                                ? 'Nova receita'
                                : 'Nova despesa'}
                        </Text>

                        <TextInput
                            style={input}
                            value={valor}
                            onChangeText={setValor}
                            keyboardType="decimal-pad"
                            placeholder="Valor"
                            placeholderTextColor="#AAA"
                            editable={!ocupado}
                        />

                        <TextInput
                            style={input}
                            value={data}
                            onChangeText={setData}
                            placeholder="AAAA-MM-DD"
                            placeholderTextColor="#AAA"
                            editable={!ocupado}
                            maxLength={10}
                        />

                        {tipo === 'Saida' && Object.keys(cats).map(c => (
                            <TouchableOpacity
                                key={c}
                                onPress={() => setCategoria(c)}
                                disabled={ocupado}
                            >
                                <Text style={[
                                    txt,
                                    {
                                        color: categoria === c
                                            ? '#D4B16A'
                                            : '#E8DFC8'
                                    }
                                ]}>
                                    {categoria === c ? '●' : '○'} {c}
                                </Text>
                            </TouchableOpacity>
                        ))}

                        <View style={{ gap: 10, marginVertical: 15 }}>
                            {botao(
                                ocupado ? 'Salvando...' : 'Salvar',
                                salvar
                            )}

                            {botao('Cancelar', () => setModal(false))}
                        </View>
                    </ScrollView>
                </View>
            </Modal>

            {componente}
        </MainLayout>
    );
}