import React, { useState } from 'react';
import CustomAlert from './CustomAlert';

export default function useCustomAlert() {
    const [alerta, setAlerta] = useState(null);

    const fechar = () => setAlerta(null);

    const aviso = (mensagem, titulo = 'Atenção', tipo = 'aviso') => {
        setAlerta({ mensagem, titulo, tipo });
    };

    const confirmar = (mensagem, acao) => {
        setAlerta({
            titulo: 'Excluir registro',
            mensagem,
            tipo: 'confirmacao',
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