const assert = require('node:assert/strict');
const test = require('node:test');
const {
  idValido,
  MAX_COMENTARIO,
  validarAvaliacao
} = require('../src/validacao');

test('aceita avaliação válida e normaliza comentário vazio', () => {
  const resultado = validarAvaliacao({
    servico_id: 1,
    nota: 5,
    comentario: '   '
  });

  assert.deepEqual(resultado, {
    erros: [],
    valores: {
      servico_id: 1,
      nota: 5,
      comentario: null,
      privada: false
    }
  });
});

test('aceita comentário no limite e rejeita comentário acima do limite', () => {
  const comentarioNoLimite = 'a'.repeat(MAX_COMENTARIO);
  const aceito = validarAvaliacao({
    servico_id: 1,
    nota: 1,
    comentario: comentarioNoLimite
  });
  const rejeitado = validarAvaliacao({
    servico_id: 1,
    nota: 1,
    comentario: `${comentarioNoLimite}a`
  });

  assert.deepEqual(aceito.erros, []);
  assert.ok(rejeitado.erros.some(erro => erro.includes('no máximo')));
});

test('rejeita identificador, nota e visibilidade inválidos', () => {
  const resultado = validarAvaliacao({
    servico_id: 0,
    nota: 6,
    privada: 'sim'
  });

  assert.equal(resultado.erros.length, 3);
});

test('valida IDs inteiros positivos dentro do limite do PostgreSQL', () => {
  assert.equal(idValido('1'), true);
  assert.equal(idValido('2147483646'), true);
  assert.equal(idValido('0'), false);
  assert.equal(idValido('2147483647'), false);
  assert.equal(idValido('1abc'), false);
});
