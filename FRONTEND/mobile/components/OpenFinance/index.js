import React, { useEffect, useRef, useState } from 'react';
import {
    View, Text, TouchableOpacity, ActivityIndicator, Modal
} from 'react-native';
import { PluggyConnect } from 'react-native-pluggy-connect';
import useCustomAlert from '../layout/useCustomAlert';
import {
    criarConnectToken,
    listarConexoesBancarias,
    salvarConexaoBancaria,
    obterResumoOpenFinance,
    revogarConexaoBancaria
} from '../../services/api';
import { INCLUIR_SANDBOX, PLUGGY_CONNECT_URL } from '../../services/pluggy';
import s from './stylesOpenFinance';

const PERIODOS = [
    { value: 7, label: '7 dias' },
    { value: 30, label: '30 dias' },
    { value: 90, label: '90 dias' }
];

const TIPOS_CONTA = {
    BANK: 'Conta bancária',
    CREDIT: 'Cartão de crédito'
};

const SUBTIPOS_CONTA = {
    CHECKING_ACCOUNT: 'Conta corrente',
    SAVINGS_ACCOUNT: 'Poupança',
    CREDIT_CARD: 'Cartão de crédito'
};

const STATUS_CONEXAO = {
    CREATING: 'Criando',
    UPDATED: 'Atualizada',
    UPDATING: 'Atualizando',
    OUTDATED: 'Desatualizada',
    LOGIN_ERROR: 'Erro de login',
    WAITING_USER_INPUT: 'Aguardando você',
    WAITING_USER_ACTION: 'Aguardando ação',
    USER_AUTHORIZATION_PENDING: 'Autorização pendente'
};

function moeda(valor) {
    const numero = Number(valor);

    return Number.isFinite(numero)
        ? numero.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })
        : '—';
}

function formatarData(valor) {
    if (!valor) return '—';

    const [ano, mes, dia] = String(valor).slice(0, 10).split('-');

    if (!ano || !mes || !dia) return String(valor);

    return `${dia}/${mes}/${ano}`;
}

function descreverTipo(conta) {
    const tipo = TIPOS_CONTA[conta?.tipo] || 'Conta';
    const subtipo = SUBTIPOS_CONTA[conta?.subtipo];

    return subtipo ? `${tipo} · ${subtipo}` : tipo;
}

function descreverStatus(status) {
    if (!status) return 'Status desconhecido';

    return STATUS_CONEXAO[status] || String(status);
}

export default function OpenFinance({ onResumo }) {
    const { confirmar, componente } = useCustomAlert();

    const [conexoes, setConexoes] = useState([]);
    const [resumo, setResumo] = useState(null);
    const [dias, setDias] = useState(30);
    const [versao, setVersao] = useState(0);
    const [carregando, setCarregando] = useState(true);
    const [conectando, setConectando] = useState(false);
    const [revogando, setRevogando] = useState(null);
    const [erro, setErro] = useState('');
    const [erroStatus, setErroStatus] = useState(null);
    const [avisoTexto, setAvisoTexto] = useState('');
    const [token, setToken] = useState(null);

    // Mantém o callback sempre atual sem recarregar os dados a cada render.
    const onResumoRef = useRef(onResumo);

    useEffect(() => {
        onResumoRef.current = onResumo;
    }, [onResumo]);

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            setCarregando(true);
            setErro('');
            setErroStatus(null);

            try {
                const lista = await listarConexoesBancarias();

                if (!ativo) return;

                setConexoes(lista);

                if (lista.length === 0) {
                    setResumo(null);
                    onResumoRef.current?.({ conexoes: [], resumo: null });
                    return;
                }

                const dados = await obterResumoOpenFinance(dias);

                if (!ativo) return;

                setResumo(dados);
                onResumoRef.current?.({ conexoes: lista, resumo: dados });
            } catch (error) {
                if (!ativo) return;

                setErro(
                    error.message ||
                    'Não foi possível carregar os dados bancários.'
                );
                setErroStatus(error.status ?? null);
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        carregar();

        return () => {
            ativo = false;
        };
    }, [dias, versao]);

    const recarregar = () => setVersao(v => v + 1);

    async function conectarBanco() {
        if (conectando) return;

        setConectando(true);
        setErro('');
        setErroStatus(null);
        setAvisoTexto('');

        try {
            const { accessToken } = await criarConnectToken();

            if (!accessToken) {
                throw new Error('O backend não retornou o token de conexão.');
            }

            setToken(accessToken);
        } catch (error) {
            setErro(
                error.message || 'Não foi possível abrir o widget do banco.'
            );
        } finally {
            setConectando(false);
        }
    }

    async function aoConectar({ item }) {
        setToken(null);

        try {
            if (!item?.id) {
                throw new Error(
                    'A Pluggy não retornou o identificador da conexão.'
                );
            }

            await salvarConexaoBancaria(item.id);
            setAvisoTexto('Banco conectado! Carregando seus saldos...');
            recarregar();
        } catch (error) {
            setErro(
                error.message ||
                'Não foi possível salvar a conexão bancária.'
            );
        }
    }

    function aoErroWidget(evento) {
        setToken(null);
        setErro(
            evento?.message || 'Não foi possível conectar o banco.'
        );
    }

    function revogar(itemId) {
        if (revogando) return;

        confirmar(
            'Revogar o acesso a esta conexão bancária? Os saldos deixarão de ser atualizados.',
            async () => {
                setRevogando(itemId);
                setErro('');
                setAvisoTexto('');

                try {
                    await revogarConexaoBancaria(itemId);
                    setAvisoTexto(
                        'Conexão revogada. O banco não será mais consultado.'
                    );
                    recarregar();
                } catch (error) {
                    setErro(
                        error.message ||
                        'Não foi possível revogar a conexão bancária.'
                    );
                } finally {
                    setRevogando(null);
                }
            },
            {
                titulo: 'Revogar conexão',
                textoConfirmar: 'Revogar',
                icone: 'unlink-outline'
            }
        );
    }

    const semConexoes = !carregando && conexoes.length === 0;
    const naoConfigurado = erroStatus === 503;

    return (
        <View style={s.secao}>
            <View style={s.cabecalho}>
                <Text style={s.eyebrow}>Open Finance</Text>
                <Text style={s.titulo}>Contas bancárias</Text>
                <Text style={s.descricao}>
                    Conecte seus bancos para acompanhar saldos e transações
                    reais. Você pode revogar o acesso quando quiser.
                </Text>
            </View>

            <View style={s.acoes}>
                <TouchableOpacity
                    style={s.botaoPrimario}
                    onPress={conectarBanco}
                    disabled={conectando || naoConfigurado}
                >
                    <Text style={s.textoBotao}>
                        {conectando ? 'Abrindo...' : 'Conectar banco'}
                    </Text>
                </TouchableOpacity>

                {conexoes.length > 0 && (
                    <TouchableOpacity
                        style={s.botaoSecundario}
                        onPress={recarregar}
                        disabled={carregando}
                    >
                        <Text style={s.textoBotao}>Atualizar</Text>
                    </TouchableOpacity>
                )}
            </View>

            {conexoes.length > 0 && (
                <View style={s.periodos}>
                    {PERIODOS.map(periodo => (
                        <TouchableOpacity
                            key={periodo.value}
                            style={[
                                s.periodo,
                                dias === periodo.value && s.periodoAtivo
                            ]}
                            onPress={() => setDias(periodo.value)}
                            disabled={carregando}
                        >
                            <Text style={s.textoPeriodo}>
                                {periodo.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {!!erro && <Text style={s.mensagemErro}>{erro}</Text>}
            {!!avisoTexto && (
                <Text style={s.mensagemSucesso}>{avisoTexto}</Text>
            )}

            {naoConfigurado && (
                <Text style={s.dica}>
                    Open Finance não configurado no backend. Defina
                    {' '}PLUGGY_CLIENT_ID e PLUGGY_CLIENT_SECRET no .env e
                    reinicie o servidor.
                </Text>
            )}

            {carregando && (
                <View style={s.carregando}>
                    <ActivityIndicator color="#D4B16A" />
                    <Text style={s.dica}>Carregando dados bancários...</Text>
                </View>
            )}

            {semConexoes && !naoConfigurado && (
                <View style={[s.card, s.cardVazio]}>
                    <Text style={s.vazioTexto}>
                        Nenhum banco conectado ainda.
                    </Text>
                    <Text style={s.vazioTexto}>
                        Use "Conectar banco" para autorizar a leitura de
                        saldos e transações via Open Finance.
                    </Text>
                    {INCLUIR_SANDBOX && (
                        <Text style={s.dica}>
                            Ambiente de testes: no sandbox use usuário
                            {' '}user-ok, senha password-ok e MFA 123456.
                        </Text>
                    )}
                </View>
            )}

            {!carregando && resumo && (
                <View style={s.card}>
                    <Text style={s.saldoLabel}>Saldo total</Text>
                    <Text style={s.saldoValor}>
                        {moeda(resumo.saldo_total)}
                    </Text>
                    <View style={s.linhaInfo}>
                        <Text style={s.infoLabel}>Período</Text>
                        <Text style={s.infoValor}>
                            {resumo.periodo_dias ?? dias} dias
                        </Text>
                    </View>
                    <View style={s.linhaInfo}>
                        <Text style={s.infoLabel}>Transações</Text>
                        <Text style={s.infoValor}>
                            {resumo.total_transacoes ?? 0}
                        </Text>
                    </View>
                </View>
            )}

            {conexoes.map(conexao => {
                const info = (resumo?.conexoes ?? []).find(
                    c => c.item_id === conexao.item_id
                );

                return (
                    <View key={conexao.item_id} style={s.conexao}>
                        <View style={s.conexaoTopo}>
                            <Text style={s.banco}>
                                {info?.banco || 'Banco conectado'}
                            </Text>
                            <Text style={s.status}>
                                {descreverStatus(
                                    info?.status || conexao.status
                                )}
                            </Text>
                        </View>

                        <TouchableOpacity
                            style={s.revogar}
                            onPress={() => revogar(conexao.item_id)}
                            disabled={revogando === conexao.item_id}
                        >
                            <Text style={s.textoRevogar}>
                                {revogando === conexao.item_id
                                    ? 'Revogando...'
                                    : 'Revogar acesso'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                );
            })}

            {!!(resumo?.contas?.length) && (
                <View style={s.card}>
                    <Text style={s.saldoLabel}>Contas</Text>

                    {resumo.contas.map(conta => (
                        <View key={conta.id} style={s.contaLinha}>
                            <Text style={s.contaNome}>
                                {conta.nome || 'Conta'}
                            </Text>
                            <Text style={s.contaTipo}>
                                {descreverTipo(conta)}
                            </Text>
                            <Text style={s.contaSaldo}>
                                {moeda(conta.saldo)}
                            </Text>
                        </View>
                    ))}
                </View>
            )}

            {!!(resumo?.transacoes_recentes?.length) && (
                <View style={s.card}>
                    <Text style={s.saldoLabel}>Transações recentes</Text>

                    {resumo.transacoes_recentes.map(transacao => {
                        const entrada = Number(transacao.valor) >= 0;

                        return (
                            <View key={transacao.id} style={s.transacao}>
                                <View style={{ flex: 1 }}>
                                    <Text style={s.transacaoDesc}>
                                        {transacao.descricao || 'Transação'}
                                    </Text>
                                    <Text style={s.transacaoData}>
                                        {formatarData(transacao.data)}
                                    </Text>
                                </View>

                                <Text style={[
                                    s.transacaoValor,
                                    {
                                        color: entrada
                                            ? '#79C99E'
                                            : '#E47C7C'
                                    }
                                ]}>
                                    {moeda(transacao.valor)}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            )}

            <Modal
                visible={!!token}
                animationType="slide"
                onRequestClose={() => setToken(null)}
            >
                <View style={s.modal}>
                    {!!token && (
                        <PluggyConnect
                            connectToken={token}
                            includeSandbox={INCLUIR_SANDBOX}
                            language="pt"
                            theme="dark"
                            url={PLUGGY_CONNECT_URL}
                            onSuccess={aoConectar}
                            onError={aoErroWidget}
                            onClose={() => setToken(null)}
                        />
                    )}
                </View>
            </Modal>

            {componente}
        </View>
    );
}
