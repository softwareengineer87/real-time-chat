import { useEffect, useState, useRef } from 'react';
import { IconSend2 } from '@tabler/icons-react';
import './App.css';

function App() {
  const [inputValue, setInputValue] = useState<string>(''); // Para o input
  const [messages, setMessages] = useState<any[]>([]);      // Para a lista de mensagens
  const socketRef = useRef<WebSocket | null>(null);         // Para guardar o socket

  useEffect(() => {
    // 1. Criamos a conexão apenas UMA VEZ ao montar o componente
    const socket = new WebSocket('ws://localhost:3333/ws');
    socketRef.current = socket;

    socket.onopen = () => console.log('✅ Conectado ao servidor');

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📩 Mensagem recebida:', data);

        // 2. Adiciona a nova mensagem na lista (mantendo as anteriores)
        setMessages((prev) => [...prev, { text: data.message, isMe: false }]);
        console.log('mensagem do servidor: ', data);
      } catch (e) {
        // Caso o servidor envie texto puro em vez de JSON
        setMessages((prev) => [...prev, { text: event.data, isMe: false }]);
      }
    };

    socket.onclose = () => console.log('❌ Conexão encerrada');

    // Limpeza ao fechar a aba/componente
    return () => socket.close();
  }, []);

  function sendMessage() {
    // 3. Verifica se o socket está aberto e se há texto
    if (socketRef.current?.readyState === WebSocket.OPEN && inputValue) {
      const payload = { message: inputValue };
      setMessages((prev) => [...prev, { text: inputValue, isMe: true }]);

      // Envia para o servidor Elysia
      socketRef.current.send(JSON.stringify(payload));

      // Limpa o campo de texto
      setInputValue('');
    }
  }

  return (
    <main className='container-main'>
      <h2>Chat em Tempo Real</h2>
      <section className='messages'>
        {/* 4. Fazemos um único .map() para garantir a ordem cronológica */}
        {messages.map((msg, index) => (
          <div key={index} className={msg.isMe ? 'minha-mensagem' : 'outra-mensagem'}>
            <p>
              {msg.isMe
                ? `Voce: ${msg.text}`
                : `Sistema: ${msg.text.message}`
              }
            </p>
          </div>
        ))}
      </section>
      <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
        <input
          type='text'
          value={inputValue}
          placeholder='Sua mensagem...'
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="button" onClick={sendMessage}><IconSend2 size={20} /></button>
      </form>
    </main>
  );
}

export default App;
