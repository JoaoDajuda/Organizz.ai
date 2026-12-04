import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    fundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.78)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25
    },
    card: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: '#0B1B2B',
        borderWidth: 1.5,
        borderColor: '#A8863E',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        gap: 12,
        elevation: 10
    },
    iconeCirculo: {
        width: 76,
        height: 76,
        borderRadius: 38,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 22,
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
        opacity: 0.4,
        marginVertical: 6
    },
    acoes: {
        width: '100%',
        flexDirection: 'row',
        gap: 12
    },
    acao: {
        flex: 1
    }
});
