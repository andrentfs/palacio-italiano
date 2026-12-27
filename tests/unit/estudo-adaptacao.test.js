const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const nucleo = n => require(path.join(__dirname, '../../assets/core', n));
const E = nucleo('estudo.js'), EST = nucleo('estado.js'), PL = nucleo('plano.js');

const agora = '2026-12-27T15:00:00.000Z';
const dia = '2026-12-27';
const baseAulas = [{ id: 41, min: 25 }, { id: 42, min: 25 }, { id: 43, min: 25 }];

function ev(id, t, ok, { assist = false, contestada = false, k = 'tentativa', motivo } = {}) {
  return { id, t, k, q: 'a001-x1', aula: 1, ctx: 'aula', n: 1, ok, assist, contestada, ...(motivo ? { motivo } : {}) };
}

test('ausência de evidência, amostra pequena, erros antigos e contestados não disparam redução', () => {
  const vazio = EST.vazio();
  const d0 = E.desempenho(vazio, agora, { revisar: 3, palavras: 4, erros: 2 });
  assert.equal(d0.modo, 'normal');
  assert.deepEqual(d0.motivos, []);

  // 5 tentativas (< MIN_AMOSTRA = 6) não inferem taxa baixa
  const pouco = EST.vazio();
  for (let i = 1; i <= 5; i++) pouco.eventos.push(ev(`e${i}`, '2026-12-26T12:00:00.000Z', i <= 2));
  assert.equal(E.desempenho(pouco, agora, { revisar: 2, erros: 2 }).modo, 'normal');

  // Erros contestados e pulos sem voz não contam como erro nem baixam a taxa; eventos > 14 dias ficam fora da janela
  const limpo = EST.vazio();
  for (let i = 1; i <= 6; i++) limpo.eventos.push(ev(`e${i}`, '2026-12-26T12:00:00.000Z', true));
  for (let i = 7; i <= 14; i++) limpo.eventos.push(ev(`e${i}`, '2026-12-26T12:00:00.000Z', false, { contestada: true }));
  limpo.eventos.push(ev('e15', '2026-12-26T12:00:00.000Z', undefined, { k: 'pulou', motivo: 'sem-voz' }));
  for (let i = 16; i <= 25; i++) limpo.eventos.push(ev(`e${i}`, '2026-12-01T12:00:00.000Z', false));
  const dLimpo = E.desempenho(limpo, agora, { revisar: 2, erros: 1 });
  assert.equal(dLimpo.modo, 'normal');
  assert.equal(dLimpo.forte, true);
  assert.equal(dLimpo.taxaIndependente, 100);
});

test('desempenho alto permanece conservador: não pula revisão FSRS nem estoura o tempo', () => {
  const st = EST.vazio();
  for (let i = 1; i <= 10; i++) st.eventos.push(ev(`e${i}`, '2026-12-26T12:00:00.000Z', i <= 9));
  const des = E.desempenho(st, agora, { revisar: 2, palavras: 4, erros: 0 });
  assert.equal(des.modo, 'normal');
  assert.equal(des.forte, true);
  const comFila = E.desempenho(st, agora, { revisar: 3, palavras: 4, erros: 0 });
  assert.equal(comFila.forte, false);
  assert.equal(comFila.modo, 'normal');
  const p = E.planejar({ minutos: 40, revisar: 2, palavras: 4, erros: 0, aulas: baseAulas, frases: 6, conversa: 1, passeio: 5, vida: true, desempenho: des });
  assert.equal(p.adaptada, false);
  assert.equal(p.etapas[0].tipo, 'revisar');
  assert.ok(p.etapas.reduce((n, e) => n + e.min, 0) <= 40);
});

test('avaliação externa de IA não altera desempenho nem FSRS (ADR 0008)', () => {
  const st = EST.vazio();
  st.avaliacoes.sessoes['ia-abc123def456'] = {
    id: 'ia-abc123def456',
    importadaEm: '2026-12-26T12:00:00.000Z',
    totais: { independentes: 0, assistidos: 0, erros: 10, naoAvaliados: 0 },
    dados: { modalidade: 'revisao', exercicios: [] },
  };
  const beforeFsrs = JSON.stringify(st.fsrs);
  const des = E.desempenho(st, agora, { revisar: 2, erros: 0 });
  assert.equal(des.modo, 'normal');
  assert.equal(JSON.stringify(st.fsrs), beforeFsrs);
});

test('modo cautela inclui treino junto com revisão e limita aulas novas na ordem nivelada', () => {
  const st = EST.vazio();
  for (let i = 1; i <= 10; i++) st.eventos.push(ev(`e${i}`, '2026-12-26T12:00:00.000Z', i <= 7));
  st.fsrs.revlog.push({ aula: 1, t: '2026-12-26T12:00:00.000Z', nota: 1 });
  const des = E.desempenho(st, agora, { revisar: 4, palavras: 6, erros: 4 });
  assert.equal(des.modo, 'cautela');
  assert.equal(des.taxaIndependente, 70);
  assert.ok(des.motivos.some(m => /70%/.test(m)) && des.motivos.some(m => /Errei/.test(m)));

  const p = E.planejar({ minutos: 50, revisar: 4, palavras: 6, erros: 4, aulas: baseAulas, frases: 12, conversa: 1, passeio: 5, vida: true, ia: 5, desempenho: des });
  assert.equal(p.modo, 'cautela');
  assert.equal(p.adaptada, true);
  assert.equal(p.maxAulas, 1);
  const aulas = p.etapas.filter(e => e.tipo === 'aula');
  assert.deepEqual(aulas.map(a => a.aula), [41]);
  assert.ok(p.etapas.some(e => e.tipo === 'revisar') && p.etapas.some(e => e.tipo === 'treino'));
  assert.equal(p.etapas.at(-1).tipo, 'ia');
  assert.ok(p.etapas.at(-1).min <= 5 * Math.floor(50 / 15));
  assert.ok(p.etapas.reduce((n, e) => n + e.min, 0) <= 50);
  assert.match(p.resumo, /Ritmo cauteloso/);
});

test('modo consolidar prioriza revisão e erros, restringe para no máximo 1 aula nova e preserva IA e ordem nivelada', () => {
  const st = EST.vazio();
  for (let i = 1; i <= 10; i++) st.eventos.push(ev(`e${i}`, '2026-12-26T12:00:00.000Z', i <= 5));
  st.fsrs.revlog.push({ aula: 1, t: '2026-12-25T12:00:00.000Z', nota: 1 }, { aula: 2, t: '2026-12-26T12:00:00.000Z', nota: 1 });
  const des = E.desempenho(st, agora, { revisar: 6, palavras: 8, erros: 8 });
  assert.equal(des.modo, 'consolidar');
  assert.equal(des.taxaIndependente, 50);

  // Em 90 min, mesmo com 3 aulas na fila, limita a 1 aula nova (aula 41)
  const p90 = E.planejar({ minutos: 90, revisar: 6, palavras: 8, erros: 8, aulas: baseAulas, frases: 12, conversa: 1, passeio: 5, vida: true, ia: 20, desempenho: des });
  assert.equal(p90.modo, 'consolidar');
  assert.equal(p90.maxAulas, 1);
  assert.deepEqual(p90.etapas.filter(e => e.tipo === 'aula').map(a => a.aula), [41]);
  assert.ok(p90.etapas.some(e => e.tipo === 'revisar') && p90.etapas.some(e => e.tipo === 'treino') && p90.etapas.some(e => e.tipo === 'palavras'));
  assert.equal(p90.etapas.at(-1).tipo, 'ia');
  assert.equal(p90.etapas.at(-1).min, 20);
  assert.ok(p90.etapas.reduce((n, e) => n + e.min, 0) <= 90);
  assert.match(p90.resumo, /Carga reduzida para consolidar/);

  // Em 20 min com carga alta de revisão + erros + IA, consolida sem estourar o limite da IA (5 min)
  const p20 = E.planejar({ minutos: 20, revisar: 6, palavras: 8, erros: 8, aulas: baseAulas, frases: 0, conversa: 1, passeio: 0, vida: true, ia: 20, desempenho: des });
  assert.equal(p20.etapas.filter(e => e.tipo === 'aula').length, 0);
  assert.equal(p20.etapas.at(-1).tipo, 'ia');
  assert.equal(p20.etapas.at(-1).min, 5);
  assert.ok(p20.etapas.reduce((n, e) => n + e.min, 0) <= 20);
});

test('tempo disponível menor que o bloco do plano é explicado sem reduzir dias ou metas configuradas', () => {
  const st = EST.vazio();
  st.plano = { v: 1, config: { ...PL.padrao(), bloco: 50 }, hoje: { ...PL.novoDia(dia), ativo: 155 * 60 }, tempos: {} };
  const planoAntes = JSON.stringify(st.plano);

  const op = E.doPlano({ meta: 180, usado: 155, bloco: 50 });
  assert.deepEqual(op, { falta: 25, sessao: 25, opcoes: [10, 20, 25] });

  const des = E.desempenho(st, agora, { revisar: 2, palavras: 0, erros: 0 });
  const p = E.planejar({
    minutos: op.sessao, revisar: 2, palavras: 0, erros: 0, aulas: baseAulas, frases: 0, conversa: 1, passeio: 0, vida: true, ia: 0,
    desempenho: des, plano: { meta: 180, usado: 155, falta: 25, bloco: 50 },
  });
  assert.equal(p.adaptada, true);
  assert.equal(p.minutos, 25);
  assert.match(p.resumo, /25 min que faltam hoje/);

  // Se o aluno escolhe explicitamente 10 min quando ainda faltam 25 min, explica como tempo curto (não como "os 10 min que faltam")
  const p10 = E.planejar({
    minutos: 10, revisar: 2, palavras: 0, erros: 0, aulas: baseAulas, frases: 0, conversa: 1, passeio: 0, vida: true, ia: 0,
    desempenho: des, plano: { meta: 180, usado: 155, falta: 25, bloco: 50 },
  });
  assert.equal(p10.adaptada, true);
  assert.match(p10.resumo, /Tempo curto \(10 min\)/);
  assert.doesNotMatch(p10.resumo, /que faltam hoje/);

  // Se faltam menos de 10 min (ex.: 3 min), sessão mínima de 10 min informa corretamente os 3 min restantes
  const op3 = E.doPlano({ meta: 180, usado: 177, bloco: 50 });
  const p3 = E.planejar({
    minutos: op3.sessao, revisar: 2, palavras: 0, erros: 0, aulas: baseAulas, frases: 0, conversa: 1, passeio: 0, vida: true, ia: 0,
    desempenho: des, plano: { meta: 180, usado: 177, falta: 3, bloco: 50 },
  });
  assert.match(p3.resumo, /Faltam 3 min na meta de hoje; sessão mínima de 10 min/);
  assert.equal(JSON.stringify(st.plano), planoAntes);
});

test('todas as combinações adaptadas respeitam tempo explícito, tipos válidos e validação de estado', () => {
  const modos = [
    { modo: 'normal', motivos: [] },
    { modo: 'cautela', motivos: ['3 questões erradas pendentes'] },
    { modo: 'consolidar', motivos: ['50% de acertos sem ajuda nas últimas 10 tentativas'] },
  ];
  for (const des of modos) {
    for (const minutos of [10, 15, 20, 25, 40, 50, 90]) {
      for (const revisar of [0, 2, 8]) {
        for (const erros of [0, 4, 10]) {
          for (const ia of [0, 5, 20]) {
            const p = E.planejar({
              minutos, revisar, palavras: 6, erros, aulas: baseAulas, frases: 6, conversa: 1, passeio: 5, vida: true, ia, desempenho: des,
            });
            const soma = p.etapas.reduce((n, e) => n + e.min, 0);
            assert.ok(soma <= minutos, `soma ${soma} > ${minutos} (${des.modo})`);
            const st = EST.vazio();
            E.comecar(st, minutos, p.etapas, dia, agora);
            assert.deepEqual(EST.validarCompleto(st), []);
            const eIa = p.etapas.find(x => x.tipo === 'ia');
            if (eIa) {
              assert.ok(minutos >= 20);
              assert.ok(eIa.min <= 5 * Math.floor(minutos / 15));
              assert.equal(p.etapas.at(-1).tipo, 'ia');
            } else {
              assert.ok(minutos < 20 || ia === 0);
            }
          }
        }
      }
    }
  }
});
