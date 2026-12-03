import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        flex: 1,
        minHeight: 0,
        padding: 16
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 21,
        fontWeight: '600',
        marginBottom: 6
    },
    subtitulo: {
        color: '#B9C2CC',
        fontSize: 13,
        lineHeight: 19
    },
    etapa: {
        color: '#D4B16A',
        fontSize: 12,
        marginTop: 18,
        marginBottom: 8
    },
    progresso: {
        height: 5,
        backgroundColor: '#243749',
        borderRadius: 5,
        overflow: 'hidden',
        marginBottom: 18
    },
    progressoAtivo: {
        height: '100%',
        backgroundColor: '#D4B16A'
    },
    scroll: {
        flex: 1
    },
    conteudo: {
        paddingBottom: 12
    },
    grupo: {
        marginBottom: 18,
        gap: 7
    },
    pergunta: {
        color: '#E8DFC8',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 9,
        lineHeight: 21
    },
    input: {
        minHeight: 85,
        backgroundColor: '#102337',
        borderWidth: 1,
        borderColor: '#A8863E',
        borderRadius: 7,
        color: '#E8DFC8',
        padding: 12,
        fontSize: 14,
        textAlignVertical: 'top',
        marginBottom: 20
    },
    opcao: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#102337',
        borderWidth: 1,
        borderColor: '#304052',
        borderRadius: 6,
        padding: 12,
        gap: 10
    },
    opcaoAtiva: {
        borderColor: '#D4B16A',
        backgroundColor: 'rgba(212,177,106,0.12)'
    },
    radio: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#A8863E'
    },
    radioAtivo: {
        backgroundColor: '#D4B16A',
        borderWidth: 4,
        borderColor: '#796033'
    },
    textoOpcao: {
        flex: 1,
        color: '#E8DFC8',
        fontSize: 13
    },
    acoes: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 12
    },
    botao: {
        flex: 1,
        backgroundColor: '#D4B16A',
        padding: 13,
        borderRadius: 6,
        alignItems: 'center'
    },
    textoBotao: {
        color: '#061827',
        fontWeight: '700',
        fontSize: 14
    },
    botaoSecundario: {
        borderWidth: 1,
        borderColor: '#A8863E',
        borderRadius: 6,
        padding: 13,
        justifyContent: 'center'
    },
    textoSecundario: {
        color: '#D4B16A'
    },
    erro: {
        color: '#E47C7C',
        fontSize: 13,
        marginTop: 8
    },
    privacidade: {
        color: '#87939E',
        fontSize: 11,
        lineHeight: 16,
        textAlign: 'center',
        marginTop: 12
    }
});
