(function(root, criar){
  if (typeof module==='object' && module.exports)
    module.exports=criar(require('./fluencia.js'),require('./portuliano.js'),require('./tempo.js'));
  else root.Palacio.evolucao=criar(root.Palacio.fluencia,root.Palacio.portuliano,root.Palacio.tempo);
})(globalThis,function(F,portuliano,tempo){
  const iso=data=>data.toISOString().slice(0,10);
  const deslocar=(dia,n)=>iso(new Date(Date.parse(dia+'T12:00Z')+n*86400000));
  const mesAnterior=mes=>deslocar(mes+'-01',-1).slice(0,7);
  function comparar(e,mes,hoje){
    const [ano,m]=mes.split('-').map(Number);
    const fim=mes===hoje.slice(0,7)?hoje:iso(new Date(Date.UTC(ano,m,0)));
    const anterior=deslocar(mes+'-01',-1);
    const n=Math.min(Number(fim.slice(8)),Number(anterior.slice(8)));
    return {
      completo:F.periodo(e,fim,Number(fim.slice(8))),
      atual:F.periodo(e,deslocar(mes+'-01',n-1),n),
      anterior:F.periodo(e,deslocar(anterior.slice(0,7)+'-01',n-1),n)
    };
  }
  // Uma ocorrência por dia, mesmo quando uma palavra aparece várias vezes.
  function recorrentes(e,dias){
    const grupos=new Map();
    for(const dia of dias){
      const entrada=e.fluencia?.diario[dia];
      if (!entrada) continue;
      for(const dica of portuliano.verificar(entrada,Infinity)){
        const chave=dica.trecho.toLowerCase();
        const g=grupos.get(chave)||{trecho:chave,sugestao:dica.sugestao,dias:new Set()};
        g.dias.add(dia); grupos.set(chave,g);
      }
    }
    return [...grupos.values()].map(g=>({...g,dias:g.dias.size})).filter(g=>g.dias>=2)
      .sort((a,b)=>b.dias-a.dias).slice(0,8);
  }
  function erros(e,dias,aulas){
    const grupos=new Map(), datas=new Set(dias);
    const questoes=new Map(aulas.flatMap(a=>[...(a.exercicios||[]),...(a.paradas||[])].map(q=>[q.id,{a,q}])));
    for(const x of e.eventos){
      if (x.k!=='tentativa'||x.ok!==false||x.contestada||x.assist||x.n!==1) continue;
      const item=questoes.get(x.q);
      if(!item || (x.v!=null && item.q.v!=null && item.q.v!==x.v)) continue;
      const dia=tempo.diaLocal(x.t);
      if (!datas.has(dia)) continue;
      const g=grupos.get(x.q)||{aula:item.a,dias:new Set()};
      g.dias.add(dia); grupos.set(x.q,g);
    }
    const porAula=new Map();
    for (const {aula,dias} of grupos.values()) if (dias.size>=2) {
      const g=porAula.get(aula.id)||{num:aula.num,titulo:aula.titulo,questoes:0};
      g.questoes++; porAula.set(aula.id,g);
    }
    return [...porAula.values()].sort((a,b)=>b.questoes-a.questoes||a.num-b.num).slice(0,5);
  }
  const sintese=p=>({inicio:p.dias[0],fim:p.dias.at(-1),diasAtivos:p.ativos.size,aulas:p.aulas,
    minutosDeEscuta:Math.round(p.escuta/60),acertosSemAjuda:p.certas,tentativasSemAjuda:p.total});
  function memoria(e,hoje,aulas,avaliacoes,op){
    const dados={};
    if (op.avaliacoes) dados.avaliacoesExternasNaoVerificadas=avaliacoes.slice(-5).map(({dados:d})=>({
      resumo:(d.resumo||'').slice(0,240),recomendacoes:(d.recomendacoes||[]).slice(0,2)
    }));
    if(op.metricas||op.erros){
      const atual=F.periodo(e,hoje,30);
      if(op.erros) dados.questoesComErrosEmDiasDistintos=erros(e,atual.dias,aulas);
      if(op.metricas) dados.periodos=[sintese(atual),sintese(F.periodo(e,deslocar(hoje,-30),30))];
    }
    return dados;
  }
  return {comparar,mesAnterior,recorrentes,erros,memoria};
});
