const assert = require('node:assert/strict');
const http = require('node:http');
const { after, before, test } = require('node:test');
const app = require('../src/app');

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((erro) => {
      if (erro) {
        reject(erro);
      } else {
        resolve();
      }
    });
  });
});

test('responde 400 para JSON malformado', async () => {
  const resposta = await fetch(`${baseUrl}/api/avaliacoes`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"nota":'
  });

  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: 'JSON inválido.' });
});

test('responde 413 quando o corpo excede o limite', async () => {
  const resposta = await fetch(`${baseUrl}/api/avaliacoes`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ comentario: 'a'.repeat(11 * 1024) })
  });

  assert.equal(resposta.status, 413);
  assert.deepEqual(await resposta.json(), {
    erro: 'Corpo da requisição excede o limite permitido.'
  });
});
