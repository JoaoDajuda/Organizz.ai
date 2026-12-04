import React, { useState, useCallback } from 'react';
import {
    View, Text, TouchableOpacity,
    ScrollView, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import MainLayout from '../../layout/MainLayout';
import useCustomAlert from '../../layout/useCustomAlert';
import Botao from '../../ui/Botao';
import Campo from '../../ui/Campo';
import DateField from '../../ui/DateField';
import ModalBase from '../../ui/ModalBase';
import EstadoVazio from '../../ui/EstadoVazio';
import {
    listarAgendas,
    criarAgenda,
    atualizarStatusAgenda,
    excluirAgenda,
    listarCompromissos,
    criarCompromisso,
    atualizarCompromisso,
    excluirCompromisso
} from '../../../services/api';
import { eventosCompromissosComoAgendas } from '../../../utils/compromisso';
import s from './stylesAgenda';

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
        'Domingo', 'Segunda', 'Terça', 'Quarta',
        'Quinta', 'Sexta', 'Sábado'
    ],
    dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    today: 'Hoje'
};

LocaleConfig.defaultLocale = 'pt-br';

const chave = d =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const diaSeguinte = d => {
    const n = new Date(d + 'T00:00:00');
    n.setDate(n.getDate() + 1);
    return chave(n);
};

const hora = h => /^([01]\d|2[0-3]):[0-5]\d$/.test(h);

const formatarHora = valor => {
    const numeros = valor.replace(/\D/g, '').slice(0, 4);
    return numeros.length <= 2
        ? numeros
        : `${numeros.slice(0, 2)}:${numeros.slice(2)}`;
};

const dur = m =>
    `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, '0')}min`;

const idRotina = x => x.id_compromisso ?? x.id;

export default function Agenda({ navigation }) {
    const { aviso, confirmar, componente } = useCustomAlert();

    const [data, setData] = useState(chave(new Date()));
    const [mes, setMes] = useState(chave(new Date()).slice(0, 7));
    const [eventos, setEventos] = useState([]);
    const [rotinas, setRotinas] = useState([]);
    const [erro, setErro] = useState('');
    const [modal, setModal] = useState(false);
    const [rec, setRec] = useState(false);
    const [edit, setEdit] = useState(null);
    const [titulo, setTitulo] = useState('');
    const [inicio, setInicio] = useState('08:00');
    const [fim, setFim] = useState('09:00');
    const [inteiro, setInteiro] = useState(false);
    const [tipo, setTipo] = useState('5x2');
    const [dias, setDias] = useState([1, 2, 3, 4, 5]);
    const [ativo, setAtivo] = useState(true);
    const [base, setBase] = useState(data);
    const [ocupado, setOcupado] = useState(false);

    const carregar = useCallback(async () => {
        try {
            const [a, b] = await Promise.all([
                listarAgendas(),
                listarCompromissos()
            ]);

            setEventos(a);
            setRotinas(b.map(x => ({ ...x, id: idRotina(x) })));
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

    const abrir = (r = false, x = null) => {
        setRec(r);
        setEdit(x);
        setTitulo(x?.titulo || '');
        setInicio(x?.hora_inicio || '08:00');
        setFim(x?.hora_fim || '09:00');
        setInteiro(false);
        setTipo(x?.tipo || '5x2');
        setDias(
            x?.dias_semana
                ? x.dias_semana.split(',').map(Number)
                : [1, 2, 3, 4, 5]
        );
        setAtivo(x?.ativo ?? true);
        setBase(x?.data_inicio || data);
        setModal(true);
    };

    const salvar = async () => {
        if (ocupado) return;

        const precisaHorario = !inteiro || rec;
        const precisaFim = !(rec && tipo === '24x48');

        if (
            !titulo.trim() ||
            (precisaHorario &&
                (!hora(inicio) || (precisaFim && !hora(fim))))
        ) {
            return aviso('Preencha título e horários válidos.');
        }

        if (
            rec && (
                !/^\d{4}-\d{2}-\d{2}$/.test(base) ||
                Number.isNaN(Date.parse(base)) ||
                new Date(base).toISOString().slice(0, 10) !== base ||
                (tipo === 'personalizado' && !dias.length)
            )
        ) {
            return aviso('Informe data inicial e dias válidos.');
        }

        if (!inteiro && !rec && fim <= inicio) {
            return aviso('O fim deve ser posterior ao início.');
        }

        if (rec && tipo !== '24x48' && inicio === fim) {
            return aviso('Os horários devem ser diferentes.');
        }

        setOcupado(true);

        try {
            if (rec) {
                const p = {
                    titulo: titulo.trim(),
                    tipo,
                    dias_semana: tipo === 'personalizado'
                        ? dias.slice().sort().join(',')
                        : null,
                    data_inicio: base,
                    hora_inicio: inicio,
                    hora_fim: tipo === '24x48' ? inicio : fim,
                    ativo
                };

                if (edit) {
                    await atualizarCompromisso(idRotina(edit), p);
                } else {
                    await criarCompromisso(p);
                }
            } else {
                await criarAgenda({
                    titulo: titulo.trim(),
                    data: inteiro ? data : data + 'T' + inicio + ':00',
                    data_fim: inteiro
                        ? diaSeguinte(data)
                        : data + 'T' + fim + ':00',
                    dia_inteiro: inteiro
                });
            }

            setModal(false);
            await carregar();
        } catch (e) {
            aviso(e.message, 'Erro', 'erro');
        } finally {
            setOcupado(false);
        }
    };

    const acao = async fn => {
        if (ocupado) return;
        setOcupado(true);

        try {
            await fn();
            await carregar();
        } catch (e) {
            aviso(e.message, 'Erro', 'erro');
        } finally {
            setOcupado(false);
        }
    };

    const excluir = fn => {
        if (ocupado) return;
        confirmar('Excluir este registro?', () => acao(fn));
    };

    const primeiro = new Date(mes + '-01T00:00:00');
    const ultimo = new Date(
        primeiro.getFullYear(),
        primeiro.getMonth() + 1,
        1
    );

    const anterior = new Date(primeiro);
    anterior.setDate(anterior.getDate() - 1);

    const virt = eventosCompromissosComoAgendas(
        rotinas, anterior, ultimo
    );

    const todos = [...eventos, ...virt];

    const intervalo = (e, d) => {
        const a = new Date(d + 'T00:00:00');
        const b = new Date(diaSeguinte(d) + 'T00:00:00');

        const ini = new Date(
            e.data.length === 10
                ? e.data + 'T00:00:00'
                : e.data
        );

        const end = e.data_fim
            ? new Date(
                e.data_fim.length === 10
                    ? e.data_fim + 'T00:00:00'
                    : e.data_fim
            )
            : new Date(+ini + (e.dia_inteiro ? 1440 : 60) * 60000);

        const i = Math.max(+a, +ini);
        const f = Math.min(+b, +end);

        return f > i
            ? [
                Math.round((i - a) / 60000),
                Math.round((f - a) / 60000)
            ]
            : null;
    };

    const marc = {};

    for (
        let d = new Date(primeiro);
        d < ultimo;
        d.setDate(d.getDate() + 1)
    ) {
        const k = chave(d);

        if (todos.some(e => intervalo(e, k))) {
            marc[k] = {
                marked: true,
                dotColor: '#D4B16A'
            };
        }
    }

    marc[data] = {
        ...marc[data],
        selected: true,
        selectedColor: '#A8863E'
    };

    const lista = todos
        .map(e => ({ e, i: intervalo(e, data) }))
        .filter(x => x.i)
        .sort((a, b) => a.i[0] - b.i[0]);

    let total = 0;
    let ate = 0;

    for (const { i: [a, b] } of lista) {
        total += Math.max(0, b - Math.max(a, ate));
        ate = Math.max(ate, b);
    }

    const pct = Math.min(100, total / 1440 * 100);

    const botao = (label, fn, icone) => (
        <Botao
            variante="secundario"
            icone={icone}
            onPress={fn}
            disabled={ocupado}
            style={s.botaoCompacto}
        >
            {label}
        </Botao>
    );

    return (
        <MainLayout
            navigation={navigation}
            paginaAtual="Agenda"
            titulo="Ἡμέρα"
            subtitulo="A ordem do dia"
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

                <View style={s.painel}>
                    <Text style={s.tituloSecao}>Calendário</Text>

                    <Calendar
                        current={data}
                        onMonthChange={d =>
                            setMes(d.dateString.slice(0, 7))
                        }
                        onDayPress={d => {
                            setData(d.dateString);
                            setMes(d.dateString.slice(0, 7));
                        }}
                        markedDates={marc}
                        enableSwipeMonths
                        theme={{
                            calendarBackground: '#102337',
                            monthTextColor: '#D4B16A',
                            dayTextColor: '#F5F0E6',
                            textDisabledColor: '#526174',
                            todayTextColor: '#E7BE72',
                            arrowColor: '#D4B16A',
                            textSectionTitleColor: '#D4B16A'
                        }}
                    />
                </View>

                <View style={s.painel}>
                    <View style={s.linha}>
                        <Text style={s.tituloSecao}>
                            {data.split('-').reverse().join('/')}
                        </Text>
                        {botao('Evento', () => abrir(), 'add-outline')}
                    </View>

                    {!lista.length && (
                        <EstadoVazio
                            compacto
                            icone="calendar-clear-outline"
                            titulo="Nenhum evento neste dia"
                            descricao="Toque em Evento para adicionar um compromisso."
                        />
                    )}

                    {lista.map(({ e, i }) => (
                        <View key={e.id_agenda} style={s.cardEvento}>
                            <Text style={s.horario}>
                                {e.dia_inteiro
                                    ? 'Dia inteiro'
                                    : `${dur(i[0])} – ${dur(i[1])}`}
                            </Text>

                            <Text style={s.nomeEvento}>{e.titulo}</Text>

                            <Text style={s.descricao}>
                                {e.virtual
                                    ? 'Recorrente'
                                    : e.status === 'concluida'
                                        ? 'Concluído'
                                        : 'Pendente'}
                            </Text>

                            {!e.virtual && (
                                <View style={s.linha}>
                                    {botao(
                                        e.status === 'concluida'
                                            ? 'Reabrir'
                                            : 'Concluir',
                                        () => acao(() =>
                                            atualizarStatusAgenda(
                                                e.id_agenda,
                                                e.status === 'concluida'
                                                    ? 'pendente'
                                                    : 'concluida'
                                            )
                                        ),
                                        e.status === 'concluida'
                                            ? 'refresh-outline'
                                            : 'checkmark-outline'
                                    )}

                                    <Botao
                                        variante="fantasma"
                                        icone="trash-outline"
                                        onPress={() => excluir(() =>
                                            excluirAgenda(e.id_agenda)
                                        )}
                                        disabled={ocupado}
                                        style={s.botaoCompacto}
                                        textoStyle={s.textoPerigo}
                                    >
                                        Excluir
                                    </Botao>
                                </View>
                            )}
                        </View>
                    ))}
                </View>

                <View style={s.painel}>
                    <View style={s.linha}>
                        <Text style={s.tituloSecao}>
                            Compromissos recorrentes
                        </Text>
                        {botao('Novo', () => abrir(true), 'add-outline')}
                    </View>

                    {!rotinas.length && (
                        <EstadoVazio
                            compacto
                            icone="repeat-outline"
                            titulo="Nenhum compromisso recorrente"
                            descricao="Crie rotinas como trabalho, estudo ou treino."
                        />
                    )}

                    {rotinas.map(x => (
                        <View key={idRotina(x)} style={s.cardEvento}>
                            <Text style={s.nomeEvento}>{x.titulo}</Text>

                            <Text style={s.descricao}>
                                {x.tipo} · {x.hora_inicio} – {x.hora_fim}
                                {' · '}{x.ativo ? 'Ativo' : 'Inativo'}
                            </Text>

                            <View style={s.linha}>
                                {botao(
                                    'Editar',
                                    () => abrir(true, x),
                                    'create-outline'
                                )}

                                <Botao
                                    variante="fantasma"
                                    icone="trash-outline"
                                    onPress={() => excluir(() =>
                                        excluirCompromisso(idRotina(x))
                                    )}
                                    disabled={ocupado}
                                    style={s.botaoCompacto}
                                    textoStyle={s.textoPerigo}
                                >
                                    Excluir
                                </Botao>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={s.painel}>
                    <Text style={s.tituloSecao}>Distribuição do dia</Text>
                    <Text style={s.percentual}>{Math.round(pct)}%</Text>

                    <View style={s.barraFundo}>
                        <View style={[
                            s.barraPreenchida,
                            { width: `${pct}%` }
                        ]} />
                    </View>

                    <Text style={s.valorResumo}>
                        Comprometido: {dur(total)}
                    </Text>

                    <Text style={s.valorResumo}>
                        Livre: {dur(Math.max(0, 1440 - total))}
                    </Text>
                </View>
            </ScrollView>

            <ModalBase
                visivel={modal}
                fechar={() => setModal(false)}
                bloquearFechamento={ocupado}
                titulo={rec
                    ? (edit ? 'Editar compromisso' : 'Novo compromisso')
                    : 'Novo evento'}
                subtitulo={rec
                    ? 'Defina a rotina e a recorrência'
                    : `Para ${data.split('-').reverse().join('/')}`}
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
                <Campo
                    label="Título"
                    icone="create-outline"
                    value={titulo}
                    onChangeText={setTitulo}
                    placeholder="Ex.: Reunião com a equipe"
                    maxLength={rec ? 120 : 200}
                    editable={!ocupado}
                />

                {rec ? (
                    <>
                        <DateField
                            label="Data inicial"
                            valor={base}
                            onChange={setBase}
                            disabled={ocupado}
                        />

                        <View style={s.grupoCampo}>
                            <Text style={s.labelCampo}>Recorrência</Text>

                            <View style={s.chips}>
                                {[
                                    '5x2', '6x1', 'alternado',
                                    '24x48', 'personalizado'
                                ].map(t => (
                                    <TouchableOpacity
                                        key={t}
                                        onPress={() => setTipo(t)}
                                        disabled={ocupado}
                                        style={[
                                            s.chip,
                                            tipo === t && s.chipAtivo
                                        ]}
                                    >
                                        <Text style={[
                                            s.chipTexto,
                                            tipo === t && s.chipTextoAtivo
                                        ]}>
                                            {t}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {tipo === 'personalizado' && (
                            <View style={s.grupoCampo}>
                                <Text style={s.labelCampo}>
                                    Dias da semana
                                </Text>

                                <View style={s.chips}>
                                    {['Dom', 'Seg', 'Ter', 'Qua',
                                        'Qui', 'Sex', 'Sáb'].map((d, i) => (
                                        <TouchableOpacity
                                            key={d}
                                            onPress={() => setDias(a =>
                                                a.includes(i)
                                                    ? a.filter(x => x !== i)
                                                    : [...a, i]
                                            )}
                                            disabled={ocupado}
                                            style={[
                                                s.chip,
                                                dias.includes(i) && s.chipAtivo
                                            ]}
                                        >
                                            <Text style={[
                                                s.chipTexto,
                                                dias.includes(i) &&
                                                    s.chipTextoAtivo
                                            ]}>
                                                {d}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}

                        <TouchableOpacity
                            onPress={() => setAtivo(!ativo)}
                            disabled={ocupado}
                            style={[s.toggle, ativo && s.toggleAtivo]}
                        >
                            <Ionicons
                                name={ativo
                                    ? 'checkmark-circle'
                                    : 'ellipse-outline'}
                                size={19}
                                color={ativo ? '#79C99E' : '#8B98A5'}
                            />

                            <Text style={s.toggleTexto}>
                                {ativo
                                    ? 'Compromisso ativo'
                                    : 'Compromisso inativo'}
                            </Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <TouchableOpacity
                        onPress={() => setInteiro(!inteiro)}
                        disabled={ocupado}
                        style={[s.toggle, inteiro && s.toggleAtivo]}
                    >
                        <Ionicons
                            name={inteiro
                                ? 'checkmark-circle'
                                : 'ellipse-outline'}
                            size={19}
                            color={inteiro ? '#D4B16A' : '#8B98A5'}
                        />

                        <Text style={s.toggleTexto}>Dia inteiro</Text>
                    </TouchableOpacity>
                )}

                {(!inteiro || rec) && (
                    <View style={s.linhaCampos}>
                        <Campo
                            label="Início"
                            icone="time-outline"
                            style={s.campoMetade}
                            value={inicio}
                            onChangeText={v =>
                                setInicio(formatarHora(v))
                            }
                            placeholder="HH:MM"
                            maxLength={5}
                            keyboardType="number-pad"
                            editable={!ocupado}
                        />

                        {!(rec && tipo === '24x48') && (
                            <Campo
                                label="Fim"
                                icone="time-outline"
                                style={s.campoMetade}
                                value={fim}
                                onChangeText={v =>
                                    setFim(formatarHora(v))
                                }
                                placeholder="HH:MM"
                                maxLength={5}
                                keyboardType="number-pad"
                                editable={!ocupado}
                            />
                        )}
                    </View>
                )}
            </ModalBase>

            {componente}
        </MainLayout>
    );
}