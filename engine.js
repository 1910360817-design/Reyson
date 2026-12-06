const WasteEngine = (() => {
  const search = typeof module === 'undefined' ? WasteRetrieval : require('./retrieval.js');
  const material=typeof module==='undefined'?WasteMaterial:require('./material.js');
  const focus=typeof module==='undefined'?WasteFocus:require('./focus.js');
  const select = (id,method) => ({kind:'item',id,method});
  const choice = (prompt,ids) => ({kind:'choice',prompt,ids});
  const dirty = /浸油|油浸|沾油|油污|油渍|油透|油浸透|油腻|沾.*油|沾.*汤汁|浸透/;
  const clean = /干净|洁净|未污染|无污染|无油|(?:未|没|没有|不)(?:有)?(?:被)?(?:沾|染|浸)(?:上|到)?(?:油|污)/;
  const paper = /纸(?:箱|盒|板)|快递盒|披萨盒|披萨包装盒/;
  const intact = /没有破损|未破损|未破碎|无破损|没碎|未碎|没有鼓包|未鼓包/g;
  function classify(input) {
    const raw=String(input??'').trim();
    const text=focus.normalize(search.normalize(raw));
    if (!text) return {kind:'empty'};
    if (/实验室|实验废|试剂|医疗|医用针|针头|培养皿|医院|感染性|装修|建筑垃圾|工业废/.test(text)) return {kind:'scope'};
    if (/(电池|充电宝|灯管|灯泡|荧光灯|节能灯|含汞|水银|体温计)/.test(text) &&
        /漏液|泄漏|鼓包|打碎|破碎|破损|摔碎|破裂|碎了|碎裂|漏出来/.test(text.replace(intact,''))) return {kind:'incident'};
    if (/[、+＋\n]|以及|还有|连同|和|与/.test(raw)) return {kind:'multi'};
    const target=focus.resolve(text);
    if(target)return target;
    const hits=search.matches(text);
    const distinct=[...new Set(hits.map(hit=>hit.id))];
    if (distinct.length>1) return {kind:'multi'};
    if (/不清楚|不知道|不确定|看不清|分不清/.test(text) && /电池/.test(text)) {
      return choice('先核对电池外壳上的类型。无法确认时请咨询收集点。',['aa','button','recharge']);
    }
    if (paper.test(text) && !/牛奶|利乐|饮料|药品|药盒/.test(text)) {
      const oilFree=text.replace(/(?:未|没|没有|不)(?:有)?(?:被)?(?:沾|染|浸)(?:上|到)?(?:油|污)(?:污|渍)?/g,'');
      if (dirty.test(oilFree)) return select('dirty','纸质包装的污染状态');
      if (clean.test(text)) return select('box','纸质包装的洁净状态');
      return choice('纸盒的材质和使用状态是什么？',['box','dirty','milk']);
    }
    const byUse=material.rules(text);
    if(byUse && (!distinct.length || byUse.route==='residual' || distinct[0]==='sheet')) return byUse;
    if (distinct.length===1) return select(distinct[0],'名称或别名匹配');
    const general=material.describe(text);
    if(general)return general;
    const candidates=search.nearest(text);
    if (/电池/.test(text)) {
      if (/五号|七号|5号|7号/.test(text)) return choice('尺寸相同的电池也可能采用不同体系，请根据外壳标识选择。',['aa','recharge']);
      const specific = candidates.filter(c=>c.id==='button' || c.id==='recharge' || c.id==='aa');
      if (text.replace(/怎么扔|怎么投|哪里扔|用完的|废旧的|干电池|普通|一次性|废|旧|电池/g,'').length<=1 || !specific.length) {
        return choice('电池属于哪一类？请核对外壳标识。',['aa','button','recharge']);
      }
    }
    if (/骨头|骨骼/.test(text)) return choice('这是细小的鱼骨，还是大块硬骨？',['fish','bone']);
    if (/灯泡|灯管/.test(text)) return choice('能确认是荧光灯管或节能灯吗？其他灯具请查询投放点指引。',['tube']);
    if(/充电宝|移动电源/.test(text))return {kind:'inferred',route:'electronics',method:'含电池的电子产品',prep:'整机交电子产品回收点，勿拆解。'};
    if(/(?:瓶|盒|杯|袋|容器)(?:子)?$/.test(text) && /纸塑|复合|不清楚/.test(text)) return {kind:'unknown'};
    const data=typeof module==='undefined'?WasteData:require('./data.js');
    const near=candidates[0] && data.items.find(i=>i.id===candidates[0].id);
    const typo=near && [near.name,...near.aliases].some(name=>name.length===text.length && name.length>=3 &&
      [...text].filter((c,i)=>c!==name[i]).length===1);
    if(typo)return {kind:'suggest',ids:candidates.map(c=>c.id)};
    const inferred=material.infer(text);
    if(inferred)return inferred;
    if(/小盒子|杯子|袋子|奶茶杯|包装盒/.test(text))return {kind:'unknown'};
    if (text.length<2 || !candidates.length) return {kind:'unknown'};
    return {kind:'suggest',ids:candidates.map(c=>c.id)};
  }
  return {classify};
})();
if (typeof module !== 'undefined') module.exports=WasteEngine;
