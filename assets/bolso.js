window.Palacio.criarBolso=function({app,estado,save,esc,today,aulas,trechos}){
  const B=window.Palacio.bolso;
  const $=s=>app.querySelector(s);
  const dados=()=>estado().bolso || B.vazio();
  let emissao;
  function parar(){
    if (!emissao) return;
    emissao=null;
    speechSynthesis.cancel();
  }
  function falar(texto,saida,taxa=0.9,vezes=1){
    parar();
    const voz=window.speechSynthesis?.getVoices().find(v=>v.localService && /^it([-_]|$)/i.test(v.lang));
    if (!voz) { saida.textContent='Sem voz italiana local. Use o texto ou instale uma voz italiana no aparelho.'; return; }
    const u=emissao=new SpeechSynthesisUtterance(texto);
    u.voice=voz; u.lang=voz.lang; u.rate=taxa;
    saida.textContent='Reproduzindo…';
    u.onend=()=>{
      if (emissao!==u) return;
      emissao=null;
      if (vezes>1) falar(texto,saida,taxa,vezes-1);
      else saida.textContent='Fim do áudio.';
    };
    u.onerror=()=>{ if (emissao===u) { emissao=null; saida.textContent='Não foi possível reproduzir. Consulte o texto.'; } };
    speechSynthesis.speak(u);
  }
  function pagina(titulo,html){
    app.innerHTML=`<section class="band"><div class="wrap vj fu bolso">
      <nav class="vj-links"><a href="#central">Central</a><a href="#ouvido">Escuta</a><a href="#caderno">Caderno</a><a href="#guia">Viagem</a><a href="#dicionario">Dicionário</a></nav>
      <h1>${titulo}</h1>${html}<p role="status" id="bo-aviso"></p></div></section>`;
  }
  async function alterar(fn){
    const e=estado(), aviso=$('#bo-aviso');
    e.bolso ||= B.vazio();
    fn(e.bolso);
    const ok=await save();
    if (!aviso.isConnected || e!==estado()) return false;
    aviso.textContent=ok?'Salvo neste navegador.':'Não foi possível salvar. Confira o aviso de armazenamento.';
    return ok;
  }
  const opcoes=xs=>xs.map(t=>`<option>${esc(t)}</option>`).join('');
  function caderno(){
    pagina('Caderno',`<p>Até 500 registros pessoais. Entram no backup do progresso. A impressão inclui apenas os registros filtrados.</p>
      <form id="bo-editor" class="panel"><label>Tipo <select>${opcoes(B.tipos)}</select></label>
      <label>Texto<textarea maxlength="1500" required rows="4"></textarea></label>
      <button class="btn honey">Salvar anotação</button> <button type="reset" class="btn ghost">Cancelar</button></form>
      <div class="row"><label>Mostrar <select id="bo-tipo">${opcoes(['Todos',...B.tipos])}</select></label>
      <label>Buscar <input type="search" id="bo-busca"></label>
      <button class="btn ghost" id="bo-pdf">Imprimir ou salvar PDF</button></div><div id="bo-notas"></div>`);
    const form=$('#bo-editor'), campo=form.querySelector('textarea'), tipo=form.querySelector('select');
    let editando=null;
    form.onreset=()=>{ editando=null; };
    function listar(){
      const busca=$('#bo-busca').value.trim().toLowerCase(), filtro=$('#bo-tipo').value;
      const notas=dados().notas.filter(n=>(filtro==='Todos'||n.tipo===filtro)&&n.texto.toLowerCase().includes(busca));
      $('#bo-pdf').disabled=!notas.length;
      $('#bo-notas').innerHTML=notas.map((n,i)=>`<article class="panel"><h2>${n.tipo} · ${n.dia.split('-').reverse().join('/')}</h2>
        <p>${esc(n.texto)}</p><button data-editar="${i}" class="btn ghost">Editar</button>
        <button data-apagar="${i}" class="btn ghost">Apagar</button></article>`).join('')||'<p>Nenhuma anotação encontrada.</p>';
      $('#bo-notas').onclick=async ev=>{
        const d=ev.target.dataset;
        if (d.editar!=null) {
          editando=notas[d.editar]; campo.value=editando.texto; tipo.value=editando.tipo; campo.focus();
        } else if (d.apagar!=null && confirm('Apagar esta anotação?')) {
          const n=notas[d.apagar];
          if (await alterar(b=>b.notas=b.notas.filter(x=>x!==n))) { if(editando===n) form.reset(); listar(); }
        }
      };
    }
    form.onsubmit=async ev=>{
      ev.preventDefault();
      const texto=campo.value.trim(), aviso=$('#bo-aviso');
      if (!texto) { campo.focus(); return; }
      if (editando && !dados().notas.includes(editando)) { aviso.textContent='A anotação mudou. Copie o texto antes de atualizar.'; return; }
      if (!editando && dados().notas.length>=500) { aviso.textContent='Limite de 500 registros. Remova um antes de continuar.'; return; }
      const nota={texto,tipo:tipo.value,dia:today()};
      if (await alterar(b=>editando?b.notas.splice(b.notas.indexOf(editando),1,nota):b.notas.unshift(nota))) {
        form.reset(); $('#bo-busca').value=''; $('#bo-tipo').selectedIndex=0; listar();
      }
    };
    $('#bo-busca').oninput=listar; $('#bo-tipo').onchange=listar;
    $('#bo-pdf').onclick=()=>window.print();
    listar();
  }
  function guia(){
    pagina('Italiano de viagem',`<p>Baixe o <a href="#offline">pacote offline</a> antes de viajar. A reprodução usa a voz italiana do aparelho.</p>
      <label>Situação <select id="bo-situacao">${opcoes(['Todas','Favoritas',...B.guia.map(g=>g[0])])}</select></label>
      <p role="status" id="bo-voz"></p><div id="bo-cartoes"></div>`);
    const filtro=$('#bo-situacao');
    function listar(){
      parar();
      const favoritas=dados().favoritos;
      const pares=B.guia.filter(([t])=>filtro.selectedIndex<2||t===filtro.value).flatMap(g=>g[1])
        .filter(([it])=>filtro.selectedIndex!==1||favoritas.includes(it));
      $('#bo-cartoes').innerHTML=pares.map(([it,pt],i)=>`<article class="panel"><h2 lang="it">${esc(it)}</h2><p>${esc(pt)}</p>
        <button class="btn ghost" data-voz="${i}">Ouvir</button>
        <button class="btn ghost" aria-pressed="${favoritas.includes(it)}" data-fav="${i}">${favoritas.includes(it)?'★ Favorita':'☆ Favoritar'}</button></article>`).join('')||'<p>Marque uma frase como favorita para encontrá-la aqui.</p>';
      $('#bo-cartoes').onclick=async ev=>{
        const d=ev.target.dataset;
        if (d.voz!=null) falar(pares[d.voz][0],$('#bo-voz'));
        if (d.fav!=null) {
          const t=pares[d.fav][0];
          if(await alterar(b=>b.favoritos=b.favoritos.includes(t)?b.favoritos.filter(x=>x!==t):[...b.favoritos,t])) listar();
        }
      };
    }
    filtro.onchange=listar; listar();
  }
  function ouvido(){
    const episodios=window.Palacio.fluencia.biblioteca;
    pagina('Laboratório auditivo',`<p>Leia a frase, complete a lacuna e faça o ditado. Use a voz sintética italiana local ou pratique de memória sem áudio.</p>
      <label>Material <select id="bo-fonte"><option value="erros">Rever erros</option>
      <optgroup label="Episódios">${episodios.map(x=>`<option value="${x.id}">${esc(x.titulo)}</option>`).join('')}</optgroup>
      <optgroup label="Aulas">${aulas().map(l=>`<option value="${l.num}">${l.num} · ${esc(l.titulo)}</option>`).join('')}</optgroup></select></label>
      <div class="row"><label>Velocidade <select id="bo-taxa">${opcoes(['0.6','0.8','1','1.2'])}</select></label>
      <label>Repetições <select id="bo-vezes">${opcoes([1,2,3,4,5])}</select></label></div>
      <div id="bo-pratica" class="panel"></div>`);
    const fonte=$('#bo-fonte'), caixa=$('#bo-pratica');
    fonte.selectedIndex=dados().erros.length?0:1;
    $('#bo-taxa').value='0.8';
    let versao=0;
    async function abrir(){
      parar();
      const v=++versao, ep=episodios.find(x=>x.id===fonte.value);
      let frases, pos=0, etapa=0;
      caixa.textContent='Carregando…';
      if (ep) frases=ep.audio.split(/(?<=[.!?])\s+/);
      else if (fonte.value==='erros') frases=dados().erros.slice();
      else {
        const aula=aulas().find(l=>l.num===Number(fonte.value));
        try { frases=(await trechos(aula)).map(t=>t.en); }
        catch { frases=aula.exemplos||[]; }
      }
      if (v!==versao || !caixa.isConnected) return;
      frases=frases.filter(t=>t.length<=1000 && /\p{L}/u.test(t));
      if (!frases.length) { caixa.textContent='Nenhum trecho disponível. Escolha outro material.'; return; }
      function mostrar(){
        parar();
        const frase=frases[pos], [pista,alvo]=B.lacuna(frase);
        caixa.innerHTML=`<h2 tabindex="-1">${['Legenda','Lacuna','Ditado'][etapa]} · ${pos+1}/${frases.length}</h2>
          <div class="row"><button class="btn ghost" id="bo-tocar">Ouvir</button><button class="btn ghost" id="bo-parar">Parar</button></div>
          <p role="status" id="bo-voz"></p>
          ${etapa<2?`<p lang="it">${esc(etapa?pista:frase)}</p>`:''}
          ${etapa?`<form><label>${etapa===1?'Palavra que falta':'Frase inteira'}<textarea rows="2" lang="it" spellcheck="false" autocomplete="off" required maxlength="1000"></textarea></label>
          <button class="btn honey">Conferir</button></form>`:''}
          <p role="status" id="bo-correcao"></p><button class="btn ghost" id="bo-avancar" ${etapa?'hidden':''}>${['Completar lacuna','Fazer ditado','Próximo trecho'][etapa]}</button>
          <button class="btn ghost" id="bo-pular">Pular trecho</button>`;
        $('#bo-tocar').onclick=()=>falar(frase,$('#bo-voz'),+$('#bo-taxa').value,+$('#bo-vezes').value);
        $('#bo-parar').onclick=()=>{ parar(); $('#bo-voz').textContent='Reprodução encerrada.'; };
        const proxima=()=>{pos=(pos+1)%frases.length; etapa=0; mostrar();};
        $('#bo-pular').onclick=proxima;
        const avancar=$('#bo-avancar');
        avancar.onclick=()=>{ if(etapa===2) proxima(); else {etapa++; mostrar();} };
        if (!etapa) return;
        const form=caixa.querySelector('form'), campo=form.querySelector('textarea');
        campo.focus();
        form.onsubmit=ev=>{
          ev.preventDefault();
          if (!B.normal(campo.value)) return;
          const ok=B.normal(campo.value)===B.normal(etapa===1?alvo:frase);
          $('#bo-correcao').textContent=ok?'Correto!':'Confira a frase e tente de novo. '+frase;
          if (!ok || etapa===2) alterar(b=>B.registrar(b,frase,ok));
          if (ok) { form.hidden=true; avancar.hidden=false; avancar.focus(); }
          else campo.select();
        };
      }
      mostrar();
    }
    fonte.onchange=abrir; abrir();
  }
  return {tela:h=>({guia,caderno,ouvido})[h](),sair:parar};
};
