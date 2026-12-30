/* Palácio do Italiano — percurso: reconstruir de memória a ordem dos ambientes e dos móveis.
   Funções puras. Nada aqui muda cartão FSRS, datas de revisão ou nota: lembrar um lugar não prova a regra da aula. */
(function(root,criar){
  if(typeof module==='object'&&module.exports) module.exports=criar();
  else root.Palacio.percurso=criar();
})(globalThis,function(){
  const MAX=180;
  const vazio=()=>({v:1,associacoes:{},feitos:{}});
  const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const dia=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
  /** associacoes: { idDaAula: texto }. feitos: { 'ambientes' | 'dia-N' | 'aulas-N': { data, erros } }, sempre a última reconstrução. */
  function valido(p){
    return obj(p)&&p.v===1&&obj(p.associacoes)&&obj(p.feitos)&&
      Object.entries(p.associacoes).every(([k,t])=>/^[1-9]\d{0,3}$/.test(k)&&typeof t==='string'&&!!t.trim()&&t.length<=MAX)&&
      Object.entries(p.feitos).every(([k,x])=>/^(ambientes|(dia|aulas)-[1-9]\d{0,2})$/.test(k)&&obj(x)&&dia(x.data)&&
        Number.isInteger(x.erros)&&x.erros>=0&&x.erros<=8);
  }

  const aulasDoDia=(curso,n)=>curso.aulas.filter(a=>a.dia===n).sort((a,b)=>a.ponto-b.ponto);
  /** Os pontos do percurso na ordem certa. chave: 'ambientes', 'dia-N' (ordem dos móveis) ou 'aulas-N' (móvel de cada aula). */
  function pontos(curso,chave){
    if(chave==='ambientes') return curso.ambientes.map(env=>({nome:env.nome,env}));
    return aulasDoDia(curso,+chave.split('-')[1]).map(aula=>({nome:aula.movel,env:curso.ambientes[aula.semana-1],aula}));
  }
  /** Índices de 0 a n-1 fora da ordem original, para a lista nunca entregar a resposta. */
  function embaralhar(n,sorteio=Math.random){
    const r=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){const j=Math.floor(sorteio()*(i+1));[r[i],r[j]]=[r[j],r[i]];}
    if(n>1&&r.every((x,i)=>x===i)) r.push(r.shift());
    return r;
  }
  /** Posições em que a resposta difere do esperado. */
  const diferencas=(certo,resposta)=>certo.flatMap((x,i)=>resposta[i]===x?[]:[i]);

  function associar(p,id,texto){
    const t=String(texto||'').trim().slice(0,MAX);
    if(t) p.associacoes[id]=t; else delete p.associacoes[id];
  }
  const registrar=(p,chave,data,erros)=>{p.feitos[chave]={data,erros};};

  /** Como a aula aparece no mapa. Concluída sem cartão conta como firme, igual ao cômodo. */
  function memoria(estado,aula,forcaDe){
    if(estado.aulas[aula.id]?.status!=='concluido') return {nivel:'vazia',brilho:0};
    const f=forcaDe(aula.id);
    return f.nivel==='vazia'?{nivel:'firme',brilho:.8}:f;
  }
  /** Por ambiente: aulas com a memória, quantas foram feitas e as enfraquecidas, da mais apagada para a menos. */
  function mapa(curso,estado,forcaDe){
    return curso.ambientes.map(env=>{
      const aulas=curso.aulas.filter(a=>a.semana===env.n).map(aula=>({aula,...memoria(estado,aula,forcaDe)}));
      const fracas=aulas.filter(x=>x.nivel==='apagando').sort((a,b)=>a.brilho-b.brilho||a.aula.id-b.aula.id);
      return {env,aulas,feitas:aulas.filter(x=>x.nivel!=='vazia').length,fracas};
    });
  }
  return {MAX,vazio,valido,pontos,embaralhar,diferencas,associar,registrar,memoria,mapa};
});
