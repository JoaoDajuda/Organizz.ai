import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    fundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.75)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25
    },
    card: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: '#102337',
        borderWidth: 1.5,
        borderColor: '#A8863E',
        borderRadius: 12,
        padding: 24,
        alignItems: 'center',
        gap: 15,
        elevation: 10
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 23,
        fontWeight: '600',
        textAlign: 'center'
    },
    mensagem: {
        color: '#E8DFC8',
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 23
    },
    divisoria: {
        width: '100%',
        height: 1,
        backgroundColor: '#A8863E',
        opacity: 0.5,
        marginVertical: 5
    },
    acoes: {
        width: '100%',
        flexDirection: 'row',
        gap: 12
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
        fontWeight: '600',
        fontSize: 15
    },
    botaoCancelar: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#A8863E',
        padding: 13,
        borderRadius: 6,
        alignItems: 'center'
    },
    textoCancelar: {
        color: '#D4B16A',
        fontWeight: '500'
    },
    botaoExcluir: {
        flex: 1,
        backgroundColor: '#78343C',
        borderWidth: 1,
        borderColor: '#A24B54',
        padding: 13,
        borderRadius: 6,
        alignItems: 'center'
    },
    textoExcluir: {
        color: '#FFFFFF',
        fontWeight: '600'
    }
});