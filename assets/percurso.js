window.Palacio.criarPercurso=function({app,estado,curso,save,esc,today,forcaDe,roomSVG}){
  const P=window.Palacio, C=P.percurso;
  const $=s=>app.querySelector(s);
  const dados=()=>estado().percurso||C.vazio();
  const dataBR=d=>d.split('-').reverse().join('/');
  const erroSalvar='Não foi possível salvar. Confira o aviso de armazenamento.';
  let alvo=null, modo='dia', ambiente=null, emissao=null;

  function pagina(h,titulo,html){
    const links=[['percurso','Percurso mental'],['mapa','Mapa da memória'],['passeio','Passear'],['revisar','Revisar']];
    app.innerHTML=`<section class="band"><div class="wrap vj fu pc">
      <nav class="vj-links" aria-label="Palácio mental">${links.map(([k,t])=>`<a href="#${k}"${k===h?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
      <h1>${titulo}</h1>${html}<p role="status" id="pc-aviso"></p></div></section>`;
  }
  const aviso=t=>{const a=$('#pc-aviso');if(a)a.textContent=t;};
  /** Grava e avisa. Falso também quando a tela ou o progresso já mudaram. */
  async function alterar(fn,ok){
    const e=estado(),a=$('#pc-aviso');
    fn(e.percurso||=C.vazio());
    const salvo=await save();
    if(!a.isConnected||e!==estado()) return false;
    a.textContent=salvo?ok:erroSalvar;
    return salvo;
  }

  /* ---------- voz do aparelho ---------- */
  function parar(){
    if(!emissao) return;
    emissao=null;
    speechSynthesis.cancel();
  }
  const vozLocal=lingua=>window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===lingua);
  function narrar(falas){
    parar();
    const fila=falas.map(([texto,lingua])=>[texto,vozLocal(lingua)]).filter(([,voz])=>voz);
    if(!fila.length) return aviso('Sem voz local neste aparelho. Leia o percurso na tela.');
    const proxima=()=>{
      const item=fila.shift();
      if(!item){emissao=null;return aviso('Fim do percurso. Agora tente reconstruir.');}
      const u=emissao=new SpeechSynthesisUtterance(item[0]);
      u.voice=item[1];u.lang=item[1].lang;u.rate=.9;
      u.onend=()=>{if(emissao===u)proxima();};
      u.onerror=()=>{if(emissao===u){emissao=null;aviso('Não foi possível reproduzir. Leia o percurso na tela.');}};
      speechSynthesis.speak(u);
    };
    aviso('Reproduzindo…');
    proxima();
  }

  /* ---------- percurso ---------- */
  const chaveAtual=()=>alvo?`${modo}-${alvo}`:'ambientes';
  const feitaEm=k=>{
    const f=dados().feitos[k];
    return f?`Última reconstrução em ${dataBR(f.data)}, ${f.erros?`com ${f.erros} fora do lugar na primeira tentativa`:'certa de primeira'}.`:'';
  };
  function percurso(){
    const {aulas,ambientes}=curso(), dias=[...new Set(aulas.map(a=>a.dia))];
    if(alvo===null) alvo=aulas.filter(a=>estado().aulas[a.id]?.status==='concluido').at(-1)?.dia||dias[0];
    pagina('percurso','Percurso mental',`<p>Observe o caminho, feche os olhos e refaça-o. Depois reconstrua a ordem sem olhar.</p>
      <label>Percurso <select id="pc-alvo"><option value="0">Os ${ambientes.length} ambientes do palácio</option>${dias.map(d=>`<option value="${d}">Dia ${d} · ${esc(ambientes[aulas.find(a=>a.dia===d).semana-1].nome)}</option>`).join('')}</select></label>
      <div id="pc-corpo"></div>`);
    const sel=$('#pc-alvo');
    sel.value=alvo;
    sel.onchange=()=>{alvo=+sel.value;aviso('');observar();};
    observar();
  }

  function observar(){
    parar();
    const lista=C.pontos(curso(),chaveAtual()), notas=dados().associacoes, corpo=$('#pc-corpo');
    corpo.innerHTML=`${alvo?roomSVG(alvo):''}
      <ol class="vj-lista" id="pc-pontos">${lista.map((x,i)=>x.aula
        ?`<li><b>${i+1}. ${esc(x.nome)}</b><a href="#aula-${x.aula.num}">${esc(x.aula.titulo)}</a><span>${esc(notas[x.aula.id]||x.aula.ancoras?.[0]||'')}</span></li>`
        :`<li>${P.sala.miniSVG(x.env,1)}<b>${i+1}. ${esc(x.nome)}</b><span>${x.env.locais.map(esc).join(', ')}</span></li>`).join('')}</ol>
      ${alvo?`<fieldset><legend>O que reconstruir</legend>
        <label><input type="radio" name="pc-modo" value="dia"${modo==='dia'?' checked':''}> A ordem dos móveis</label>
        <label><input type="radio" name="pc-modo" value="aulas"${modo==='aulas'?' checked':''}> O móvel de cada aula</label></fieldset>`:''}
      <p id="pc-feita">${feitaEm(chaveAtual())}</p>
      <div class="row"><button type="button" class="btn honey" id="pc-comecar">Reconstruir de memória</button>
        <button type="button" class="btn ghost" id="pc-ouvir">Ouvir o percurso</button>
        <button type="button" class="btn ghost" id="pc-parar">Parar a voz</button></div>
      ${alvo?`<details><summary>Minhas associações</summary><form id="pc-notas">
        <p>Ligue cada móvel a uma pessoa, um lugar ou uma cena sua. Fica só no seu progresso.</p>
        ${lista.map(x=>`<label>${esc(x.nome)} · ${esc(x.aula.titulo)}<textarea rows="2" maxlength="${C.MAX}" data-aula="${x.aula.id}">${esc(notas[x.aula.id]||'')}</textarea></label>`).join('')}
        <button class="btn">Salvar associações</button></form></details>`:''}`;
    for(const r of corpo.querySelectorAll('[name=pc-modo]')) r.onchange=()=>{modo=r.value;$('#pc-feita').textContent=feitaEm(chaveAtual());};
    $('#pc-comecar').onclick=()=>reconstruir(lista);
    $('#pc-ouvir').onclick=()=>narrar(lista.flatMap((x,i)=>x.aula
      ?[[`Ponto ${i+1}. ${x.nome}. ${notas[x.aula.id]||''}`,'pt'],[x.aula.exemplos[0],'it']]
      :[[`Ambiente ${i+1}.`,'pt'],[x.nome,'it'],[x.env.locais.join(', '),'pt']]));
    $('#pc-parar').onclick=()=>{parar();aviso('');};
    if(alvo) $('#pc-notas').onsubmit=async ev=>{
      ev.preventDefault();
      const campos=[...ev.target.querySelectorAll('textarea')];
      if(await alterar(p=>{for(const c of campos) C.associar(p,c.dataset.aula,c.value);},'Associações salvas.')&&corpo.contains(ev.target)){
        observar();$('#pc-notas').closest('details').open=true;$('#pc-notas button').focus();
      }
    };
  }

  function reconstruir(lista){
    parar();aviso('');
    const chave=chaveAtual(), porAula=chave.startsWith('aulas-'), n=lista.length, notas=dados().associacoes, corpo=$('#pc-corpo');
    const certo=porAula?C.embaralhar(n):lista.map((_,i)=>i);   // que ponto cabe em cada lugar
    const banco=C.embaralhar(n), resposta=Array(n).fill(null), fixos=new Set();
    let foco=0, erros=null;
    corpo.innerHTML=`<h2 id="pc-titulo" tabindex="-1">${porAula?'Em que móvel está cada aula?':alvo?'Qual é a ordem dos móveis?':'Qual é a ordem dos ambientes?'}</h2>
      <p>Escolha uma opção para preencher o lugar marcado. Toque num lugar para mudar a marca ou esvaziá-lo.</p>
      <ol class="vj-lista" id="pc-lugares"></ol><h3>Opções</h3><div class="vj-lista" id="pc-banco"></div>
      <div class="row"><button type="button" class="btn honey" id="pc-conferir">Conferir</button>
        <button type="button" class="btn ghost" id="pc-ver">Ver o percurso</button></div>`;
    const rotulo=i=>{
      if(!porAula) return `${i+1}º lugar`;
      const a=lista[certo[i]].aula;
      return a.titulo+(notas[a.id]?` · ${notas[a.id]}`:'');
    };
    function desenhar(){
      $('#pc-lugares').innerHTML=resposta.map((r,i)=>`<li><span>${esc(rotulo(i))}</span>
        <button type="button" class="btn ghost" data-lugar="${i}" aria-pressed="${i===foco}"${fixos.has(i)?' disabled':''} aria-label="${esc(rotulo(i))}: ${r===null?'vazio':esc(lista[r].nome)+(fixos.has(i)?', certo':', toque para esvaziar')}">${r===null?(i===foco?'Escolha abaixo':'Vazio'):esc(lista[r].nome)+(fixos.has(i)?' ✓':'')}</button></li>`).join('');
      $('#pc-banco').innerHTML=banco.filter(x=>!resposta.includes(x)).map(x=>`<button type="button" data-opcao="${x}">${P.sala.miniSVG(lista[x].env,1,lista[x].aula?.ponto)}<b>${esc(lista[x].nome)}</b></button>`).join('')||'<p>Tudo no lugar. Confira a sequência.</p>';
      $('#pc-conferir').disabled=resposta.includes(null);
    }
    // redesenhar tira o foco do teclado: ele volta para o próximo passo
    const focar=s=>($(s)||$('#pc-conferir')).focus({preventScroll:true});
    const vago=()=>resposta.indexOf(null);
    $('#pc-banco').onclick=ev=>{
      const b=ev.target.closest('[data-opcao]');
      if(!b) return;
      const x=+b.dataset.opcao, i=foco;
      resposta[i]=x;foco=vago();
      desenhar();focar('[data-opcao]');
      aviso(`${lista[x].nome} em: ${rotulo(i)}.`);
    };
    $('#pc-lugares').onclick=ev=>{
      const b=ev.target.closest('[data-lugar]');
      if(!b) return;
      foco=+b.dataset.lugar;
      const saiu=resposta[foco];resposta[foco]=null;
      desenhar();focar(saiu===null?`[data-lugar="${foco}"]`:`[data-opcao="${saiu}"]`);
      aviso(`Lugar marcado: ${rotulo(foco)}.`);
    };
    $('#pc-ver').onclick=()=>{aviso('');observar();$('#pc-comecar').focus();};
    $('#pc-conferir').onclick=()=>{
      const fora=C.diferencas(certo,resposta);
      erros??=fora.length;
      if(!fora.length) return concluir(lista,chave,erros);
      resposta.forEach((_,i)=>{if(fora.includes(i))resposta[i]=null;else fixos.add(i);});
      foco=vago();
      desenhar();focar('[data-opcao]');
      aviso(`${n-fora.length} de ${n} no lugar certo. Tente de novo os que ficaram vazios.`);
    };
    desenhar();
    $('#pc-titulo').focus();
  }

  function concluir(lista,chave,erros){
    const corpo=$('#pc-corpo'), estudado=lista.some(x=>x.aula&&estado().aulas[x.aula.id]?.status==='concluido');
    corpo.innerHTML=`<h2 id="pc-titulo" tabindex="-1">Percurso reconstruído</h2>
      <p>${erros?`${erros} fora do lugar na primeira tentativa.`:'Tudo certo de primeira.'} Agora tente dizer em italiano uma frase em cada ponto.</p>
      <p>Lembrar o lugar não altera a agenda de revisão das aulas.</p>
      <ol class="vj-lista">${lista.map((x,i)=>`<li><b>${i+1}. ${esc(x.nome)}</b>${x.aula?`<a href="#aula-${x.aula.num}">${esc(x.aula.titulo)}</a>`:''}</li>`).join('')}</ol>
      <div class="row">${estudado?`<a class="btn honey" href="#passeio-dia-${alvo}">Lembrar as regras</a>`:''}
        <button type="button" class="btn ghost" id="pc-outra">Fazer outro percurso</button></div>`;
    $('#pc-outra').onclick=()=>{aviso('');observar();$('#pc-alvo').focus();};
    $('#pc-titulo').focus();
    alterar(p=>{
      const dia=today(), f=estado().fluencia ||= P.fluencia.vazio();
      if (!f.dias.includes(dia)) f.dias.push(dia);
      C.registrar(p,chave,dia,erros);
    },'Reconstrução salva.');
  }

  /* ---------- mapa ---------- */
  const NIVEL=n=>n==='vazia'?'a estudar':P.forca.NOME[n];
  function mapa(){
    const areas=C.mapa(curso(),estado(),forcaDe), fracas=areas.reduce((n,a)=>n+a.fracas.length,0), feitas=areas.reduce((n,a)=>n+a.feitas,0);
    if(ambiente===null) ambiente=areas.slice().sort((a,b)=>b.fracas.length-a.fracas.length)[0].env.n;
    pagina('mapa','Mapa da memória',`<p>${!feitas?'Conclua uma aula para o mapa ganhar cor.':fracas?`${fracas} de ${feitas} ${feitas===1?'aula concluída':'aulas concluídas'} ${fracas===1?'está desbotando':'estão desbotando'}. A cor volta quando você revisa.`:'Nenhuma aula desbotando agora.'}</p>
      ${fracas?'<p><a class="btn honey" href="#revisar">Revisar agora</a></p>':''}
      <p>A cor vem da agenda de revisão. Não é nota nem nível de italiano.</p>
      <h2>Ambientes</h2><div class="vj-lista" id="pc-ambientes">${areas.map(a=>`<button type="button" data-ambiente="${a.env.n}">${P.sala.miniSVG(a.env,a.feitas?a.aulas.reduce((s,x)=>s+x.brilho,0)/a.feitas:0)}<b>${a.env.n}. ${esc(a.env.nome)}</b><span>${a.feitas?`${a.fracas.length} desbotando de ${a.feitas} concluídas`:'Nenhuma aula concluída'}</span></button>`).join('')}</div>
      <div id="pc-detalhe"></div>`);
    function detalhar(){
      const a=areas.find(x=>x.env.n===ambiente), dias=[...new Set(a.aulas.map(x=>x.aula.dia))];
      for(const b of app.querySelectorAll('[data-ambiente]')) b.setAttribute('aria-pressed',+b.dataset.ambiente===ambiente);
      $('#pc-detalhe').innerHTML=`<h2 id="pc-titulo" tabindex="-1">${esc(a.env.nome)}</h2>
        ${a.fracas.length?`<h3>Comece por aqui</h3><div class="vj-lista" id="pc-fracas">${a.fracas.slice(0,5).map(({aula})=>`<a href="#aula-${aula.num}"><b>${esc(aula.titulo)}</b><span>${esc(aula.movel)} · Dia ${aula.dia}</span>${dados().associacoes[aula.id]?`<span>${esc(dados().associacoes[aula.id])}</span>`:''}</a>`).join('')}</div>`:''}
        ${dias.map(d=>{
          const xs=a.aulas.filter(x=>x.aula.dia===d);
          return `<h3>Dia ${d}</h3><div class="lessons">${xs.map(x=>`<a class="lcard" data-nivel="${x.nivel}" href="#aula-${x.aula.num}">${P.sala.miniSVG(a.env,x.brilho,x.aula.ponto)}<span class="n">${esc(x.aula.movel)}</span><b>${esc(x.aula.titulo)}</b><span class="status">${x.nivel==='apagando'?'↻ ':''}${NIVEL(x.nivel)}</span></a>`).join('')}</div>
            <div class="row"><button type="button" class="btn ghost" data-refazer="${d}">Reconstruir o Dia ${d}</button>${xs.some(x=>x.nivel!=='vazia')?`<a class="btn ghost" href="#passeio-dia-${d}">Passear pelo Dia ${d}</a>`:''}</div>`;
        }).join('')}`;
    }
    $('#pc-ambientes').onclick=ev=>{
      const b=ev.target.closest('[data-ambiente]');
      if(!b) return;
      ambiente=+b.dataset.ambiente;
      detalhar();$('#pc-titulo').focus();
    };
    $('#pc-detalhe').onclick=ev=>{
      const b=ev.target.closest('[data-refazer]');
      if(b){alvo=+b.dataset.refazer;location.hash='percurso';}
    };
    detalhar();
  }

  return {tela:h=>h==='mapa'?mapa():percurso(),sair:parar};
};
