import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { salvarOnboarding } from '../../../services/api';
import styles from './stylesOnboarding';

const PERFIL_VAZIO = {
    objetivo_financeiro: '',
    faixa_renda_mensal: '',
    faixa_despesas_mensais: '',
    possui_dividas: null,
    reserva_emergencia: '',
    perfil_risco: ''
};

const FAIXAS = [
    ['ate_2000', 'Até R$ 2.000'],
    ['2001_5000', 'R$ 2.001 a R$ 5.000'],
    ['5001_10000', 'R$ 5.001 a R$ 10.000'],
    ['acima_10000', 'Acima de R$ 10.000'],
    ['prefiro_nao_informar', 'Prefiro não informar']
];

const RESERVAS = [
    ['nenhuma', 'Ainda não tenho reserva'],
    ['menos_1_mes', 'Menos de 1 mês de despesas'],
    ['1_3_meses', 'De 1 a 3 meses de despesas'],
    ['mais_3_meses', 'Mais de 3 meses de despesas'],
    ['prefiro_nao_informar', 'Prefiro não informar']
];

const RISCOS = [
    ['conservador', 'Prefiro estabilidade'],
    ['moderado', 'Equilíbrio entre segurança e crescimento'],
    ['arrojado', 'Aceito oscilações por maior potencial'],
    ['nao_sei', 'Ainda não sei']
];

export default function Onboarding({ perfil, aoConcluir, aoCancelar }) {
    const [etapa, setEtapa] = useState(0);
    const [form, setForm] = useState({ ...PERFIL_VAZIO, ...perfil });
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState('');

    function atualizar(campo, valor) {
        setForm(atual => ({ ...atual, [campo]: valor }));
        setErro('');
    }

    async function continuar() {
        if (salvando) return;
        setErro('');

        if (etapa === 0) {
            if (form.objetivo_financeiro.trim().length < 3 || !form.faixa_renda_mensal) {
                setErro('Preencha sua meta financeira e sua faixa de renda.');
                return;
            }
            setEtapa(1);
            return;
        }

        if (!form.faixa_despesas_mensais ||
            typeof form.possui_dividas !== 'boolean' ||
            !form.reserva_emergencia ||
            !form.perfil_risco) {
            setErro('Responda todas as perguntas.');
            return;
        }

        setSalvando(true);
        try {
            const resultado = await salvarOnboarding({
                ...form,
                objetivo_financeiro: form.objetivo_financeiro.trim()
            });
            aoConcluir(resultado.profile);
        } catch (error) {
            setErro(error.message);
        } finally {
            setSalvando(false);
        }
    }

    function opcoes(titulo, campo, itens) {
        return (
            <View style={styles.grupo}>
                <Text style={styles.pergunta}>{titulo}</Text>
                {itens.map(([valor, texto]) => (
                    <Pressable
                        key={String(valor)}
                        disabled={salvando}
                        onPress={() => atualizar(campo, valor)}
                        style={[
                            styles.opcao,
                            form[campo] === valor && styles.opcaoAtiva
                        ]}
                    >
                        <View style={[
                            styles.radio,
                            form[campo] === valor && styles.radioAtivo
                        ]}/>
                        <Text style={styles.textoOpcao}>{texto}</Text>
                    </Pressable>
                ))}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Seu perfil financeiro</Text>
            <Text style={styles.subtitulo}>
                Conhecendo você, posso oferecer orientações mais personalizadas.
            </Text>

            <Text style={styles.etapa}>Etapa {etapa + 1} de 2</Text>
            <View style={styles.progresso}>
                <View style={[
                    styles.progressoAtivo,
                    { width: etapa === 0 ? '50%' : '100%' }
                ]}/>
            </View>

            <ScrollView
                key={etapa}
                style={styles.scroll}
                contentContainerStyle={styles.conteudo}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {etapa === 0 ? (
                    <>
                        <Text style={styles.pergunta}>
                            Qual é sua principal meta financeira?
                        </Text>
                        <TextInput
                            style={styles.input}
                            value={form.objetivo_financeiro}
                            onChangeText={valor => atualizar('objetivo_financeiro', valor)}
                            placeholder="Ex.: montar uma reserva financeira"
                            placeholderTextColor="#87939E"
                            multiline
                            maxLength={300}
                        />
                        {opcoes(
                            'Qual é sua renda mensal aproximada?',
                            'faixa_renda_mensal',
                            FAIXAS
                        )}
                    </>
                ) : (
                    <>
                        {opcoes(
                            'Quanto você gasta por mês, aproximadamente?',
                            'faixa_despesas_mensais',
                            FAIXAS
                        )}
                        {opcoes(
                            'Você tem dívidas atualmente?',
                            'possui_dividas',
                            [[true, 'Sim'], [false, 'Não']]
                        )}
                        {opcoes(
                            'Como está sua reserva de emergência?',
                            'reserva_emergencia',
                            RESERVAS
                        )}
                        {opcoes(
                            'Como você se sente sobre riscos em investimentos?',
                            'perfil_risco',
                            RISCOS
                        )}
                    </>
                )}
            </ScrollView>

            {!!erro && <Text style={styles.erro}>{erro}</Text>}

            <View style={styles.acoes}>
                {(etapa === 1 || aoCancelar) && (
                    <Pressable
                        disabled={salvando}
                        style={styles.botaoSecundario}
                        onPress={() => etapa === 1 ? setEtapa(0) : aoCancelar()}
                    >
                        <Text style={styles.textoSecundario}>Voltar</Text>
                    </Pressable>
                )}
                <Pressable
                    disabled={salvando}
                    style={styles.botao}
                    onPress={continuar}
                >
                    {salvando ? (
                        <ActivityIndicator color="#061827"/>
                    ) : (
                        <Text style={styles.textoBotao}>
                            {etapa === 0 ? 'Continuar' : 'Salvar e conversar'}
                        </Text>
                    )}
                </Pressable>
            </View>

            <Text style={styles.privacidade}>
                Você poderá editar suas respostas depois. Não informe senhas ou dados bancários.
            </Text>
        </View>
    );
}