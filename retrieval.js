/* 一条物品的全部名称构成一个文档。按文档频率估权，对每个叫法单独算余弦。 */
const WasteRetrieval = (() => {
  const data = typeof module === 'undefined' ? WasteData : require('./data.js');
  const normalize = text => String(text ?? '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
  function features(value) {
    const counts = new Map();
    const chars = Array.from(normalize(value));
    for (let length=1; length<=2; length++) {
      for (let i=0; i<=chars.length-length; i++) {
        const token=chars.slice(i,i+length).join('');
        counts.set(token,(counts.get(token)||0)+1);
      }
    }
    return counts;
  }
  const docs = data.items.map(item => ({item,names:[...new Set([item.name,...item.aliases].map(normalize))]}));
  const frequency = new Map();
  for (const {names} of docs) {
    const seen = new Set(names.flatMap(name=>[...features(name).keys()]));
    for (const token of seen) frequency.set(token,1+(frequency.get(token)||0));
  }
  function vector(value) {
    const weights=features(value);
    let length=0;
    for (const [token,tf] of weights) {
      const idf=1+Math.log((docs.length+1)/(1+(frequency.get(token)||0)));
      const weight=(1+Math.log(tf))*idf;
      weights.set(token,weight);
      length+=weight*weight;
    }
    return {weights,length:Math.sqrt(length)};
  }
  for (const doc of docs) doc.vectors=doc.names.map(vector);
  function cosine(a,b) {
    if (!a.length || !b.length) return 0;
    let product=0;
    for (const [token,weight] of a.weights) product+=weight*(b.weights.get(token)||0);
    return product/(a.length*b.length);
  }
  function nearest(query) {
    const v=vector(query);
    return docs.map(doc=>({id:doc.item.id,score:Math.max(...doc.vectors.map(alias=>cosine(v,alias)))}))
      .sort((a,b)=>b.score-a.score).filter(row=>row.score>=0.29).slice(0,3);
  }
  function matches(text) {
    const hits=[];
    for (const {item,names} of docs) {
      for (const name of names) {
        const start=text.indexOf(name);
        if(start>=0) hits.push({id:item.id,start,end:start+name.length,name});
      }
    }
    return hits.filter(hit=>!hits.some(longer=>longer.name.length>hit.name.length && longer.start<=hit.start && longer.end>=hit.end));
  }
  function classify(query) {
    const text=normalize(query);
    if (!text) return {kind:'empty'};
    const hits=matches(text);
    if (hits.length) return {kind:'item',id:hits[0].id,method:'名称或别名匹配'};
    const ids=nearest(text).map(row=>row.id);
    return ids.length ? {kind:'suggest',ids} : {kind:'unknown'};
  }
  return {normalize,nearest,matches,classify};
})();
if(typeof module!=='undefined') module.exports=WasteRetrieval;
