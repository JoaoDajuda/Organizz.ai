import React, { useState, useCallback } from 'react';
import {
    View, Text, TouchableOpacity,
    ScrollView, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import MainLayout from '../../layout/MainLayout';
import useCustomAlert from '../../layout/useCustomAlert';
import OpenFinance from '../../OpenFinance';
import Botao from '../../ui/Botao';
import Campo from '../../ui/Campo';
import DateField from '../../ui/DateField';
import ModalBase from '../../ui/ModalBase';
import EstadoVazio from '../../ui/EstadoVazio';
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
                'Informe um valor positivo e uma data válida.'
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
                <View style={s.navegacaoMes}>
                    {usarBanco ? (
                        <View style={s.avisoBanco}>
                            <Ionicons
                                name="link-outline"
                                size={16}
                                color="#D4B16A"
                            />

                            <Text style={s.avisoBancoTexto}>
                                Bancos conectados · últimos{' '}
                                {resumoBanco.periodo_dias ?? 30} dias
                            </Text>
                        </View>
                    ) : (
                        <>
                            <TouchableOpacity
                                style={s.setaMes}
                                onPress={() => mudarMes(-1)}
                                accessibilityLabel="Mês anterior"
                            >
                                <Ionicons
                                    name="chevron-back"
                                    size={20}
                                    color="#D4B16A"
                                />
                            </TouchableOpacity>

                            <View style={s.mesAtual}>
                                <Text style={s.mesLabel}>
                                    {mes.split('-').reverse().join('/')}
                                </Text>
                                <Text style={s.mesHint}>Resumo do mês</Text>
                            </View>

                            <TouchableOpacity
                                style={s.setaMes}
                                onPress={() => mudarMes(1)}
                                accessibilityLabel="Próximo mês"
                            >
                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color="#D4B16A"
                                />
                            </TouchableOpacity>
                        </>
                    )}
                </View>

                {!!erro && (
                    <View style={s.alertaErro}>
                        <Ionicons
                            name="alert-circle-outline"
                            size={18}
                            color="#E47C7C"
                        />

                        <Text style={s.alertaErroTexto}>{erro}</Text>
                    </View>
                )}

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
                        <EstadoVazio
                            compacto
                            icone={usarBanco
                                ? 'cloud-offline-outline'
                                : 'pie-chart-outline'}
                            titulo={usarBanco
                                ? 'Sem gastos no período'
                                : 'Sem despesas neste mês'}
                            descricao={usarBanco
                                ? 'Nenhum gasto encontrado nos bancos conectados neste período.'
                                : 'Adicione uma despesa para ver a distribuição por categoria.'}
                        />
                    )}
                </View>

                <Text style={s.tituloSecao}>Ações rápidas</Text>

                <View style={s.linhaCards}>
                    <Botao
                        variante="secundario"
                        icone="arrow-up-circle-outline"
                        style={s.botaoAcao}
                        onPress={() => {
                            setTipo('Entrada');
                            setValor('');
                            setCategoria('Moradia');
                            setData(hoje());
                            setModal(true);
                        }}
                    >
                        Receita
                    </Botao>

                    <Botao
                        variante="secundario"
                        icone="arrow-down-circle-outline"
                        style={s.botaoAcao}
                        onPress={() => {
                            setTipo('Saida');
                            setValor('');
                            setCategoria('Moradia');
                            setData(hoje());
                            setModal(true);
                        }}
                    >
                        Despesa
                    </Botao>
                </View>

                <OpenFinance onResumo={setDadosBanco} />

                <Text style={s.tituloSecao}>Movimentações manuais</Text>

                <View style={s.cardHistorico}>
                    {!itens.length && (
                        <EstadoVazio
                            compacto
                            icone="receipt-outline"
                            titulo="Nenhuma movimentação"
                            descricao="Os lançamentos manuais do mês aparecem aqui."
                        />
                    )}

                    {itens.map(x => {
                        const entrada = x.tipo_valor === 'Entrada';

                        return (
                            <View key={x.id} style={s.movimentacao}>
                                <View style={[
                                    s.iconeMovimentacao,
                                    {
                                        backgroundColor: entrada
                                            ? 'rgba(121,201,158,0.12)'
                                            : 'rgba(228,124,124,0.12)'
                                    }
                                ]}>
                                    <Ionicons
                                        name={entrada
                                            ? 'arrow-up'
                                            : 'arrow-down'}
                                        size={16}
                                        color={entrada
                                            ? '#79C99E'
                                            : '#E47C7C'}
                                    />
                                </View>

                                <View style={s.detalhesMovimentacao}>
                                    <Text style={s.descricao}>
                                        {entrada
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
                                    entrada
                                        ? s.valorReceita
                                        : s.valorDespesa
                                }>
                                    {moeda(x.valor)}
                                </Text>

                                <TouchableOpacity
                                    onPress={() => apagar(x.id)}
                                    disabled={ocupado}
                                    style={s.botaoExcluirLinha}
                                    accessibilityLabel="Excluir movimentação"
                                >
                                    <Ionicons
                                        name="trash-outline"
                                        size={17}
                                        color="#E47C7C"
                                    />
                                </TouchableOpacity>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>

            <ModalBase
                visivel={modal}
                fechar={() => setModal(false)}
                bloquearFechamento={ocupado}
                titulo={tipo === 'Entrada' ? 'Nova receita' : 'Nova despesa'}
                subtitulo={tipo === 'Entrada'
                    ? 'Registre um valor que entrou'
                    : 'Classifique e registre um gasto'}
                acoes={(
                    <View style={s.modalAcoes}>
                        <Botao
                            variante="secundario"
                            onPress={() => setModal(false)}
                            disabled={ocupado}
                            style={s.acaoModal}
                        >
                            Cancelar
                        </Botao>

                        <Botao
                            variante="primario"
                            icone="checkmark-outline"
                            onPress={salvar}
                            carregando={ocupado}
                            style={s.acaoModal}
                        >
                            Salvar
                        </Botao>
                    </View>
                )}
            >
                <View style={s.tipoSeletor}>
                    {['Entrada', 'Saida'].map(t => (
                        <TouchableOpacity
                            key={t}
                            onPress={() => setTipo(t)}
                            disabled={ocupado}
                            style={[
                                s.tipoBotao,
                                tipo === t && s.tipoBotaoAtivo
                            ]}
                        >
                            <Text style={[
                                s.tipoTexto,
                                tipo === t && s.tipoTextoAtivo
                            ]}>
                                {t === 'Entrada' ? 'Receita' : 'Despesa'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Campo
                    label="Valor (R$)"
                    icone="cash-outline"
                    value={valor}
                    onChangeText={setValor}
                    keyboardType="decimal-pad"
                    placeholder="0,00"
                    editable={!ocupado}
                />

                <DateField
                    label="Data"
                    valor={data}
                    onChange={setData}
                    disabled={ocupado}
                />

                {tipo === 'Saida' && (
                    <View style={s.grupoCategoria}>
                        <Text style={s.labelCampo}>Categoria</Text>

                        <View style={s.chips}>
                            {Object.keys(cats).map(c => (
                                <TouchableOpacity
                                    key={c}
                                    onPress={() => setCategoria(c)}
                                    disabled={ocupado}
                                    style={[
                                        s.chip,
                                        categoria === c && s.chipAtivo
                                    ]}
                                >
                                    <View style={[
                                        s.chipPonto,
                                        { backgroundColor: cats[c] }
                                    ]} />

                                    <Text style={[
                                        s.chipTexto,
                                        categoria === c && s.chipTextoAtivo
                                    ]}>
                                        {c}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}
            </ModalBase>

            {componente}
        </MainLayout>
    );
}