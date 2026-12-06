/* 材质与用途描述按典型处置路线分组。每组是字符朴素贝叶斯的一类。 */
const WasteMaterial = (() => {
  const profiles = [
    ['paper','普通书写或印刷用纸','纸张保持干燥，移去塑料封套。','作业纸 打印复印 办公白纸 演算草稿 考试试卷 会议讲义 练习本 书页 教材 课堂笔记 书写用纸 印刷传单 牛皮纸袋'],
    ['metal','金属制品','交金属回收渠道；如果是容器，请先倒空。','铁皮 铁制 铜制 铝制 金属 铝合金 不锈钢 铁罐 铜片 铝条 铁架 钢制 螺丝 铁丝 铁片'],
    ['glass','普通日用玻璃','轻放玻璃制品，容器先倒空，锋利碎片应包好并提示。','玻璃制 玻璃材质 透明玻璃 酒瓶 玻璃罐 玻璃杯 玻璃片 玻璃花瓶'],
    ['textile','普通干净织物','保持清洁干燥，完整衣物优先再用。','牛仔裤 旧衣服 棉布 衬衣 衬衫 外套 旧床单 毛衣 裤子 纺织物 围巾 旧衣物'],
    ['plastic','可单独回收的硬塑料制品','清空内容物后，按投放点指引回收。','硬塑料 塑料瓶 塑料水盆 塑料衣架 塑料收纳筐 宝特瓶 可乐瓶 矿泉水瓶 塑料保鲜盒'],
    ['organics','日常食物及普通果蔬残余','去掉袋子、标签等异物，再投放食物残余。','果肉 水果 果皮 果核 菜根 菜帮 菜梗 瓜皮 橘子 苹果 香蕉 西瓜 橙子 土豆 红薯 剩菜 剩饭 饭菜 食材残渣 面条 饼干 虾壳 面包 茶叶 豆腐'],
    ['residual','普通生活薄袋、卫生用品或难回收杂物','内容物单独分类，物品按其他垃圾投放。','垃圾袋 塑料薄膜 塑料袋 保鲜膜 防油纸 纸巾 湿巾 尿不湿 笔芯 牙刷 胶带 陶瓷 烟头 零食袋 包装薄袋 食品包装袋 一次性纸杯']
  ];
  function tokens(s) {
    const chars=Array.from(s);
    return chars.concat(chars.slice(1).map((c,i)=>chars[i]+c));
  }
  const vocabulary=new Set();
  const models=profiles.map(([route,label,prep,training])=>{
    const counts=new Map();let total=0;
    for(const phrase of training.split(' ')) for(const t of tokens(phrase)){
      counts.set(t,1+(counts.get(t)||0));vocabulary.add(t);total++;
    }
    return {route,label,prep,counts,total};
  });
  function inferred(route,label,prep){return {kind:'inferred',route,method:label,prep};}
  function match(route){const row=models.find(m=>m.route===route);return inferred(route,row.label,row.prep);}
  function rules(s){
    const positive=s.replace(/(?:没有|没|未|不)(?:有)?(?:被)?(?:沾|染|浸)(?:上|到|过)?油(?:污|渍)?|无油(?:污|渍)?/g,'');
    const oily=/油污|沾.{0,3}油|油浸|浸.{0,3}油|擦.{0,3}油|油渍|油腻/.test(positive);
    if(/纸|讲义|试卷/.test(s)&&oily)return inferred('residual','纸纤维受到明显油污污染','把食物与受油污污染的纸分开。');
    if(/垃圾.{0,8}(袋|兜)|(袋|兜).{0,6}垃圾|套.{0,6}桶.{0,8}(袋|兜)/.test(s))return inferred('residual','用于盛装生活垃圾的普通薄袋','将袋内物品分别分类，废弃袋体投其他垃圾。');
    if(/纸巾|卫生纸|热敏|票据纸|覆膜|淋膜|纸杯|纸盒|纸板|纸箱|药品|试剂/.test(s))return null;
    if(/(?:[ab][0-9]|办公|作业|复印|打印|草稿|演算|书写|空白|会议).{0,15}纸|纸.{0,12}(打印|复印|写字)|考试卷|试卷|讲义/.test(s))return match('paper');
    return null;
  }
  function infer(s){
    if(/杯子|奶茶杯|袋子|小盒子|包装盒/.test(s)&&!/(玻璃|金属|布|塑料|铝|不锈钢|铁皮|纸)/.test(s))return null;
    if(/电池|灯管|药品|药盒|油漆|水银|充电宝|电器|杀虫|腐蚀|农药|不明液体/.test(s))return null;
    if(/陶瓷|瓷制|瓷质/.test(s))return inferred('residual','陶瓷不能随普通玻璃回炉','妥善包住锐边，投其他垃圾。');
    if(/果肉|果蔬|蔬菜|瓜果|削.{0,5}皮|剥.{0,5}皮/.test(s)&&!/包|袋|刀|器|机器|工具|硬壳/.test(s))return match('organics');
    if(/纯棉|亚麻|棉布|牛仔布/.test(s)&&/衣|衫|裤|围巾|罩|套|帘|帽/.test(s)&&!/油污|沾油/.test(s))return match('textile');
    if(/塑料|树脂/.test(s)&&/薄膜|薄袋/.test(s))return match('residual');
    if(/硬塑料|聚丙烯|聚乙烯/.test(s)&&/盆|筐|架|桶|盒|瓶/.test(s)&&!/一次性|餐盒|油污/.test(s))return match('plastic');
    if(/玻璃/.test(s)&&/托盘|碟|瓶|罐|杯|花器|镇纸|摆件/.test(s))return match('glass');
    if(/黄铜|紫铜|铝制|铸铁|碳钢|铁皮|不锈钢|纯铝|铝合金|铜制|纯铜|铁制|金属制/.test(s))return match('metal');
    if(/玻璃材质|玻璃做的|玻璃制品/.test(s))return match('glass');
    const ts=tokens(s).filter(t=>vocabulary.has(t));
    const ranks=models.map(m=>{
      let value=0,overlap=0;
      for(const t of ts){value+=Math.log(((m.counts.get(t)||0)+0.5)/(m.total+0.5*vocabulary.size));if(t.length>1&&m.counts.has(t))overlap++;}
      return {m,value,overlap};
    }).sort((a,b)=>b.value-a.value);
    const [best,next]=ranks;
    return best.overlap && best.value-next.value>=2.7 ? match(best.m.route) : null;
  }
  function describe(s){
    if(/电池|灯泡|灯管|水银|药品|农药|化学品|油漆|不明液体|充电宝/.test(s))return null;
    if(/手机|平板电脑|电脑主机|耳机|键盘|鼠标|充电器|数据线|吹风机|路由器|音箱|照相机|数码相机|电子手表|智能手表|移动硬盘|电动牙刷|小家电|电子设备|显示器|打印机|电风扇|u盘|电饭煲|电热水壶/.test(s)&&!/壳|包装|保护膜|盒|套|纸/.test(s))return inferred('electronics','电子电器或配件','完整交给电子产品回收渠道。');
    if(/外卖袋|快递袋|泡面桶|方便面桶|一次性餐具|湿纸|卫生巾|烟蒂|牙线|塑料吸管|保鲜袋|包装膜|脏纸|防油纸|陶瓷|陶土|瓷器|瓷杯|瓷碗|碎瓷|陶罐/.test(s))return match('residual');
    if(/书籍|课本|笔记本纸|稿纸|文件纸|废纸|白纸|答题卡|答题卷|杂志|纸袋|纸质资料|纸质文件|宣传册|纸质书|^书$/.test(s)&&!/脏|污染|覆膜|油渍|防油|纸巾/.test(s))return match('paper');
    if(/饮料瓶|汽水瓶|雪碧瓶|可乐瓶|矿泉水空瓶|宝特瓶|塑料瓶|塑料盆|塑料凳|塑料椅|塑料筐|塑料玩具|塑料桶/.test(s)&&!/玻璃|金属|易拉罐/.test(s))return match('plastic');
    if(/铁锅|铝锅|铁罐|铜线|铁盒|铝箔罐|铝罐|钢管|钢丝|钢架|金属|铜质|锌合金|铁质|铁做的|铝做的/.test(s))return match('metal');
    if(/玻璃/.test(s)&&!/玻璃钢|玻璃胶|有机玻璃|玻璃纸|玻璃纤维/.test(s))return match('glass');
    if(/t恤|短袖|袜子|裤子|衣服|衬衣|羽绒服|毛巾|毛衣|卫衣|棉袄|裙子|帆布包|鞋子|运动鞋|书包|背包|床单|被子/.test(s)&&!/污染|油污|沾油/.test(s))return match('textile');
    if(/贝壳|大骨|椰壳|榴莲壳/.test(s))return match('residual');
    if(/水果|苹果|梨子|葡萄|芒果|西红柿|番茄|蔬菜|香蕉|橙子|橘子|柚子|菠萝|桃子|草莓|西瓜|南瓜|白菜|青菜|饭团|米粉|燕麦|粥|馒头|面条|汉堡|包子|饺子|蛋糕|蛋挞|饼干|鸡蛋|虾皮|残羹|剩下的饭|剩下的菜|菜渣|食物残渣|果核|土豆|红薯|火龙果|猕猴桃|荔枝|菜叶|萝卜|鱼肉|猪肉|鸡肉|牛肉/.test(s)&&!/包装|袋|瓶|杯|盒|玩具|壳子|模型|手机|刀|机器|设备|充电|电脑|耳机|手表|平板/.test(s))return match('organics');
    return null;
  }
  return {rules,infer,describe};
})();
if(typeof module!=='undefined')module.exports=WasteMaterial;
