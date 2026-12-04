import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    secao: {
        gap: 12,
        marginTop: 12,
    },
    cabecalho: {
        gap: 4,
    },
    eyebrow: {
        color: '#A6B2BF',
        fontSize: 11,
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    titulo: {
        color: '#D4B16A',
        fontSize: 19,
        fontWeight: '500',
    },
    descricao: {
        color: '#E8DFC8',
        fontSize: 13,
        lineHeight: 19,
    },
    acoes: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
    },
    botaoPrimario: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(201,169,77,0.18)',
        borderWidth: 1,
        borderColor: '#A8863E',
        paddingVertical: 13,
        paddingHorizontal: 16,
        borderRadius: 6,
    },
    botaoSecundario: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#A8863E',
        paddingVertical: 13,
        paddingHorizontal: 16,
        borderRadius: 6,
    },
    textoBotao: {
        color: '#D4B16A',
        fontSize: 14,
        fontWeight: '500',
    },
    periodos: {
        flexDirection: 'row',
        gap: 8,
    },
    periodo: {
        borderWidth: 1,
        borderColor: '#A8863E',
        borderRadius: 6,
        paddingVertical: 7,
        paddingHorizontal: 12,
    },
    periodoAtivo: {
        backgroundColor: 'rgba(201,169,77,0.22)',
    },
    textoPeriodo: {
        color: '#E8DFC8',
        fontSize: 13,
    },
    mensagemErro: {
        color: '#E47C7C',
        fontSize: 13,
    },
    mensagemSucesso: {
        color: '#79C99E',
        fontSize: 13,
    },
    dica: {
        color: '#A6B2BF',
        fontSize: 12,
        lineHeight: 18,
        textAlign: 'center',
    },
    card: {
        backgroundColor: 'rgba(16,35,55,0.92)',
        borderWidth: 1,
        borderColor: '#A8863E',
        borderRadius: 8,
        padding: 16,
        gap: 8,
    },
    cardVazio: {
        alignItems: 'center',
        gap: 8,
    },
    vazioTexto: {
        color: '#E8DFC8',
        fontSize: 13,
        textAlign: 'center',
    },
    saldoLabel: {
        color: '#E8DFC8',
        fontSize: 14,
    },
    saldoValor: {
        color: '#D4B16A',
        fontSize: 26,
        fontWeight: 'bold',
    },
    linhaInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    infoLabel: {
        color: '#A6B2BF',
        fontSize: 12,
    },
    infoValor: {
        color: '#E8DFC8',
        fontSize: 13,
        fontWeight: '500',
    },
    conexao: {
        backgroundColor: 'rgba(16,35,55,0.92)',
        borderWidth: 1,
        borderColor: '#A8863E',
        borderRadius: 8,
        padding: 14,
        gap: 8,
    },
    conexaoTopo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
    },
    banco: {
        flex: 1,
        color: '#E8DFC8',
        fontSize: 14,
        fontWeight: '500',
    },
    status: {
        color: '#A6B2BF',
        fontSize: 11,
    },
    revogar: {
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: '#E47C7C',
        borderRadius: 6,
        paddingVertical: 6,
        paddingHorizontal: 10,
    },
    textoRevogar: {
        color: '#E47C7C',
        fontSize: 12,
        fontWeight: '500',
    },
    contaLinha: {
        gap: 2,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(168,134,62,0.18)',
    },
    contaNome: {
        color: '#E8DFC8',
        fontSize: 13,
        fontWeight: '500',
    },
    contaTipo: {
        color: '#A6B2BF',
        fontSize: 11,
    },
    contaSaldo: {
        color: '#D4B16A',
        fontSize: 13,
        fontWeight: 'bold',
    },
    transacao: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 7,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(168,134,62,0.15)',
    },
    transacaoDesc: {
        color: '#E8DFC8',
        fontSize: 12,
    },
    transacaoData: {
        color: '#A6B2BF',
        fontSize: 10,
        marginTop: 2,
    },
    transacaoValor: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    carregando: {
        paddingVertical: 20,
        alignItems: 'center',
        gap: 8,
    },
    modal: {
        flex: 1,
        backgroundColor: '#061827',
    },
});
