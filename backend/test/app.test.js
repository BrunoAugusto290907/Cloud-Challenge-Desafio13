const assert = require('node:assert/strict');
const http = require('node:http');
const { after, before, test } = require('node:test');
const app = require('../src/app');
const db = require('../src/db');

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

test('lista avaliações públicas em uma consulta com filtro opcional', async () => {
  const consultaOriginal = db.query;
  let consultaRecebida;
  const avaliacao = {
    id: 8,
    servico_id: 2,
    nota: 4,
    comentario: 'Bom atendimento.',
    criada_em: '2026-11-26T12:00:00.000Z'
  };

  db.query = async (texto, parametros) => {
    consultaRecebida = { texto, parametros };
    return { rows: [avaliacao] };
  };

  try {
    const resposta = await fetch(
      `${baseUrl}/api/servicos/avaliacoes?servico_id=2`
    );

    assert.equal(resposta.status, 200);
    assert.deepEqual(await resposta.json(), [avaliacao]);
    assert.deepEqual(consultaRecebida.parametros, [2]);
    assert.match(consultaRecebida.texto, /AND servico_id = \$1/);
  } finally {
    db.query = consultaOriginal;
  }
});

test('rejeita filtro inválido sem consultar o banco', async () => {
  const consultaOriginal = db.query;
  db.query = async () => {
    throw new Error('A consulta não deveria ser chamada.');
  };

  try {
    const resposta = await fetch(
      `${baseUrl}/api/servicos/avaliacoes?servico_id=abc`
    );

    assert.equal(resposta.status, 400);
    assert.deepEqual(await resposta.json(), {
      erro: 'Informe um servico_id válido.'
    });
  } finally {
    db.query = consultaOriginal;
  }
});
