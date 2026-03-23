
import { Elysia } from 'elysia';

const app = new Elysia();

app.ws('ws', {
  open(ws) {
    ws.subscribe('chat-geral');
    console.log(`cliente ${ws.id} entrou.`);
    ws.publish('chat-geral', {
      system: true,
      text: 'Novo usuario conectado',
      message: ws.data
    })
  },

  message(ws, message) {
    const { id } = ws.data.query;
    ws.publish('chat-geral', {
      id,
      message,
      time: Date.now()
    });
    console.log(message);
  },

  // close(ws) {
  //   console.log(`cliente ${ws.id} saiu.`);
  // }

});


app.get('/', () => {
  return {
    ok: true
  }
});

app.listen(3333, () => {
  console.log(`server running at http://localhost:3333`);
});

