import { useState } from 'react';
import { SendHorizontal, Send, X, UserPen } from 'lucide-react';
import Modal from 'react-modal';
import './index.css';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
const BOT_URL = import.meta.env.VITE_BOT_URL || 'http://localhost:8001';
const PLUGGY_SCRIPT = 'https://cdn.pluggy.ai/pluggy-connect/v2.5.0/pluggy-connect.js';

function carregarPluggy(): Promise<void> {
  if ((window as any).PluggyConnect) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existente = document.querySelector(`script[src="${PLUGGY_SCRIPT}"]`);
    if (existente) {
      existente.addEventListener('load', () => resolve());
      return;
    }

    const script = document.createElement('script');
    script.src = PLUGGY_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Falha ao carregar o widget da Pluggy'));
    document.body.appendChild(script);
  });
}

const sendMensagem = async (messageHistory: any[], token: string) => {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${BOT_URL}/robo`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ input: messageHistory }),
    });
    return await response.json();
  } catch (error) {
    console.error('Erro na requisição:', error);
  }
};

function Index() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      content: 'Olá, sou a Niza, sua assistente virtual focada em finanças. Qual seu nome e como posso te ajudar hoje?',
      type: 'markdown'
    }
  ]);
  const [open, setOpen] = useState(false);

  const [token, setToken] = useState<string>(() => localStorage.getItem('organizz_token') || '');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [authErro, setAuthErro] = useState('');
  const [autenticando, setAutenticando] = useState(false);
  const [conectandoBanco, setConectandoBanco] = useState(false);
  const [bancoStatus, setBancoStatus] = useState('');
  const [resumo, setResumo] = useState<any>(null);

  function Abrirmodal() {
    setOpen(!open);
  }

  async function entrar() {
    if (!loginEmail.trim() || !loginSenha) return;

    setAutenticando(true);
    setAuthErro('');

    try {
      const resposta = await fetch(`${BACKEND_URL}/auth/fazer_login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, senha: loginSenha }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) throw new Error(dados.detail || 'Falha no login');

      const novoToken = dados.acess_token || dados.access_token;
      if (!novoToken) throw new Error('O backend não retornou o token');

      setToken(novoToken);
      localStorage.setItem('organizz_token', novoToken);
      setLoginSenha('');
      setBancoStatus('Sessão iniciada. Conecte um banco para usar dados reais.');
    } catch (error: any) {
      setAuthErro(error.message || 'Erro ao entrar');
    } finally {
      setAutenticando(false);
    }
  }

  function sair() {
    setToken('');
    setResumo(null);
    setBancoStatus('');
    localStorage.removeItem('organizz_token');
  }

  async function atualizarResumo(tokenAtual = token) {
    if (!tokenAtual) return;

    try {
      const resposta = await fetch(`${BACKEND_URL}/openfinance/summary`, {
        headers: { Authorization: `Bearer ${tokenAtual}` },
      });
      const dados = await resposta.json();

      if (resposta.status === 404) {
        setResumo(null);
        return;
      }
      if (!resposta.ok) throw new Error(dados.detail || 'Erro ao buscar o resumo');

      setResumo(dados);
    } catch (error: any) {
      setBancoStatus(error.message || 'Erro ao buscar o resumo');
    }
  }

  async function conectarBanco() {
    if (!token) {
      setBancoStatus('Faça login primeiro.');
      return;
    }

    setConectandoBanco(true);
    setBancoStatus('Abrindo o widget da Pluggy...');

    try {
      const resposta = await fetch(`${BACKEND_URL}/openfinance/connect-token`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.detail || 'Erro ao gerar o connect token');

      await carregarPluggy();

      const PluggyConnect = (window as any).PluggyConnect;
      const widget = new PluggyConnect({
        connectToken: dados.accessToken,
        includeSandbox: true, // remover em produção
        onSuccess: async ({ item }: any) => {
          try {
            const salvar = await fetch(`${BACKEND_URL}/openfinance/items`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ item_id: item.id }),
            });
            const salvo = await salvar.json();
            if (!salvar.ok) throw new Error(salvo.detail || 'Erro ao salvar a conexão');

            setBancoStatus(`Banco conectado (status: ${salvo.status || 'processando'}).`);
            widget.close();
            await atualizarResumo();
          } catch (error: any) {
            setBancoStatus(error.message || 'Erro ao salvar a conexão');
          } finally {
            setConectandoBanco(false);
          }
        },
        onError: (erro: any) => {
          setBancoStatus(erro?.message || 'Erro ao conectar o banco.');
          setConectandoBanco(false);
        },
        onClose: () => setConectandoBanco(false),
      });

      widget.init();
    } catch (error: any) {
      setBancoStatus(error.message || 'Erro ao conectar o banco');
      setConectandoBanco(false);
    }
  }

  const HandleSending = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      content: input,
      type: 'text'
    };

    const updateMessages = [...messages, userMessage];
    setMessages(updateMessages);
    setInput('');

    try {
      const resposta = await sendMensagem(updateMessages, token);

      if (resposta && resposta.reply) {
        const botMessage = {
          id: Date.now() + 1,
          sender: 'bot',
          content: resposta.reply,
          type: 'markdown'
        };
        setMessages((prev) => [...prev, botMessage]);
      }
    } catch (error) {
      console.error("Erro ao obter resposta do robô:", error);
    }
  };

  return (
    <>
      <SendHorizontal onClick={Abrirmodal} cursor='pointer' />
      <Modal isOpen={open} className='modal' ariaHideApp={false}>
        <X onClick={Abrirmodal} cursor='pointer' className='X' />

        <div className='financebar'>
          {!token ? (
            <>
              <input
                type='email'
                placeholder='E-mail'
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
              <input
                type='password'
                placeholder='Senha'
                value={loginSenha}
                onChange={(e) => setLoginSenha(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && entrar()}
              />
              <button onClick={entrar} disabled={autenticando}>
                {autenticando ? 'Entrando...' : 'Entrar'}
              </button>
            </>
          ) : (
            <>
              <button onClick={conectarBanco} disabled={conectandoBanco}>
                {conectandoBanco ? 'Conectando...' : 'Conectar banco'}
              </button>
              <button onClick={() => atualizarResumo()}>Atualizar saldo</button>
              <button onClick={sair}>Sair</button>
            </>
          )}

          {authErro && <span className='erro'>{authErro}</span>}
          {resumo && (
            <strong className='saldo'>
              Saldo: R$ {Number(resumo.saldo_total || 0).toFixed(2)}
            </strong>
          )}
        </div>

        {bancoStatus && <p className='status'>{bancoStatus}</p>}

        <div className='msglist'>
          {messages.map((msg) => (
            <div key={msg.id} className={`msgitem ${msg.sender}`}>
                <UserPen />
                <strong>{msg.sender === 'bot' ? 'Niza' : 'Você'}: </strong>
                <p>{msg.content}</p>
            </div>
          ))}
        </div>

        <div className='padrao'>
          <input
            className='InputUser'
            type='text'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && HandleSending()}
            placeholder='Envie sua mensagem . . .'
          />
          <Send className='buttonsend' onClick={HandleSending} cursor='pointer' />
        </div>
      </Modal>
    </>
  );
}

export default Index;
