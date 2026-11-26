require('dotenv').config();
const app = require('./app');
const { pool } = require('./db');
const criarEncerramento = require('./shutdown');

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`API ouvindo na porta ${PORT}`);
});

const encerrar = criarEncerramento(server, pool);

for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.once(sinal, () => {
    console.log(`Sinal ${sinal} recebido; encerrando a aplicação.`);
    encerrar().catch((erro) => {
      console.error('Erro ao encerrar a aplicação:', erro.message);
      process.exitCode = 1;
    });
  });
}
