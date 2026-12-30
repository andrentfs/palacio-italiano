/* Atividades locais, sem gravação de voz ou envio de respostas. */
window.Palacio.abrirViagem = function ({ app, h, aulas, estado, save, esc }) {
  const A = window.Palacio.acervo;
  const ler = () => estado().acervo || A.vazio();
  const viagem = h !== 'acervo';
  app.innerHTML = `<section class="band"><div class="wrap">
    <div class="row"><a href="#mais">Mais</a><a href="#${viagem ? 'acervo' : 'viagem'}">${viagem ? 'Acervo' : 'Vivere in Italia'}</a><a href="#offline">Estudar offline</a></div>
    <p><a href="#fluencia">Minha fluência</a> · <a href="#personagens">Conversar com personagens</a></p>
    <h1>${viagem ? 'Vivere in Italia' : 'Acervo'}</h1>
    <div id="roteiro"></div><p role="status" id="viagem-aviso"></p></div></section>`;
  const tela = app.querySelector('#roteiro'), aviso = app.querySelector('#viagem-aviso');
  function editar(fn) {
    const a = estado().acervo ||= A.vazio();
    fn(a);
    save().then(ok => { if (!ok) aviso.textContent = 'Não foi possível salvar. Confira o aviso de armazenamento.'; });
  }
  function recente(id) {
    editar(a => { a.recentes = [id, ...a.recentes.filter(x => x !== id)].slice(0, 30); });
  }
  function menu() {
    const feitas = ler().concluidas;
    tela.innerHTML = `<p>Escolha sua resposta em italiano. Você pode repetir cada caminho sem mudar a nota das aulas.</p>
      <p><b>${feitas.length} de ${A.missoes.length}</b> missões concluídas</p>
      <div class="row p7-filtros"><label>Cidade ou situação <input type="search" id="vj-buscar"></label>
        <label><input type="checkbox" id="vj-pendentes"> Só por fazer</label></div>
      <p role="status" id="vj-total"></p><div class="mais">${A.missoes.map(m => `<a href="#viagem-${m.id}" data-missao="${m.id}"><b>${m.cidade}</b>
        <span>${m.titulo}</span><span class="muted small">${feitas.includes(m.id) ? 'Concluída · Refazer' : 'Começar →'}</span></a>`).join('')}</div>`;
    const links=[...tela.querySelectorAll('[data-missao]')], busca=tela.querySelector('#vj-buscar'), pendentes=tela.querySelector('#vj-pendentes');
    for (const link of links) link.onclick = () => recente(link.dataset.missao);
    function filtrar(){
      const termo=A.norm(busca.value);
      let total=0;
      for(const link of links){
        link.hidden=(pendentes.checked && feitas.includes(link.dataset.missao)) || !A.norm(link.textContent).includes(termo);
        if(!link.hidden) total++;
      }
      tela.querySelector('#vj-total').textContent=total+' de '+links.length+' missões';
    }
    busca.oninput=pendentes.onchange=filtrar;
  }
  function iniciar(m) {
    tela.innerHTML = `<div class="panel treino"><h2 tabindex="-1">${m.cidade} · ${m.titulo}</h2>
      <p lang="it">${m.fala}</p><div class="opts" id="escolhas"></div>
      <div id="cena"></div><p>Relembre ${m.aulas.map(id => aulas.find(a => a.id === id)).filter(Boolean)
        .map(a => `<a href="#aula-${a.num}">aula ${a.num}</a>`).join(' · ')}</p>
      <button class="btn ghost" id="voltar-missoes">Todas as missões</button></div>`;
    tela.querySelector('h2').focus();
    tela.querySelector('#voltar-missoes').onclick = () => { location.hash = 'viagem'; };
    const cena = tela.querySelector('#cena'), escolhas = tela.querySelector('#escolhas');
    for (const [fala, resposta, pergunta, certa, outra] of m.opcoes) {
      const b = document.createElement('button');
      b.lang = 'it'; b.textContent = fala; b.className = 'btn ghost';
      escolhas.append(b);
      b.onclick = () => {
        for (const opcao of escolhas.children) opcao.setAttribute('aria-pressed', String(opcao === b));
        const opcoes = [certa, outra].sort();
        cena.innerHTML = `<p lang="it" tabindex="-1">${resposta} <b>${pergunta}</b></p>
          <div class="row">${opcoes.map(x => `<button class="btn" lang="it">${x}</button>`).join('')}</div>
          <p role="status"></p>`;
        cena.querySelector('p').focus();
        for (const botao of cena.querySelectorAll('button')) botao.onclick = () => {
          const msg = cena.querySelector('[role=status]');
          if (botao.textContent !== certa) { msg.textContent = 'Releia o diálogo e tente outra vez.'; return; }
          if (!ler().concluidas.includes(m.id)) editar(a => a.concluidas.push(m.id));
          msg.textContent = 'Missão concluída! Experimente a outra resposta do diálogo.';
          for (const x of cena.querySelectorAll('button')) x.disabled = true;
        };
      };
    }
  }
  if (viagem) {
    const missao = A.missoes.find(m => h === 'viagem-' + m.id);
    if (missao) iniciar(missao); else menu();
    return;
  }
  const itens = [...A.missoes.map(m => ({ tipo:'viagem', id: m.id, titulo: m.cidade + ' · ' + m.titulo, href: '#viagem-' + m.id })),
    ...A.praticas, ...aulas.map(a => ({ tipo:'aula', id: 'a' + a.id, titulo: a.num + ' · ' + a.titulo, assunto: a.foco, href: '#aula-' + a.num }))];
  tela.innerHTML = `<div class="panel"><label>Buscar por título, nível, cidade ou assunto
    <input type="search" id="buscar-acervo"></label>
    <label>Tipo <select id="tipo-acervo"><option value="">Todos</option><option value="aula">Aulas</option>
      <option value="viagem">Missões</option><option value="biblioteca">Leitura e escuta</option>
      <option value="historia">Histórias</option><option value="simulados">Simulados</option><option value="personagens">Personagens</option></select></label>
    <label>Mostrar <select id="filtro-acervo"></select></label>
    <form class="row"><input maxlength="40" aria-label="Nome da lista" placeholder="Nome da lista" required>
    <button class="btn ghost">Criar lista</button></form></div><div id="resultados"></div>`;
  const busca = tela.querySelector('input'), filtro = tela.querySelector('#filtro-acervo'), tipo=tela.querySelector('#tipo-acervo'), form = tela.querySelector('form');
  const resultados = tela.querySelector('#resultados');
  function filtros() {
    filtro.innerHTML = '<option value="todos">Tudo</option><option value="favoritos">Favoritos</option><option value="recentes">Recentes</option>' +
      ler().listas.map((l, i) => `<option value="${i}">${esc(l.nome)}</option>`).join('');
  }
  function mostrar() {
    const a = ler(), lista = a.listas[+filtro.value];
    const ids = lista ? lista.itens : a[filtro.value];
    const base = ids ? ids.map(id => itens.find(x => x.id === id)).filter(Boolean) : itens;
    const visiveis = base.filter(x => (!tipo.value || tipo.value===x.tipo) && A.norm(x.titulo + ' ' + (x.assunto || '')).includes(A.norm(busca.value)));
    resultados.innerHTML = `<p>${visiveis.length} resultados</p>` + visiveis.map(x => `<div class="panel" data-item="${x.id}">
      <a href="${x.href}"><b>${esc(x.titulo)}</b></a>
      <div class="row"><button class="btn ghost small" aria-pressed="${a.favoritos.includes(x.id)}">${a.favoritos.includes(x.id) ? '★ Remover dos favoritos' : '☆ Favoritar'}</button>
      ${a.listas.length ? `<select aria-label="Alterar listas de ${esc(x.titulo)}"><option value="">Listas…</option>${a.listas.map((l, i) => `<option value="${i}">${l.itens.includes(x.id) ? 'Remover de' : 'Adicionar a'} ${esc(l.nome)}</option>`).join('')}</select>` : ''}</div></div>`).join('');
  }
  tipo.onchange=mostrar;
  form.onsubmit = e => {
    e.preventDefault();
    const nome = form.querySelector('input').value.trim();
    if (!nome || ler().listas.some(l => A.norm(l.nome) === A.norm(nome))) { aviso.textContent = 'Escolha outro nome.'; return; }
    if (ler().listas.length >= 20) { aviso.textContent = 'Limite de 20 listas atingido.'; return; }
    editar(a => a.listas.push({ nome, itens: [] }));
    filtros(); form.reset(); mostrar(); aviso.textContent = 'Lista criada. Use Listas em cada resultado para adicionar itens.';
  };
  resultados.onclick = e => {
    const linha = e.target.closest('[data-item]');
    if (!linha) return;
    const id = linha.dataset.item;
    if (e.target.closest('a')) {
      recente(id);
    } else if (e.target.closest('button')) {
      editar(a => A.alternar(a.favoritos, id)); mostrar();
      resultados.querySelector(`[data-item="${id}"] button`)?.focus({ preventScroll: true });
    }
  };
  resultados.onchange = e => {
    if (!e.target.value) return;
    const id = e.target.closest('[data-item]').dataset.item;
    editar(a => A.alternar(a.listas[+e.target.value].itens, id)); mostrar();
    aviso.textContent = 'Lista atualizada.';
  };
  busca.oninput = mostrar; filtro.onchange = mostrar; filtros(); mostrar();
};
