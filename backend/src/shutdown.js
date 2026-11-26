function criarEncerramento(server, pool) {
  let encerramento;

  return function encerrar() {
    if (encerramento) {
      return encerramento;
    }

    encerramento = new Promise((resolve, reject) => {
      server.close((erro) => {
        if (erro) {
          reject(erro);
          return;
        }

        Promise.resolve().then(() => pool.end()).then(resolve, reject);
      });
    });

    return encerramento;
  };
}

module.exports = criarEncerramento;
