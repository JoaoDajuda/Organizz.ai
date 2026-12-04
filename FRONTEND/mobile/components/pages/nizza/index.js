import React, { useEffect, useRef, useState } from 'react';
import {
    View, Text, TextInput, Pressable, ScrollView,
    Modal, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { buscarOnboarding } from '../../../services/api';
import { obterAccessToken } from '../../../services/authStorage';
import { obterHostDesenvolvimento } from '../../../services/config';
import Onboarding from '../onboarding';
import styles from './stylesNizza';

// O bot da NIZZA roda separado, na porta 8001.
function resolverBotWsUrl() {
    if (process.env.EXPO_PUBLIC_BOT_WS_URL) {
        return process.env.EXPO_PUBLIC_BOT_WS_URL;
    }

    const host = obterHostDesenvolvimento();

    if (host) {
        return `ws://${host}:8001/robo/ws`;
    }

    return null;
}

const WS_URL = resolverBotWsUrl();

export default function Nizza({ aberto, fechar }) {
    const [tela, setTela] = useState('carregando');
    const [perfil, setPerfil] = useState(null);
    const [status, setStatus] = useState('desconectada');
    const [mensagens, setMensagens] = useState([]);
    const [texto, setTexto] = useState('');
    const [gerando, setGerando] = useState(false);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const socketRef = useRef(null);
    const scrollRef = useRef(null);
    const enviandoRef = useRef(false);

    useEffect(() => {
        if (!aberto) return;

        let cancelado = false;
        setTela('carregando');
        setErro('');

        buscarOnboarding()
            .then(resultado => {
                if (cancelado) return;
                setPerfil(resultado.profile || null);
                setTela(resultado.completed ? 'chat' : 'onboarding');
            })
            .catch(error => {
                if (cancelado) return;
                setErro(error.message);
                setTela('erro');
            });

        return () => {
            cancelado = true;
        };
    }, [aberto, tentativa]);

    useEffect(() => {
        if (!aberto || tela !== 'chat') return;

        let cancelado = false;
        let socket = null;

        setStatus('conectando');
        setErro('');
        setGerando(false);
        enviandoRef.current = false;

        async function conectar() {
            try {
                const token = await obterAccessToken();
                if (cancelado) return;

                if (!token) {
                    throw new Error('Sessão expirada. Faça login novamente.');
                }

                if (!WS_URL) {
                    throw new Error(
                        'NIZZA não configurada. Defina EXPO_PUBLIC_BOT_WS_URL.'
                    );
                }

                socket = new WebSocket(WS_URL);
                socketRef.current = socket;

                socket.onopen = () => {
                    if (cancelado) return;
                    socket.send(JSON.stringify({
                        type: 'auth',
                        token
                    }));
                };

                socket.onmessage = evento => {
                    if (cancelado) return;

                    let dados;
                    try {
                        dados = JSON.parse(evento.data);
                    } catch {
                        setErro('Resposta inválida recebida da NIZZA.');
                        setGerando(false);
                        enviandoRef.current = false;
                        return;
                    }

                    switch (dados.type) {
                        case 'authenticated':
                            setStatus('conectada');
                            setErro('');
                            break;

                        case 'start':
                            setGerando(true);
                            setMensagens(atuais => [
                                ...atuais,
                                {
                                    id: String(dados.request_id),
                                    sender: 'bot',
                                    content: ''
                                }
                            ]);
                            break;

                        case 'delta':
                            setMensagens(atuais => atuais.map(msg =>
                                msg.id === String(dados.request_id)
                                    ? { ...msg, content: msg.content + dados.text }
                                    : msg
                            ));
                            break;

                        case 'done':
                            setGerando(false);
                            enviandoRef.current = false;
                            break;

                        case 'error':
                            setGerando(false);
                            enviandoRef.current = false;
                            setErro(dados.detail || 'Não foi possível gerar a resposta.');
                            break;
                    }
                };

                socket.onerror = () => {
                    if (cancelado) return;
                    setErro('Não foi possível conectar ao serviço da NIZZA.');
                    setStatus('desconectada');
                    setGerando(false);
                    enviandoRef.current = false;
                };

                socket.onclose = evento => {
                    if (cancelado) return;

                    setStatus('desconectada');
                    setGerando(false);
                    enviandoRef.current = false;

                    if (evento.code === 4401) {
                        setErro('Sessão expirada. Reconecte ou faça login novamente.');
                    } else if (evento.code === 4403) {
                        setErro('Conclua seu perfil financeiro.');
                    } else if (evento.code === 1013) {
                        setErro('O Backend está indisponível.');
                    } else if (evento.code !== 1000) {
                        setErro('A conexão com a NIZZA foi encerrada.');
                    }
                };
            } catch (error) {
                if (cancelado) return;
                setErro(error.message);
                setStatus('desconectada');
            }
        }

        conectar();

        return () => {
            cancelado = true;
            enviandoRef.current = false;

            if (socket && socket.readyState < WebSocket.CLOSING) {
                socket.close(1000);
            }

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };
    }, [aberto, tela]);

    function concluirPerfil(novoPerfil) {
        setPerfil(novoPerfil);
        setMensagens([]);
        setErro('');
        setTela('chat');
    }

    function enviar() {
        const conteudo = texto.trim();
        const socket = socketRef.current;

        if (!conteudo || enviandoRef.current || gerando ||
            status !== 'conectada' ||
            socket?.readyState !== WebSocket.OPEN) return;

        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

        const mensagem = {
            id: `${id}-user`,
            sender: 'user',
            content: conteudo,
            type: 'text'
        };

        const historico = [...mensagens, mensagem].map(msg => ({
            id: msg.id,
            sender: msg.sender,
            content: msg.content,
            type: 'text'
        }));

        try {
            enviandoRef.current = true;
            setGerando(true);
            setErro('');

            socket.send(JSON.stringify({
                type: 'chat',
                request_id: id,
                input: historico
            }));

            setMensagens(atuais => [...atuais, mensagem]);
            setTexto('');
        } catch {
            enviandoRef.current = false;
            setGerando(false);
            setErro('Não foi possível enviar a mensagem.');
        }
    }

    function reconectar() {
        setTela('carregando');
        setTentativa(atual => atual + 1);
    }

    return (
        <Modal
            visible={aberto}
            transparent
            animationType="fade"
            onRequestClose={fechar}
        >
            <KeyboardAvoidingView
                style={styles.fundo}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.painel}>
                    <View style={styles.cabecalho}>
                        <View style={styles.marca}>
                            <Text style={styles.letra}>N</Text>
                        </View>

                        <View style={styles.identidade}>
                            <Text style={styles.empresa}>ORGANIZZ.AI</Text>
                            <Text style={styles.titulo}>NIZZA</Text>
                            <Text style={styles.subtitulo}>
                                Sua assistente pessoal
                            </Text>
                        </View>

                        <Pressable
                            onPress={fechar}
                            accessibilityLabel="Fechar NIZZA"
                            style={styles.fechar}
                        >
                            <Ionicons name="close-outline" size={28} color="#D4B16A"/>
                        </Pressable>
                    </View>

                    {tela === 'carregando' && (
                        <View style={styles.centralizado}>
                            <ActivityIndicator size="large" color="#D4B16A"/>
                            <Text style={styles.texto}>
                                Carregando seu perfil...
                            </Text>
                        </View>
                    )}

                    {tela === 'erro' && (
                        <View style={styles.centralizado}>
                            <Text style={styles.erro}>{erro}</Text>
                            <Pressable style={styles.botao} onPress={reconectar}>
                                <Text style={styles.textoBotao}>Tentar novamente</Text>
                            </Pressable>
                        </View>
                    )}

                    {tela === 'onboarding' && (
                        <Onboarding
                            perfil={perfil}
                            aoConcluir={concluirPerfil}
                            aoCancelar={perfil ? () => setTela('chat') : undefined}
                        />
                    )}

                    {tela === 'chat' && (
                        <View style={styles.conversa}>
                            <View style={styles.barra}>
                                <View style={styles.status}>
                                    <View style={[
                                        styles.indicador,
                                        {
                                            backgroundColor: status === 'conectada'
                                                ? '#79C99E'
                                                : status === 'conectando'
                                                    ? '#D4B16A'
                                                    : '#E47C7C'
                                        }
                                    ]}/>
                                    <Text style={styles.textoStatus}>
                                        {status === 'conectada'
                                            ? 'Conectada'
                                            : status === 'conectando'
                                                ? 'Conectando...'
                                                : 'Desconectada'}
                                    </Text>
                                </View>

                                <Pressable
                                    disabled={gerando}
                                    onPress={() => setTela('onboarding')}
                                >
                                    <Text style={styles.link}>Editar perfil</Text>
                                </Pressable>
                            </View>

                            {!!erro && (
                                <View style={styles.aviso}>
                                    <Text style={styles.erro}>{erro}</Text>
                                    {status === 'desconectada' && (
                                        <Pressable onPress={reconectar}>
                                            <Text style={styles.link}>Reconectar</Text>
                                        </Pressable>
                                    )}
                                </View>
                            )}

                            <ScrollView
                                ref={scrollRef}
                                style={styles.mensagens}
                                contentContainerStyle={styles.conteudoMensagens}
                                onContentSizeChange={() =>
                                    scrollRef.current?.scrollToEnd({ animated: false })
                                }
                                keyboardShouldPersistTaps="handled"
                            >
                                {mensagens.length === 0 && (
                                    <View style={styles.boasVindas}>
                                        <Text style={styles.boasVindasTitulo}>
                                            Como posso ajudar?
                                        </Text>
                                        <Text style={styles.texto}>
                                            Já conheço suas prioridades financeiras.
                                            O que você gostaria de organizar hoje?
                                        </Text>
                                    </View>
                                )}

                                {mensagens.map(msg => (
                                    <View
                                        key={msg.id}
                                        style={[
                                            styles.balao,
                                            msg.sender === 'user'
                                                ? styles.balaoUsuario
                                                : styles.balaoBot
                                        ]}
                                    >
                                        <Text style={styles.autor}>
                                            {msg.sender === 'user' ? 'Você' : 'NIZZA'}
                                        </Text>
                                        <Text selectable style={styles.textoMensagem}>
                                            {msg.content || (gerando ? '...' : '')}
                                        </Text>
                                    </View>
                                ))}

                                {gerando && (
                                    <Text style={styles.digitando}>
                                        NIZZA está respondendo...
                                    </Text>
                                )}
                            </ScrollView>

                            <View style={styles.compositor}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Escreva sua mensagem..."
                                    placeholderTextColor="#87939E"
                                    value={texto}
                                    onChangeText={setTexto}
                                    multiline
                                    maxLength={2000}
                                    editable={status === 'conectada' && !gerando}
                                />

                                <Pressable
                                    accessibilityLabel="Enviar mensagem"
                                    disabled={!texto.trim() || gerando || status !== 'conectada'}
                                    onPress={enviar}
                                    style={[
                                        styles.enviar,
                                        (!texto.trim() || gerando || status !== 'conectada')
                                            && styles.desabilitado
                                    ]}
                                >
                                    <Ionicons name="send" size={20} color="#061827"/>
                                </Pressable>
                            </View>
                        </View>
                    )}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}