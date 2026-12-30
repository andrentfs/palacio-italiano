/* Palácio do Italiano — telas #desafios e #conquistas.
   Calculadas localmente sobre os dados existentes, sem persistir estado e sem envio externo. */
window.Palacio.criarDesafios = function ({ app, estado, curso, esc, today }) {
  const P = window.Palacio, D = P.desafios, $ = s => app.querySelector(s);
  const NOMES = { desafios: 'Desafios semanais', conquistas: 'Conquistas' };
  const dataBR = d => (d ? String(d).split('-').reverse().join('/') : '');
  const diaMesBR = d => (d ? String(d).slice(5).split('-').reverse().join('/') : '');

  function pagina(h, html) {
    app.innerHTML = `<section class="band"><div class="wrap vj fu" id="df-raiz">
      <nav class="vj-links" aria-label="Desafios e conquistas">
        <a href="#desafios"${h === 'desafios' ? ' aria-current="page"' : ''}>${NOMES.desafios}</a>
        <a href="#conquistas"${h === 'conquistas' ? ' aria-current="page"' : ''}>${NOMES.conquistas}</a>
        <a href="#fluencia">Minha fluência</a>
        <a href="#progresso">Progresso</a>
      </nav>
      <h1 tabindex="-1">${NOMES[h]}</h1>${html}<p><a href="#palacio">← Palácio</a></p></div></section>`;
  }

  function desafios() {
    const e = estado(), dataCurso = curso(), hoje = today();
    const metas = D.semana(e, hoje);
    const concluidas = metas.filter(m => m.concluida).length;
    const dias = P.fluencia.periodo({ aulas: {}, eventos: [], ...e }, hoje, 7).dias;
    const periodo = `${diaMesBR(dias[0])} a ${diaMesBR(dias[dias.length - 1])}`;
    const cert = D.certificado(e, dataCurso, hoje);

    const certHTML = cert.liberado
      ? `<article class="panel" id="df-certificado" aria-labelledby="df-cert-titulo">
          <p class="small muted">Palácio do Italiano</p>
          <h2 id="df-cert-titulo">Certificado pessoal de conclusão</h2>
          <label>Nome opcional <input type="text" id="df-nome" maxlength="80" autocomplete="name" placeholder="Seu nome (não é salvo)"></label>
          <p id="df-aluno"></p>
          <p>Curso completo · ${cert.total} aulas concluídas</p>
          <p>Emitido localmente em ${esc(dataBR(cert.data))} · Registro pessoal sem validade oficial nem certificação de proficiência.</p>
          <button type="button" class="btn honey" id="df-imprimir">Imprimir ou salvar PDF</button>
        </article>`
      : `<div class="panel" id="df-cert-bloqueado">
          <p>Conclua todas as ${cert.total} aulas do curso (${cert.concluidas}/${cert.total} concluídas) para liberar a impressão do certificado pessoal, sem validade oficial.</p>
        </div>`;

    pagina('desafios', `<p>Últimos sete dias (${esc(periodo)}) · ${concluidas} de ${metas.length} desafios atingidos, calculados sobre seus registros locais.</p>
      <div class="vj-lista" id="df-metas">${metas.map(m => `<a href="#${esc(m.h)}" data-meta="${esc(m.id)}">
        <b>${esc(m.titulo)}</b>
        <span>${m.atual}/${m.meta}${m.concluida ? ' · Concluído ✓' : ''}</span>
        <progress max="${m.meta}" value="${Math.min(m.meta, m.atual)}"></progress>
      </a>`).join('')}</div>
      <p><a class="btn ghost" href="#conquistas">Cartões para compartilhar</a></p>
      <h2>Certificado pessoal</h2>${certHTML}`);

    if ($('#df-imprimir')) {
      $('#df-nome').oninput = ev => $('#df-aluno').textContent=ev.target.value.trim();
      $('#df-imprimir').onclick = () => window.print();
    }
  }

  function desenhar(canvas, item) {
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    const c = D.cartao(item);
    canvas.setAttribute('aria-label', `${c.valor} ${c.rotulo}`);
    ctx.fillStyle = '#103e3a'; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = '#15554d'; ctx.beginPath(); ctx.arc(1100, 320, 387, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbd25f'; ctx.fill(new Path2D('M770 300L945 140L1120 300V484H770Z'));
    ctx.fillStyle = '#103e3a'; ctx.fillRect(895, 364, 100, 120);
    ctx.beginPath(); ctx.arc(945, 274, 33, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf8'; ctx.font = '700 46px Fredoka, sans-serif'; ctx.fillText(c.titulo, 72, 98);
    ctx.fillStyle = '#fbd25f'; ctx.font = '700 200px Fredoka, sans-serif'; ctx.fillText(c.valor, 65, 321, 640);
    ctx.fillStyle = '#fffdf8'; ctx.font = '600 62px Fredoka, sans-serif'; ctx.fillText(c.rotulo, 72, 416, 650);
    ctx.font = '36px sans-serif'; ctx.fillText(c.lema, 74, 553);
  }

  function conquistas() {
    const cards = D.conquistas(estado(), curso(), today());
    const disponiveis = cards.filter(c => c.valor > 0);

    pagina('conquistas', `<p>Escolha o que compartilhar. A imagem PNG é gerada neste aparelho e mostra apenas a conquista selecionada.</p>
      ${disponiveis.length ? `<label>Meu cartão <select id="df-card">${disponiveis.map((c, i) => `<option value="${i}">${c.valor} ${esc(D.rotulo(c))}</option>`).join('')}</select></label>
      <canvas width="1200" height="630" role="img" style="max-width:100%;height:auto"></canvas>
      <div class="row"><a class="btn honey" download="palacio-italiano.png" id="df-png">Baixar PNG</a><button type="button" class="btn ghost" id="df-share" hidden>Compartilhar</button></div>
      <p role="status" id="df-aviso"></p>` : '<div class="panel"><p>Conclua uma aula, revisão ou atividade para criar seu primeiro cartão.</p></div>'}
      <div class="vj-lista" id="df-lista">${cards.map(c => `<a href="#${esc(c.h)}"><b>${c.valor} ${esc(D.rotulo(c))}</b></a>`).join('')}</div>`);

    if (!disponiveis.length) return;
    const canvas = $('#df-raiz canvas'), seletor = $('#df-card'), baixar = $('#df-png'), compartilhar = $('#df-share'), aviso = $('#df-aviso');
    let arquivo = null;

    function atualizar() {
      const i = seletor.value, item = disponiveis[i];
      desenhar(canvas, item);
      baixar.href = canvas.toDataURL('image/png');
      baixar.download = `palacio-italiano-${item.id}.png`;
      compartilhar.hidden = true;
      arquivo = null;
      aviso.textContent = 'Baixe a imagem para compartilhar em qualquer aplicativo.';
      if (canvas.toBlob) {
        canvas.toBlob(blob => {
          if (!blob || !seletor.isConnected || seletor.value !== i) return;
          arquivo = new File([blob], `palacio-italiano-${item.id}.png`, { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
            compartilhar.hidden = false;
            aviso.textContent = '';
          }
        }, 'image/png');
      }
    }

    compartilhar.onclick = async () => {
      if (!arquivo) return;
      try { await navigator.share({ files: [arquivo], title: 'Palácio do Italiano' }); }
      catch (err) { if (err && err.name !== 'AbortError') aviso.textContent = 'Baixe o PNG para compartilhar manualmente.'; }
    };
    seletor.onchange = atualizar;
    atualizar();
  }

  return { tela: h => (h === 'conquistas' ? conquistas() : desafios()) };
};
