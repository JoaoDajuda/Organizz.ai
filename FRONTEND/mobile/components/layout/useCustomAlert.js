import React, { useState } from 'react';
import CustomAlert from './CustomAlert';

export default function useCustomAlert() {
    const [alerta, setAlerta] = useState(null);

    const fechar = () => setAlerta(null);

    const aviso = (mensagem, titulo = 'Atenção', tipo = 'aviso') => {
        setAlerta({ mensagem, titulo, tipo });
    };

    const confirmar = (mensagem, acao, opcoes = {}) => {
        setAlerta({
            titulo: opcoes.titulo || 'Excluir registro',
            mensagem,
            tipo: 'confirmacao',
            icone: opcoes.icone || 'trash-outline',
            textoConfirmar: opcoes.textoConfirmar || 'Excluir',
            textoCancelar: opcoes.textoCancelar || 'Cancelar',
            confirmar: acao
        });
    };

    const componente = (
        <CustomAlert
            {...alerta}
            visivel={!!alerta}
            fechar={fechar}
        />
    );

    return { aviso, confirmar, componente };
}