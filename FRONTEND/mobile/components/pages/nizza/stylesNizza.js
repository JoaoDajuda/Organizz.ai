import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    fundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.70)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 14
    },
    painel: {
        width: '100%',
        maxWidth: 480,
        height: '88%',
        maxHeight: 800,
        backgroundColor: '#061827',
        borderWidth: 1,
        borderColor: '#A8863E',
        borderRadius: 12,
        overflow: 'hidden'
    },
    cabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#102337',
        borderBottomWidth: 1,
        borderBottomColor: '#A8863E',
        padding: 15,
        gap: 12
    },
    marca: {
        width: 46,
        height: 46,
        borderWidth: 1,
        borderColor: '#D4B16A',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },
    letra: {
        color: '#D4B16A',
        fontSize: 30,
        fontFamily: 'serif',
        fontWeight: 'bold'
    },
    identidade: {
        flex: 1
    },
    empresa: {
        color: '#A8863E',
        fontSize: 9,
        letterSpacing: 2
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 23,
        fontWeight: '600',
        letterSpacing: 2
    },
    subtitulo: {
        color: '#B9C2CC',
        fontSize: 11
    },
    fechar: {
        padding: 4
    },
    centralizado: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        gap: 15
    },
    texto: {
        color: '#B9C2CC',
        fontSize: 14,
        lineHeight: 22,
        textAlign: 'center'
    },
    conversa: {
        flex: 1,
        minHeight: 0
    },
    barra: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 13,
        borderBottomWidth: 1,
        borderBottomColor: '#243749'
    },
    status: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7
    },
    indicador: {
        width: 8,
        height: 8,
        borderRadius: 4
    },
    textoStatus: {
        color: '#B9C2CC',
        fontSize: 12
    },
    link: {
        color: '#D4B16A',
        fontSize: 12,
        fontWeight: '500'
    },
    mensagens: {
        flex: 1
    },
    conteudoMensagens: {
        padding: 15,
        gap: 14,
        flexGrow: 1
    },
    boasVindas: {
        flex: 1,
        justifyContent: 'center',
        padding: 15,
        gap: 12
    },
    boasVindasTitulo: {
        color: '#D4B16A',
        fontSize: 23,
        fontWeight: '500',
        textAlign: 'center'
    },
    balao: {
        maxWidth: '90%',
        padding: 12,
        borderRadius: 9,
        borderWidth: 1
    },
    balaoUsuario: {
        alignSelf: 'flex-end',
        backgroundColor: '#3D3525',
        borderColor: '#A8863E'
    },
    balaoBot: {
        alignSelf: 'flex-start',
        backgroundColor: '#102337',
        borderColor: '#304052'
    },
    autor: {
        color: '#D4B16A',
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 6
    },
    textoMensagem: {
        color: '#E8DFC8',
        fontSize: 14,
        lineHeight: 21
    },
    digitando: {
        color: '#87939E',
        fontSize: 12,
        fontStyle: 'italic'
    },
    compositor: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        padding: 12,
        gap: 9,
        borderTopWidth: 1,
        borderTopColor: '#A8863E'
    },
    input: {
        flex: 1,
        minHeight: 46,
        maxHeight: 110,
        borderWidth: 1,
        borderColor: '#304052',
        backgroundColor: '#102337',
        borderRadius: 7,
        color: '#E8DFC8',
        padding: 12,
        fontSize: 14
    },
    enviar: {
        width: 46,
        height: 46,
        borderRadius: 7,
        backgroundColor: '#D4B16A',
        justifyContent: 'center',
        alignItems: 'center'
    },
    desabilitado: {
        opacity: 0.4
    },
    aviso: {
        padding: 12,
        backgroundColor: 'rgba(228,124,124,0.08)',
        gap: 7
    },
    erro: {
        color: '#E47C7C',
        fontSize: 13,
        lineHeight: 19
    },
    botao: {
        backgroundColor: '#D4B16A',
        borderRadius: 6,
        padding: 12
    },
    textoBotao: {
        color: '#061827',
        fontWeight: '600'
    }
});