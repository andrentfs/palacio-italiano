/* Dicionário ampliado pesquisável e conjugador italiano (sem estado persistido). */
window.Palacio.criarLexico = function ({ app, curso, esc, dicionario }) {
  const P = window.Palacio;
  const L = P.lexico;
  const $ = s => app.querySelector(s);
  const rota = h => /^(dicionario|verbos)(?:-.+)?$/.test(h);
  let reqAtual = 0;

  function cabecalho(ativo, titulo, subtitulo) {
    return `<section class="band"><div class="wrap vj fu">
      <div class="vj-links">
        <a href="#dicionario"${ativo === 'dicionario' ? ' aria-current="page"' : ''}>Dicionário</a>
        <a href="#verbos"${ativo === 'verbos' ? ' aria-current="page"' : ''}>Conjugador de verbos</a>
        <a href="#palavras">Palavras guardadas</a>
        <a href="#fluencia">Minha fluência</a>
      </div>
      <h1>${esc(titulo)}</h1>
      <p>${esc(subtitulo)}</p>
      <div id="lx-raiz"><p role="status">Carregando dicionário…</p></div>
      <p><a href="#palacio">← Palácio</a></p>
    </div></section>`;
  }

  function renderDicionario(dic, dataCurso, inicial) {
    const raiz = $('#lx-raiz');
    if (!raiz) return;
    let classe = 'todos';
    let selecionada = null;

    raiz.innerHTML = `<div class="panel">
        <label>Buscar em italiano ou português
          <input type="search" id="lx-busca" class="wide" placeholder="Ex.: chiave, vado, amigo, albergo, casa…" autocomplete="off">
        </label>
        <div class="row" role="group" aria-label="Filtrar por classe gramatical" id="lx-filtros">
          ${[
            ['todos', 'Todas'],
            ['substantivo', 'Substantivos'],
            ['verbo', 'Verbos'],
            ['adjetivo', 'Adjetivos'],
            ['outros', 'Outros'],
          ].map(([id, rotulo]) => `<button type="button" class="btn small ${id === 'todos' ? 'honey' : 'ghost'}" data-classe="${id}" aria-pressed="${id === 'todos'}">${rotulo}</button>`).join('')}
        </div>
      </div>
      <p role="status" id="lx-status"></p>
      <div id="lx-ficha"></div>
      <div class="vj-lista" id="lx-lista"></div>`;

    const busca = $('#lx-busca');
    const filtros = $('#lx-filtros');
    const status = $('#lx-status');
    const fichaBox = $('#lx-ficha');
    const listaBox = $('#lx-lista');

    if (inicial) {
      busca.value = inicial;
      const f = L.ficha(dic, dataCurso, inicial);
      if (f) selecionada = f.palavra;
    }

    function pintarFicha(palavra, focar) {
      const f = palavra ? L.ficha(dic, dataCurso, palavra) : null;
      if (!f) {
        fichaBox.innerHTML = '';
        return;
      }
      selecionada = f.palavra;
      const titulo = f.comArtigo || f.palavra;
      const meta = [`<span class="chip">${esc(f.classe)}</span>`];
      if (f.genero) meta.push(`<span class="chip">Gênero: ${esc(f.genero)}</span>`);
      if (f.artigo) meta.push(`<span class="chip">Artigo: <span lang="it">${esc(f.artigo)}</span> / <span lang="it">${esc(f.artigoIndef)}</span></span>`);
      if (f.plural) meta.push(`<span class="chip">Plural: <span lang="it">${esc(f.pluralComArtigo || f.plural)}</span></span>`);
      if (f.feminino && !f.formas) meta.push(`<span class="chip">Forma relacionada: <span lang="it">${esc(f.feminino)}</span></span>`);

      const formasHTML = f.formas
        ? `<p class="small"><b>Formas:</b> <span lang="it">${esc(`${f.formas.ms} (m. sg.) · ${f.formas.fs} (f. sg.) · ${f.formas.mp} (m. pl.) · ${f.formas.fp} (f. pl.)`)}</span></p>`
        : '';

      const verboHTML = f.verbo
        ? `<p class="small"><b>Auxiliar:</b> <span lang="it">${esc(f.verbo.auxiliar)}</span>${f.verbo.auxiliarAlternativo ? ` / <span lang="it">${esc(f.verbo.auxiliarAlternativo)}</span>` : ''} · <b>Particípio:</b> <span lang="it">${esc(f.verbo.participio)}</span> · <b>Gerúndio:</b> <span lang="it">${esc(f.verbo.gerundio)}</span></p>
           <p><a class="btn honey" href="#verbos-${encodeURIComponent(f.palavra)}">Conjugar <span lang="it">${esc(f.palavra)}</span></a></p>`
        : '';

      const relHTML = (rotulo, itens) => itens.length
        ? `<h3>${rotulo}</h3><div class="chips">${itens.map(w => `<button type="button" class="chip" data-ver-palavra="${esc(w)}" lang="it">${esc(w)}</button>`).join('')}</div>`
        : '';

      const exHTML = f.exemplos.length
        ? f.exemplos.map(ex => `<div class="ex">
            <p class="q" lang="it">${esc(ex.it)}</p>
            ${ex.pt ? `<p class="muted">${esc(ex.pt)}</p>` : ''}
            <p class="small"><a href="#aula-${ex.aula}">Aula ${ex.aula} · ${esc(ex.titulo)}</a></p>
          </div>`).join('')
        : '<p class="small muted">Sem exemplos diretos nas frases-modelo das aulas.</p>';

      fichaBox.innerHTML = `<div class="panel" id="lx-detalhe">
        <h2 lang="it" tabindex="-1">${esc(titulo)}</h2>
        ${f.formaBuscada ? `<p class="small muted">Forma pesquisada: <span lang="it">${esc(f.formaBuscada)}</span> → base: <b lang="it">${esc(f.palavra)}</b></p>` : ''}
        <p><b>Tradução:</b> ${esc(f.traducao || '—')}</p>
        <div class="chips">${meta.join('')}</div>
        ${formasHTML}
        ${f.notaGramatical ? `<p class="small muted">${esc(f.notaGramatical)}</p>` : ''}
        ${verboHTML}
        ${relHTML('Sinônimos', f.sinonimos)}
        ${relHTML('Antônimos', f.antonimos)}
        <h3>Exemplos do curso</h3>
        ${exHTML}
      </div>`;

      if (focar) $('#lx-detalhe h2')?.focus();
    }

    function atualizar(focarFicha = false, autoSelecionar = false) {
      const termo = busca.value.trim();
      const itens = L.pesquisar(dic, dataCurso, termo, { classe, limite: 40 });
      const totalDic = Object.keys(dic || {}).length;
      status.textContent = termo
        ? `${itens.length} ${itens.length === 1 ? 'resultado' : 'resultados'} para «${termo}»`
        : `Mostrando ${itens.length} verbetes em destaque de ${totalDic} palavras do dicionário local.`;

      if (autoSelecionar && termo) {
        const resolvida = L.resolverForma(termo, dic);
        if (resolvida && itens.some(x => x.palavra === resolvida)) selecionada = resolvida;
        else if (itens.length && (!selecionada || !itens.some(x => x.palavra === selecionada))) selecionada = itens[0].palavra;
      }

      if (!itens.length) selecionada=null;
      pintarFicha(selecionada, focarFicha);

      if (!itens.length) {
        listaBox.innerHTML = '<p class="muted">Nenhuma palavra encontrada. Tente outra grafia ou limpe o filtro.</p>';
        return;
      }

      listaBox.innerHTML = itens.map(item => {
        const detalhes = [
          item.pluralComArtigo ? `pl. ${item.pluralComArtigo}` : (item.plural ? `pl. ${item.plural}` : ''),
          item.sinonimos.length ? `sin. ${item.sinonimos.slice(0, 2).join(', ')}` : '',
          item.antonimos.length ? `ant. ${item.antonimos[0]}` : '',
        ].filter(Boolean).join(' · ');
        return `<button type="button" data-palavra="${esc(item.palavra)}" aria-pressed="${item.palavra === selecionada}">
          <b><span lang="it">${esc(item.comArtigo || item.palavra)}</span> <span class="small muted">· ${esc(item.classe)}</span></b>
          <span>${esc(item.traducao || '—')}</span>
          ${detalhes ? `<span class="small muted">${esc(detalhes)}</span>` : ''}
        </button>`;
      }).join('');
    }

    busca.oninput = () => {
      if (!busca.value.trim()) selecionada = null;
      atualizar(false, true);
    };

    filtros.onclick = e => {
      const btn = e.target.closest('[data-classe]');
      if (!btn) return;
      classe = btn.dataset.classe;
      for (const b of filtros.querySelectorAll('[data-classe]')) {
        const ativo = b.dataset.classe === classe;
        b.setAttribute('aria-pressed', String(ativo));
        b.className = `btn small ${ativo ? 'honey' : 'ghost'}`;
      }
      atualizar(false, Boolean(busca.value.trim()));
    };

    listaBox.onclick = e => {
      const btn = e.target.closest('[data-palavra]');
      if (!btn) return;
      selecionada = btn.dataset.palavra;
      atualizar(true, false);
    };

    fichaBox.onclick = e => {
      const chip = e.target.closest('[data-ver-palavra]');
      if (!chip) return;
      const w = chip.dataset.verPalavra;
      busca.value = w;
      selecionada = w;
      atualizar(true, false);
    };

    atualizar(Boolean(inicial), Boolean(inicial));
  }

  function renderVerbos(dic, inicial) {
    const raiz = $('#lx-raiz');
    if (!raiz) return;
    const destaques = ['essere', 'avere', 'andare', 'fare', 'stare', 'dire', 'venire', 'potere', 'volere', 'dovere', 'parlare', 'capire', 'chiamarsi'];
    let verboAtual = 'essere';
    let auxFiltro = 'todos';
    let tempoFiltro = 'todos';

    raiz.innerHTML = `<div class="panel">
        <label>Buscar verbo (infinitivo, forma conjugada ou português)
          <input type="search" id="lx-verbo-busca" class="wide" placeholder="Ex.: andare, vado, parlare, capire, alzarsi, ir…" autocomplete="off">
        </label>
        <div class="row">
          <label>Auxiliar
            <select id="lx-verbo-aux">
              <option value="todos">Todos</option>
              <option value="avere">Auxiliar avere</option>
              <option value="essere">Auxiliar essere</option>
              <option value="reflexivo">Reflexivos (-si)</option>
            </select>
          </label>
          <label>Tempo verbal
            <select id="lx-tempo">
              <option value="todos">Todos os tempos</option>
              ${L.TEMPOS.map(t => `<option value="${t.id}">${esc(t.rotulo)}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="chips" id="lx-verbos-rapidos" aria-label="Verbos frequentes">
          ${destaques.map(v => `<button type="button" class="chip" data-verbo="${esc(v)}" lang="it">${esc(v)}</button>`).join('')}
        </div>
      </div>
      <p role="status" id="lx-verbo-status"></p>
      <div id="lx-conjugacao"></div>
      <h2>Verbos disponíveis</h2>
      <div class="vj-lista" id="lx-verbos-lista"></div>`;

    const busca = $('#lx-verbo-busca');
    const auxSel = $('#lx-verbo-aux');
    const tempoSel = $('#lx-tempo');
    const status = $('#lx-verbo-status');
    const conjBox = $('#lx-conjugacao');
    const listaBox = $('#lx-verbos-lista');

    if (inicial) {
      const resolvido = L.ehVerboInfinitivo(inicial) ? inicial : L.resolverForma(inicial, dic);
      if (resolvido && L.conjugar(resolvido, dic)) {
        verboAtual = resolvido;
        busca.value = inicial;
      }
    }

    function pintarConjugacao(inf, focar) {
      const c = L.conjugar(inf, dic);
      if (!c) {
        conjBox.innerHTML = '';
        return;
      }
      verboAtual = c.infinitivo;
      const tempos = tempoFiltro === 'todos' ? L.TEMPOS : L.TEMPOS.filter(t => t.id === tempoFiltro);

      conjBox.innerHTML = `<div class="panel" id="lx-verbo-resumo">
          <h2 lang="it" tabindex="-1">${esc(c.infinitivo)}</h2>
          <p><b>Tradução:</b> ${esc(c.traducao || '—')}</p>
          <p><b>Auxiliar:</b> <span lang="it">${esc(c.auxiliar)}</span>${c.auxiliarAlternativo ? ` / <span lang="it">${esc(c.auxiliarAlternativo)}</span>` : ''} · <b>Grupo:</b> ${esc(c.grupo)}</p>
          <p class="small"><b>Particípio passado:</b> <span lang="it">${esc(c.participio)}</span> · <b>Gerúndio:</b> <span lang="it">${esc(c.gerundio)}</span></p>
          <p class="small muted">${esc(c.auxiliarNota)}</p>
          <p><a href="#dicionario-${encodeURIComponent(c.infinitivo)}">Ver ficha e exemplos no dicionário</a></p>
        </div>
        ${tempos.map(t => `<div class="panel" data-tempo="${t.id}">
          <h3>${esc(t.rotulo)}</h3>
          <table>
            <thead><tr><th>Pessoa</th><th>Forma</th></tr></thead>
            <tbody>${c.tempos[t.id].map((forma, idx) => `<tr><th>${esc(L.PESSOAS[idx])}</th><td lang="it">${esc(forma)}</td></tr>`).join('')}</tbody>
          </table>
        </div>`).join('')}`;

      if (focar) $('#lx-verbo-resumo h2')?.focus();
    }

    function atualizar(focarConj = false, autoSelecionar = false) {
      const termo = busca.value.trim();
      const itens = L.buscarVerbos(dic, termo, { auxiliar: auxFiltro, limite: 45 });
      status.textContent = termo
        ? `${itens.length} ${itens.length === 1 ? 'verbo encontrado' : 'verbos encontrados'} para «${termo}»`
        : `${L.VERBOS_FREQUENTES.length} verbos frequentes e ${itens.length} exibidos na lista.`;

      if (autoSelecionar && termo) {
        const res = L.ehVerboInfinitivo(termo) ? termo.toLowerCase() : L.resolverForma(termo, dic);
        if (res && L.conjugar(res, dic)) verboAtual = res;
        else if (itens.length && !itens.some(x => x.infinitivo === verboAtual)) verboAtual = itens[0].infinitivo;
      }

      if (!itens.length) verboAtual=null;
      pintarConjugacao(verboAtual, focarConj);

      if (!itens.length) {
        listaBox.innerHTML = '<p class="muted">Nenhum verbo encontrado com esse filtro.</p>';
        return;
      }

      listaBox.innerHTML = itens.map(v => `<button type="button" data-verbo="${esc(v.infinitivo)}" aria-pressed="${v.infinitivo === verboAtual}">
        <b><span lang="it">${esc(v.infinitivo)}</span> <span class="small muted">· aux. ${esc(v.auxiliar)}${v.auxiliarAlternativo ? '/' + esc(v.auxiliarAlternativo) : ''}</span></b>
        <span>${esc(v.traducao || '—')}</span>
        <span class="small muted">Grupo: ${esc(v.grupo)}${v.frequente ? ' · frequente' : ''}</span>
      </button>`).join('');
    }

    busca.oninput = () => atualizar(false, true);
    auxSel.onchange = () => { auxFiltro = auxSel.value; atualizar(false, true); };
    tempoSel.onchange = () => { tempoFiltro = tempoSel.value; pintarConjugacao(verboAtual, false); };

    raiz.addEventListener('click', e => {
      const btn = e.target.closest('[data-verbo]');
      if (!btn) return;
      verboAtual = btn.dataset.verbo;
      if (btn.closest('#lx-verbos-rapidos')) busca.value = '';
      atualizar(true, false);
    });

    atualizar(Boolean(inicial), Boolean(inicial));
  }

  async function tela(h) {
    const id = ++reqAtual;
    const ehVerbos = h === 'verbos' || h.startsWith('verbos-');
    const decodificar = s => { try { return decodeURIComponent(s); } catch { return ''; } };
    const inicial = ehVerbos
      ? (h.startsWith('verbos-') ? decodificar(h.slice(7)) : '')
      : (h.startsWith('dicionario-') ? decodificar(h.slice(11)) : '');

    app.innerHTML = ehVerbos
      ? cabecalho('verbos', 'Conjugador de verbos', 'Tempos verbais e auxiliares (essere ou avere) para verbos frequentes do italiano.')
      : cabecalho('dicionario', 'Dicionário ampliado', 'Pesquise em italiano ou português e veja artigo, gênero, plural, sinônimos, antônimos e exemplos reais do curso.');

    let dic;
    try {
      dic = await dicionario();
    } catch {
      if (id !== reqAtual) return;
      const box = $('#lx-raiz');
      if (box) box.innerHTML = '<p role="status">Não foi possível carregar o dicionário local agora. Tente novamente.</p>';
      return;
    }

    if (id !== reqAtual || !$('#lx-raiz')) return;
    const dataCurso = typeof curso === 'function' ? curso() : curso;
    if (ehVerbos) renderVerbos(dic, inicial);
    else renderDicionario(dic, dataCurso, inicial);
  }

  return { rota, tela };
};
