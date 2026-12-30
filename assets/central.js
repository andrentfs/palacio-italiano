/* Palácio do Italiano — telas #central, #professor, #atalhos e #continuar, e o bloco do início.
   As regras ficam em assets/core/central.js. O "Estudar agora" é o do app: aqui só se usa o data-act dele. */
window.Palacio.criarCentral = function ({ app, estado, curso, save, esc, today, pendentes }) {
  const P = window.Palacio, C = P.central, $ = s => app.querySelector(s);
  const NOMES = { central: 'Central de estudos', professor: 'Professor adaptativo', continuar: 'Continuar', atalhos: 'Meus atalhos' };
  const dados = () => estado().central || C.vazio();
  const feita = id => estado().aulas[id]?.status === 'concluido';
  const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const btn = (id, t, classe = 'ghost') => `<button type="button" class="btn ${classe}" id="ct-${id}">${esc(t)}</button>`;
  const cartao = (h, titulo, texto) => `<a href="#${esc(h)}"><b>${esc(titulo)}</b><span>${esc(texto)}</span></a>`;

  function pagina(h, html) {
    app.innerHTML = `<section class="band"><div class="wrap vj fu ct"><nav class="vj-links" aria-label="Estudo personalizado">${Object.entries(NOMES)
      .map(([k, n]) => `<a href="#${k}"${k === h ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
      <h1 tabindex="-1">${NOMES[h]}</h1>${html}<p role="status" id="ct-aviso"></p><p><a href="#palacio">← Palácio</a></p></div></section>`;
  }
  const avisar = t => { const a = $('#ct-aviso'); if (a) a.textContent = t; };
  /** Altera, grava e redesenha, se a pessoa ainda estiver na tela. `foco` é o que recebe o foco depois. */
  async function mudar(alterar, desenhar, msg = '', foco = 'h1') {
    const marca = $('.ct');
    for (const b of marca.querySelectorAll('button,select')) b.disabled = true;      // um toque, uma mudança
    alterar(estado().central ||= C.vazio());
    const ok = await save();
    if (!marca.isConnected) return;
    desenhar();
    ($(foco) || $('h1')).focus({ preventScroll: true });
    avisar(ok ? msg : 'Não foi possível salvar. Confira o aviso do aplicativo.');
  }

  /** O que há para fazer agora, com as mesmas contas do Estudar agora. */
  function situacao() {
    const e = estado(), aulas = curso().aulas, agora = new Date(), erros = pendentes();
    const revisar = P.revisao.resumo(e, agora, id => aulas.some(a => a.id === Number(id))).disponiveis;
    const palavras = P.vocabulario.resumo(e, agora).disponiveis;
    const seq = e.nivelamento ? P.nivelamento.ordenar(aulas, e.nivelamento.comeco) : aulas;
    return { aulas, erros, revisar, palavras, aberta: !!e.revisaoAtual, retomar: C.retomar(e, aulas, today()), proxima: seq.find(a => !feita(a.id)) || null,
      desempenho: P.estudo.desempenho(e, agora, { revisar, palavras, erros: erros.length }) };
  }
  /** A aula do roteiro: a que ficou aberta por último ou, sem nenhuma, a próxima. */
  function aulaDaVez(s) {
    const r = s.retomar.find(x => x.tipo === 'aula');
    return (r && s.aulas.find(a => `aula-${a.num}` === r.h)) || s.proxima;
  }
  const seletorObjetivo = c => `<label>Meu objetivo <select id="ct-objetivo">${Object.entries(C.OBJETIVOS)
    .map(([k, o]) => `<option value="${k}"${k === c.objetivo ? ' selected' : ''}>${esc(o.nome)}</option>`).join('')}</select></label>
    <p class="small muted">${esc(C.objetivoDe(c).texto)}</p>`;
  function ligarObjetivo(desenhar) {
    $('#ct-objetivo').onchange = ev => { const v = ev.target.value; mudar(c => { c.objetivo = v; }, desenhar, 'Objetivo salvo. As sugestões mudaram.', '#ct-objetivo'); };
  }

  /* ---------- central: tempo e roteiro ---------- */
  function central() {
    const c = dados(), r = c.roteiro;
    if (r) {
      const atual = r.etapas[r.i], ultima = r.i + 1 === r.etapas.length;
      pagina('central', `<p>${esc(C.OBJETIVOS[r.objetivo].nome)} · ${r.min} min${r.dia === today() ? '' : ` · começou em ${r.dia.split('-').reverse().join('/')}`}</p>
        <div class="panel"><h2>Etapa ${r.i + 1} de ${r.etapas.length}</h2><progress max="${r.etapas.length}" value="${r.i}" aria-label="Etapas do roteiro"></progress>
        <ol id="ct-etapas">${r.etapas.map((e, i) => `<li${i === r.i ? ' aria-current="step"' : ''}>${i === r.i ? `<b>${esc(e.nome)}</b>` : esc(e.nome)} · ${e.min} min${i < r.i ? ' · passou' : ''}</li>`).join('')}</ol>
        <div class="row"><a class="btn honey" id="ct-ir" href="#${esc(atual.h)}">Abrir etapa</a>${btn('ok', ultima ? 'Fiz e terminei' : 'Fiz esta etapa')}${btn('pular', 'Pular')}</div></div>
        <p>O roteiro fica guardado até você terminar, mesmo em outro dia. Confirmar uma etapa só avança o roteiro: aulas e revisões contam pelas suas respostas.</p>
        ${btn('fim', 'Encerrar roteiro')}`);
      const passar = feito => mudar(x => C.avancar(x, today(), feito), central, ultima ? 'Roteiro terminado.' : 'Próxima etapa pronta.', '#ct-ir');
      $('#ct-ok').onclick = () => passar(true);
      $('#ct-pular').onclick = () => passar(false);
      $('#ct-fim').onclick = () => { if (confirm('Encerrar este roteiro? Suas aulas e respostas continuam salvas.')) mudar(x => { x.roteiro = null; }, central, 'Roteiro encerrado.'); };
      return;
    }
    const s = situacao(), aula = aulaDaVez(s);
    const novo = C.montar(c, { dia: today(), revisar: s.revisar || s.aberta, erros: s.erros.length, palavras: s.palavras, aula });
    pagina('central', `<p>Escolha o tempo. O roteiro junta o que você precisa rever, sua aula e uma prática do seu objetivo.</p>
      ${seletorObjetivo(c)}
      <label>Tempo disponível <select id="ct-min">${C.TEMPOS.map(n => `<option value="${n}"${n === c.min ? ' selected' : ''}>${n} min</option>`).join('')}</select></label>
      <div class="panel"><h2>Seu roteiro de ${novo.min} min</h2><ol id="ct-etapas">${novo.etapas.map(e => `<li>${esc(e.nome)} · ${e.min} min</li>`).join('')}</ol>${btn('iniciar', 'Iniciar roteiro', 'honey')}</div>
      <p>Prefere que o app conduza cada passo? Use <a href="#professor">Estudar agora</a>.</p>`);
    ligarObjetivo(central);
    $('#ct-min').onchange = ev => { const n = Number(ev.target.value); mudar(x => { x.min = n; }, central, '', '#ct-min'); };
    $('#ct-iniciar').onclick = () => mudar(x => { x.roteiro = novo; }, central, 'Roteiro guardado. Abra a primeira etapa.', '#ct-ir');
  }

  /* ---------- professor ---------- */
  function professor() {
    const c = dados(), s = situacao(), focos = C.focos(s.erros, s.aulas).slice(0, 3), d = s.desempenho, dicas = [];
    const sessao = P.estudo.atual(estado(), today()), aula = aulaDaVez(s);
    if (s.revisar || s.aberta) dicas.push(['revisar', s.aberta ? 'Continuar a revisão' : 'Revisar agora', s.aberta ? 'Você deixou uma revisão aberta.' : `${pl(s.revisar, 'aula pode', 'aulas podem')} ser ${s.revisar === 1 ? 'revista' : 'revistas'} hoje.`]);
    if (s.erros.length) dicas.push(['treino', 'Corrigir questões', `${pl(s.erros.length, 'questão pede', 'questões pedem')} mais prática.`]);
    if (s.palavras) dicas.push(['palavras-treino', 'Rever palavras', `${pl(s.palavras, 'palavra disponível', 'palavras disponíveis')} hoje.`]);
    // com muita coisa a consolidar, a prática do objetivo vem antes da aula nova
    const pratica = C.atividades(c).slice(0, 2).map(x => [x.h, x.nome, `${x.texto}. Para o seu objetivo.`]);
    const nova = aula ? [[`aula-${aula.num}`, `Aula ${aula.num}: ${aula.titulo}`, d.modo === 'consolidar' ? 'Deixe para depois do reforço.' : 'Siga no curso.']] : [];
    dicas.push(...(d.modo === 'consolidar' ? [...pratica, ...nova] : [...nova, ...pratica]));
    const leitura = { consolidar: 'Hoje vale mais reforçar do que avançar.', cautela: 'Reforce um pouco antes de avançar.', normal: 'Você pode avançar no curso.' }[d.modo];
    const semDados = !d.tentativas && !s.erros.length && !s.revisar;
    const doObjetivo = C.aulasDoObjetivo(c, s.aulas, feita).slice(0, 4);
    pagina('professor', `${seletorObjetivo(c)}
      <div class="panel" id="ct-diagnostico"><h2>${semDados ? 'Ainda não há respostas recentes' : leitura}</h2>
        <p>${semDados ? 'Faça uma aula. Suas respostas vão orientar as próximas sugestões.' : d.motivos.length ? esc(d.motivos.join('; ')) + '.' : 'Nenhum sinal forte de dificuldade nas respostas recentes.'}</p>
        ${focos.length ? `<h3>Onde você mais errou</h3><ul>${focos.map(f => `<li><a href="#aula-${f.aula.num}">Aula ${f.aula.num}: ${esc(f.aula.titulo)}</a> · ${pl(f.questoes, 'questão', 'questões')}, ${pl(f.erros, 'erro', 'erros')}${f.temas.length ? ` · ${esc(f.temas.slice(0, 3).join(', '))}` : ''}</li>`).join('')}</ul>` : ''}
        <div class="row"><button type="button" class="btn honey" data-act="${sessao ? 'es-voltar' : 'es-ir'}">${sessao ? 'Continuar a sessão' : 'Estudar agora'}</button><a class="btn ghost" href="#central">${c.roteiro ? 'Continuar o roteiro' : 'Montar um roteiro'}</a></div></div>
      <h2>O que fazer agora</h2><div class="vj-lista" id="ct-dicas">${dicas.map(x => cartao(...x)).join('')}</div>
      ${doObjetivo.length ? `<h2>Aulas ligadas ao seu objetivo</h2><p>Elas aparecem na ordem do curso. Você pode abrir uma antes da hora.</p><div class="vj-lista" id="ct-aulas">${doObjetivo.map(a => cartao(`aula-${a.num}`, `Aula ${a.num}`, a.titulo)).join('')}</div>` : ''}`);
    ligarObjetivo(professor);
  }

  /* ---------- continuar ---------- */
  function continuar() {
    const l = C.retomar(estado(), curso().aulas, today());
    pagina('continuar', l.length ? `<p>Comece pelo primeiro da lista ou escolha outro ponto.</p><div class="vj-lista" id="ct-retomar">${l.map(x => cartao(x.h, x.titulo, x.texto)).join('')}</div>`
      : '<p>Nada ficou aberto e você concluiu o curso.</p><a class="btn honey" href="#professor">Ver sugestões</a>');
  }

  /* ---------- atalhos ---------- */
  function atalhos() {
    const c = dados(), lista = C.atalhos(c), usados = lista.map(x => x.h), livres = C.DESTINOS.filter(d => !usados.includes(d.h)), cheio = lista.length >= C.MAX_ATALHOS;
    pagina('atalhos', `<p>Escolha até ${C.MAX_ATALHOS} atalhos para o início do palácio.${c.atalhos ? '' : ' Por enquanto, valem os sugeridos para o seu objetivo.'}</p>
      <div class="vj-lista" id="ct-atalhos">${lista.map((x, i) => `<div data-atalho="${x.h}"><b>${esc(x.nome)}</b><span>${esc(x.texto)}</span><div class="row">
        <button type="button" class="btn ghost small" data-mover="subir" aria-label="Subir ${esc(x.nome)}"${i ? '' : ' disabled'}>Subir</button>
        <button type="button" class="btn ghost small" data-mover="descer" aria-label="Descer ${esc(x.nome)}"${i + 1 < lista.length ? '' : ' disabled'}>Descer</button>
        <button type="button" class="btn ghost small" data-mover="remover" aria-label="Remover ${esc(x.nome)}">Remover</button></div></div>`).join('') || '<p>Nenhum atalho escolhido.</p>'}</div>
      <label>Adicionar atalho <select id="ct-novo"${cheio ? ' disabled' : ''}>${livres.map(d => `<option value="${d.h}">${esc(d.nome)}</option>`).join('')}</select></label>
      ${btn('adicionar', 'Adicionar')} ${c.atalhos ? btn('sugeridos', 'Usar os sugeridos') : ''}
      ${cheio ? '<p class="small muted">Remova um atalho para adicionar outro.</p>' : ''}`);
    $('#ct-adicionar').disabled = cheio;
    const trocar = (acao, h, foco, msg) => { const nova = C.mudarAtalhos(usados, acao, h); mudar(x => { x.atalhos = nova; }, atalhos, msg, foco); };
    $('#ct-adicionar').onclick = () => { const h = $('#ct-novo').value; trocar('adicionar', h, `[data-atalho="${h}"] [data-mover=remover]`, 'Atalho adicionado.'); };
    $('#ct-atalhos').onclick = ev => {
      const b = ev.target.closest('[data-mover]'); if (!b) return;
      const h = b.closest('[data-atalho]').dataset.atalho, acao = b.dataset.mover;
      trocar(acao, h, acao === 'remover' ? '#ct-novo' : `[data-atalho="${h}"] [data-mover=${acao}]:not(:disabled)`, acao === 'remover' ? 'Atalho removido.' : 'Ordem salva.');
    };
    const sug = $('#ct-sugeridos'); if (sug) sug.onclick = () => mudar(x => { x.atalhos = null; }, atalhos, 'Atalhos sugeridos de volta.', '#ct-novo');
  }

  /* ---------- início do palácio ---------- */
  /** Bloco pronto para inserir: só links por hash, sem nada a ligar depois. */
  function inicio() {
    const l = C.retomar(estado(), curso().aulas, today()), r = l[0], links = C.atalhos(dados());
    return `<section class="vj fu ct-inicio" id="ct-inicio" aria-label="Continuar e atalhos">
      ${r ? `<div class="vj-lista">${cartao(r.h, r.titulo, r.texto)}</div>` : ''}
      ${links.length ? `<nav class="vj-links" aria-label="Meus atalhos">${links.map(x => `<a href="#${x.h}" data-atalho="${x.h}">${esc(x.nome)}</a>`).join('')}</nav>` : ''}
      <p class="small">${l.length > 1 ? `<a href="#continuar">Ver tudo o que está aberto (${l.length})</a> · ` : ''}<a href="#central">Central de estudos</a> · <a href="#atalhos">Editar atalhos</a></p></section>`;
  }

  const TELAS = { central, professor, continuar, atalhos };
  return { tela: h => TELAS[h](), inicio };
};
