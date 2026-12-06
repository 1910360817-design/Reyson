(() => {
  const {categories,routes,items}=WasteData;
  const byId=new Map(items.map(item=>[item.id,item]));
  const get=id=>document.getElementById(id);
  let filter='all';
  function element(tag,text,style) {
    const node=document.createElement(tag);
    if(text) node.textContent=text;
    if(style) node.className=style;
    return node;
  }
  function button(text,onClick,style) {
    const node=element('button',text,style);
    node.type='button';
    node.addEventListener('click',onClick);
    return node;
  }
  function view() {
    const name=location.hash.slice(1);
    const active=['search','atlas','method','lab','audit','quiz'].includes(name)?name:'search';
    for(const section of document.querySelectorAll('.view')) section.hidden=section.id!==active;
    for(const link of document.querySelectorAll('nav a')) {
      if(link.hash==='#'+active) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(active==='atlas') renderAtlas();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function renderAtlas() {
    const filters=get('filters');
    filters.replaceChildren();
    for(const id of ['all',...Object.keys(categories)]) {
      const label=id==='all'?'全部':categories[id].name;
      const node=button(label,()=>{filter=id;renderAtlas();get('filters').querySelector('[aria-pressed="true"]').focus();});
      node.setAttribute('aria-pressed',String(id===filter));
      filters.append(node);
    }
    const words=(get('atlasSearch').value||'').trim().split(/\s+/).map(WasteRetrieval.normalize);
    const collection=items.filter(item=>{
      if(filter!=='all' && item.cat!==filter)return false;
      const fields=[item.name,...item.aliases,categories[item.cat].name,...routes[item.route].slice(1,5),yields[item.route]];
      return words.every(w=>fields.some(f=>WasteRetrieval.normalize(f).includes(w)));
    });
    get('atlasCount').textContent='共 '+collection.length+' 种物品';
    const cards=get('cards');
    cards.replaceChildren();
    if(!collection.length){
      cards.append(button('在分类查询中分析这个描述',()=>{
        const query=get('atlasSearch').value;
        location.hash='search';
        window.addEventListener('hashchange',()=>{get('term').value=query;render(WasteEngine.classify(query));},{once:true});
      },'secondary'));
    }
    for(const item of collection) {
      const node=button('',()=>{
        if(location.hash!=='#search') {
          location.hash='search';
          window.addEventListener('hashchange',()=>showFromAtlas(item),{once:true});
        } else showFromAtlas(item);
      },'atlas-card '+item.cat);
      node.append(element('b',item.name),element('span',categories[item.cat].name+' · '+routes[item.route][1]));
      cards.append(node);
    }
  }
  function showFromAtlas(item) {
    get('term').value=item.name;
    render({kind:'item',id:item.id,method:'图鉴条目'});
  }
  const yields={
    paper:'纸纤维可制成再生纸和包装纸板',
    plastic:'塑料可加工成再生颗粒',
    glass:'碎玻璃可回炉制造新瓶罐',
    metal:'废金属可熔炼成新的金属原料',
    carton:'复合包装可分离出纸纤维',
    textile:'优先再穿用，旧织物可回收纤维',
    electronics:'专业拆解可分选出金属和塑料',
    organics:'有机质可转化为沼气或堆肥',
    battery:'专业分选后可回收部分金属',
    controlled:'优先控制污染，交专业单位处置',
    residual:'材料回收受限，优先减少混投'
  };
  function drawItem(card,result,query) {
    const item=result.kind==='inferred'?{name:query,cat:routes[result.route][0],route:result.route,prep:result.prep}:byId.get(result.id);
    const [cat,routeName,start,middle,end,note]=routes[item.route];
    const panel=element('section','','resource');
    const uncertain=item.route==='controlled'||item.route==='residual';
    panel.append(element('div',uncertain?'资源化利用评估 · '+routeName:'资源化利用 · '+routeName,'eyebrow'));
    const inert=cat==='other'&&/陶瓷|瓷质|碎瓷|瓷制|瓷碗|砂锅/.test(query+item.name);
    const fuel=item.route==='residual'&&!inert&&/纸|垃圾袋|薄膜|塑料袋|湿巾|包装袋|纸巾/.test(query+item.name);
    const headline=fuel?'可燃部分可在合适设施中回收热能':yields[item.route];
    panel.append(element('h2',inert?'陶瓷难以回炉，完整器具优先再用':headline));
    const path=element('ol','','journey');
    for(const step of (fuel?['分类收运','集中焚烧','余热供热或发电']:[start,middle,end]))path.append(element('li',step));
    panel.append(path,element('p',fuel?'适用于配备余热利用系统的焚烧设施。实际去向取决于当地收运和处理条件。':inert?'破碎陶瓷按当地要求处置，混入废玻璃会影响回炉质量。':note));
    const foot=element('div','','disposal '+cat);
    foot.append(element('b',item.name),element('span',categories[cat].name,'tag'),element('p',item.prep),element('small','判断依据 · '+result.method));
    const key=inert?'inert':fuel?'energy':item.route;
    const info=element('section','','explain');
    const titles=['处理原理','产物与用途','影响利用的条件'];
    const paragraphs=[...WasteProcess[key]];
    if(item.id==='coffee')paragraphs[0]='咖啡渣里的可降解有机物可以与其他易腐垃圾一起集中处理。'+paragraphs[0];
    if(item.id==='med')paragraphs[1]='过期药品的重点是控制活性成分进入环境的风险。即使外包装含纸或塑料，也应按指定回收渠道的要求交回。';
    if(item.id==='can')paragraphs[0]='易拉罐可能使用铝或钢，区分它们是再生的第一步。'+paragraphs[0];
    paragraphs.forEach((paragraph,index)=>{
      const block=element('div');block.append(element('h3',titles[index]),element('p',paragraph));info.append(block);
    });
    const refs={
      organics:['厌氧消化与沼气利用','https://www.epa.gov/agstar/how-does-anaerobic-digestion-work'],
      carton:['复合包装的材料分离','https://www.tetrapak.com/zh-cn/insights/cases-articles/improve-the-value-of-recycling'],
      energy:['生活垃圾焚烧余热利用','https://www.epa.gov/smm/energy-recovery-combustion-municipal-solid-waste-msw']
    };
    const [label,href]=refs[key]||['垃圾分类与处理依据','#method'];
    const link=element('a',label,'ref');link.href=href;
    if(href.startsWith('https:')){link.target='_blank';link.rel='noopener';}
    foot.append(link);
    card.append(panel,foot,info,window.actionGuide(item));
  }
  const optionsByMaterial=[
    ['干净纸张','paper'],['金属制品','metal'],['玻璃制品','glass'],['硬塑料容器','plastic'],
    ['食物残余','organics'],['干净织物','textile'],['电子产品','electronics'],['污染纸巾或薄袋','residual'],['废药品或含汞物品','controlled']
  ];
  function alternatives(card,query){
    const box=element('div','','decision');
    box.append(element('h2','待核实物品 · '+query),element('p','暂缓投放。选择符合实物的特征，即可查看对应的资源化路径。'));
    const grid=element('div','','choices');
    for(const [label,route] of optionsByMaterial){
      const [cat,,, ,product]=routes[route];
      const btn=button('',()=>replace(card,{kind:'inferred',route,method:'已确认 · '+label,prep:'按所选特征对应的类别交指定收集点。'},query));
      btn.append(element('b',label+' · '+categories[cat].name),element('span',product));grid.append(btn);
    }
    box.append(grid);
    const f=element('form'),input=element('input');
    input.placeholder='也可以补充用途或材质，如“铁皮做的”';input.required=true;input.setAttribute('aria-label','补充用途或材质');
    f.append(input,element('button','补充判断','primary'));box.append(f);
    f.addEventListener('submit',e=>{e.preventDefault();const extra=input.value.trim();if(!extra)return;
      const next=WasteEngine.classify(query+'，'+extra);
      if(next.kind==='unknown'||next.kind==='multi'||next.kind==='empty'){
        box.querySelector('p').textContent='仍缺少可靠的分类依据。可对照下方材质选择，成分不明时请交现场人员核实。';
      }else replace(card,next,query);
    });
    card.append(box);
  }
  function replace(card,result,query){
    card.replaceChildren();
    if(result.kind==='item'||result.kind==='inferred')drawItem(card,result,query);
    else if(result.ids){
      const choice=result.kind==='choice';
      const box=element('div','','decision');
      box.append(element('h2',choice?'按条件分类 · '+query:'相似物品分类参考 · '+query),element('p',result.prompt||'请核对名称，确认后查看完整利用路径。'));
      const grid=element('div','','choices');
      for(const id of result.ids){
        const item=byId.get(id);
        const b=button('',()=>replace(card,{kind:'item',id,method:'已确认具体物品'},query));
        b.append(element('b',item.name+' · '+categories[item.cat].name),element('span',yields[item.route]));grid.append(b);
      }
      box.append(grid,button('按材质继续判断',()=>replace(card,{kind:'unknown'},query),'secondary'));card.append(box);
    }else if(result.kind==='scope'||result.kind==='incident'){
      const box=element('div','','decision');
      box.append(element('h2',result.kind==='scope'?'专项管理 · 非普通生活垃圾':'异常状态 · 暂缓投放'),
        element('p','资源化利用须由专业单位评估。请联系现场管理人员，按专门流程交接。'));card.append(box);
    }else if(!query)card.append(element('p','请先输入物品名称或描述。','decision'));
    else alternatives(card,query);
  }
  function render(result){
    const out=get('result'),raw=get('term').value.trim();
    const parts=raw.split(/(?:以及|还有|连同|和|与|[、+＋,，;；\n])/).map(t=>t.trim()).filter(Boolean);
    const separated=parts.length>1 && !['scope','incident'].includes(result.kind) &&
      (result.kind==='multi'||parts.every(s=>['item','inferred','choice'].includes(WasteEngine.classify(s).kind)));
    out.replaceChildren();
    if(separated)out.append(element('h2','分项结果 · 共 '+parts.length+' 件','batch'));
    const display=(q,r)=>{
      const card=element('article','','output');replace(card,r,q);out.append(card);
    };
    if(separated)for(const q of parts)display(q,WasteEngine.classify(q));
    else if(result.kind==='multi'){
      const ids=new Set(WasteRetrieval.matches(WasteRetrieval.normalize(raw)).map(h=>h.id));
      if(ids.size>1)for(const id of ids)display(byId.get(id).name,{kind:'item',id,method:'从多件物品中识别'});
      else display(raw,{kind:'unknown'});
    }else display(raw,result);
    out.focus({preventScroll:true});
    out.scrollIntoView({behavior:'instant',block:'start'});
  }
  for(const [id,cat] of Object.entries(categories)) {
    const node=button('',()=>{filter=id;location.hash='atlas';},'cat-card '+id);
    const heading=element('b');
    heading.append(element('i','','dot'),document.createTextNode(cat.name));
    node.append(heading,element('span',cat.examples));
    get('categoryGrid').append(node);
  }
  get('form').addEventListener('submit',event=>{
    event.preventDefault();render(WasteEngine.classify(get('term').value));
  });
  for(const node of document.querySelectorAll('.examples button, .samples button')) node.addEventListener('click',()=>{
    get('term').value=node.dataset.query||node.textContent;get('form').requestSubmit();
  });
  get('atlasSearch').addEventListener('input',renderAtlas);
  window.addEventListener('hashchange',view);
  view();
})();
