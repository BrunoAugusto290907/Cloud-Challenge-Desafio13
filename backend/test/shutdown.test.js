const assert = require('node:assert/strict');
const test = require('node:test');
const criarEncerramento = require('../src/shutdown');

test('fecha servidor e pool apenas uma vez mesmo com chamadas simultâneas', async () => {
  let chamadasClose = 0;
  let chamadasEnd = 0;

  const server = {
    close(callback) {
      chamadasClose += 1;
      callback();
    }
  };

  const pool = {
    async end() {
      chamadasEnd += 1;
    }
  };

  const encerrar = criarEncerramento(server, pool);
  await Promise.all([encerrar(), encerrar()]);

  assert.equal(chamadasClose, 1);
  assert.equal(chamadasEnd, 1);
});

test('propaga falha ao encerrar o pool', async () => {
  const falha = new Error('Pool indisponível para encerramento.');
  const server = {
    close(callback) {
      callback();
    }
  };
  const pool = {
    async end() {
      throw falha;
    }
  };

  await assert.rejects(criarEncerramento(server, pool)(), falha);
});
