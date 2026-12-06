'use strict';
(()=>{
const $=id=>document.getElementById(id),cats=Object.values(WasteData.categories).map(c=>c.name),routes=WasteData.routes;
const guides={
paper:['先用完空白面，纸箱留作二次寄件。','油脂会随废纸进入制浆线，分出干净部分能保留更多可用纤维。','一周内单面废纸占了多少？尝试设置双面打印。'],
plastic:['出门带水杯，能补充装的容器优先补充。','不同树脂混合后可能难以稳定成型。收集端按材质分流能减少后续分选负担。','记录一天丢弃的饮料瓶数，看看哪些场合有直饮水替代。'],
metal:['能修理的器具先修理，完好的金属盒可继续收纳。','钢和铝需要不同的加工条件，混料会增加后续分选负担。','观察包装标识，比较铝罐和钢罐的回收路径。'],
glass:['有押金或回收服务的瓶子，优先交回原渠道。','陶瓷碎片混入玻璃原料，可能在成型后留下缺陷。','记录本周可退回的瓶子数量，区分整瓶周转和破碎回炉。'],
carton:['按实际需要选择容量，减少喝不完的饮料。','纸、塑料和铝层结合紧密，需要匹配的分离设施。','对比普通纸箱和饮料纸盒，找出校园里是否有专门回收点。'],
textile:['能穿的衣物先修补、交换或转赠。','潮湿会影响整批衣物的再穿用价值，混纺面料也更难分离。','整理一件闲置衣物，比较修补、转赠和纤维再生三个选择。'],
electronics:['先评估维修或转让，交回前妥善处理个人数据。','设备含多种材料，专业分选有助于把可用部件与需专门处理的部分分开。','查询品牌回收渠道，记录是否提供维修或以旧换新。'],
organics:['先少量取餐，吃完再添。果皮等不可食部分单独收集。','塑料袋和餐具会增加预处理负担，影响有机质利用。','连续三餐记录可避免的剩饭与不可避免的果皮，分别称重。'],
battery:['按需购买，避免长期闲置。按收集点要求交回。','不同电池的组成与回收路线有差异，分类交回有助于专业分选。','查找最近的指定收集点，核对接收种类。'],
controlled:['购买前核对用量与有效期，减少过期库存。','混入普通垃圾可能把污染物带入再生原料或其他处理环节。','查阅学校或社区发布的指定收集时间与接收范围。'],
residual:['先判断是否可以避免这次消耗，耐用品优先维修，一次性用品按需领取。','复合、污染或低价值材料较难分选。即使有余热回收，也无法恢复原有材料。','记录一周内反复出现的同类垃圾，选出一种可减少的用品。']};
window.actionGuide=item=>{
const el=document.createElement('section'),g=guides[item.route];el.className='action9';
el.innerHTML='<h3>投放之前，还能做什么？</h3><p>'+g[0]+'</p><details><summary>混投影响与校园观察任务</summary><p>'+g[1]+'</p><p>'+g[2]+'</p></details><a href="#audit">记录当天垃圾量 →</a>';
if(materials[item.route]){let a=document.createElement('a');a.href='#lab';a.textContent='模拟材料回收 →';a.onclick=()=>selectLab(item.route);el.append(a)}return el};
function pills(id,labels,active,fn){let box=$(id);box.replaceChildren();labels.forEach((t,i)=>{let b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',i===active);b.onclick=()=>fn(i);box.append(b)})}
const scenes=[
['食堂午餐','一份没吃完的外卖','剩米饭、一次性外卖餐盒、用过的纸巾','先分出剩饭，再处理餐盒。油污和食物残留会改变包装的回收条件。','连续三天记录剩饭质量，比较小份与普通份。'],
['宿舍快递','一个包裹，三种去向线索','干净纸箱、食品包装袋、塑料收纳盒','纸箱先留作寄件，内装食品的薄袋和耐用收纳盒分开判断。同样是塑料，形态和收集条件也有影响。','把完好的箱子放到允许周转的回收架，记录再次使用次数。'],
['自习室','都是纸，为什么不能放一起？','A4纸、热敏小票、用过的纸巾','普通纸以纤维回收为主。小票有热敏涂层，使用过的纸巾纤维短且易受污染。','统计一周打印页数，比较双面打印前后的实际用纸张数。'],
['饮品店','喝完一杯饮料之后','咖啡渣、牛奶盒、一次性纸杯','咖啡渣属于有机残余。牛奶盒和淋膜纸杯需要分别考虑复合层与回收渠道。','记录自带杯替代的一次性杯数，不直接折算为碳减排。'],
['毕业搬家','旧物离开宿舍之前','旧衣物、旧书本、旧铁锅','优先把可用物品转给有需要的人。无法继续使用时再按材质分流。','记录实际转赠的件数，并与最终丢弃的件数分开统计。'],
['易错对照','两种电池能一起扔吗？','纽扣电池、无汞一次性干电池','先看电池类型和标识。纽扣电池需要专项收集，普通无汞一次性干电池按所在地目录判断。','查看投放点的接收清单，异常或漏液物品交现场人员处理。']];
function scene(i){pills('sceneTabs',scenes.map(s=>s[0]),i,scene);const [,name,list,why,task]=scenes[i];$('sceneBody').innerHTML='<div><h3>'+name+'</h3><p>'+why+'</p><button class="lite9">逐件查询 · '+list+'</button></div><aside><b>观察任务</b><p>'+task+'</p><a href="#audit">打开记录表 →</a></aside>';$('sceneBody').querySelector('button').onclick=()=>{$('term').value=list;$('form').requestSubmit()}}
scene(0);
const materials={paper:'废纸',plastic:'塑料',metal:'金属',glass:'玻璃',carton:'饮料纸盒',textile:'旧织物'};
function selectLab(k){const keys=Object.keys(materials);pills('labTabs',Object.values(materials),keys.indexOf(k),i=>selectLab(keys[i]));const r=routes[k];$('lesson9').innerHTML='<h2>'+materials[k]+'的处理路径</h2><ol class="journey">'+r.slice(2,5).map(t=>'<li>'+t+'</li>').join('')+'</ol><p>'+r[5]+'</p><h3>为什么要在源头分开？</h3><p>'+guides[k][1]+'</p><h3>校园实践</h3><p>'+guides[k][2]+'</p>';balance()}
function balance(){const [m,c,y]=['m','c','y'].map(id=>+$(id).value),out=m*(100-c)*y/10000,loss=m*(100-c)*(100-y)/10000;
$('mVal').textContent=m+' kg';$('cVal').textContent=c+'%';$('yVal').textContent=y+'%';
const rows=[['再生原料',out],['混杂物',m*c/100],['加工损失',loss]];
$('balance').innerHTML='<b>模拟产出 · 再生原料</b><strong>'+out.toFixed(2)+' kg</strong><div class="stack9">'+rows.map(r=>'<i style="width:'+r[1]/m*100+'%"></i>').join('')+'</div>'+rows.map(([n,v])=>'<div class="line9"><span>'+n+'</span><b>'+v.toFixed(2)+' kg</b></div>').join('')+'<p>保持进料总质量和得率不变，若用净料替换部分杂物，使混杂率降至 '+Math.max(0,c-10)+'%，可多得到 '+(m*Math.min(c,10)*y/10000).toFixed(2)+' kg 再生原料。</p>'}
for(let id of ['m','c','y'])$(id).oninput=balance;
$('restore9').onclick=()=>{['m','c','y'].forEach((k,i)=>$(k).value=[100,20,85][i]);balance()};selectLab('paper');
const key='xunwu.week.1',demo=[[80,220,0,90],[50,150,0,95],[120,130,0,75],[40,170,0,60],[90,110,0,85],[75,115,0,80],[85,95,0,65]],sum=a=>a.reduce((x,y)=>x+y,0);
let mine=Array(7).fill(null),preview=false;
try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.length===7&&saved.every(r=>r===null||Array.isArray(r)&&r.length===4&&r.every(v=>Number.isInteger(v)&&v>=0&&v<=1000000)))mine=saved}catch{}
$('inputs9').innerHTML='<label>记录日<select id="day9">'+mine.map((_,i)=>'<option value="'+i+'">第 '+(i+1)+' 天</option>').join('')+'</select></label>'+cats.map((c,i)=>'<label>'+c+'（g）<input required id="g'+i+'" type="number" min="0" max="1000000" step="1" placeholder="0"></label>').join('');
const day=()=>+$('day9').value,active=()=>preview?demo:mine;
function fields(){cats.forEach((_,i)=>{$('g'+i).value=active()[day()]?.[i]??'';$('g'+i).disabled=preview});$('log9').querySelector('.primary').disabled=preview;$('del9').disabled=preview||!mine[day()];$('preview9').textContent=preview?'返回我的记录':'查看示例数据'}
function persist(msg){try{localStorage.setItem(key,JSON.stringify(mine));$('status9').textContent=msg}catch{$('status9').textContent='浏览器未允许保存，当前数据请及时导出。'}stats()}
function stats(){fields();const rows=active().filter(Boolean),n=rows.length,total=cats.map((_,i)=>sum(rows.map(r=>r[i]))),all=sum(total),max=total.indexOf(Math.max(...total));
$('stats9').innerHTML='<b>'+(preview?'教学示例':'我的记录')+' · 已记录 '+n+' / 7 天</b><strong>'+all+' g</strong>'+cats.map((c,i)=>'<div class="line9"><span>'+c+'</span><b>'+total[i]+' g · '+(all?100*total[i]/all:0).toFixed(1)+'%</b></div><div class="meter9"><i style="width:'+(all?100*total[i]/all:0)+'%"></i></div>').join('')+'<p>'+(all?'已记录日均 '+(all/n).toFixed(1)+' g。'+['可回收物占比较高，先核对纸箱能否周转。','易腐垃圾占比较高，建议先分清剩菜和果皮。','有害垃圾占比较高，排查是否为一次集中清理，按要求专项交回。','其他垃圾占比较高，可先记录一次性用品的来源。'][max]:'保存称量数据后，这里会显示各类占比和行动建议。')+'</p>';
$('weekTitle').textContent=preview?'七日记录 · 示例数据':'七日记录 · 每日总量';const peak=Math.max(1,...rows.map(sum));$('week9').innerHTML=active().map((r,i)=>'<button type="button" aria-pressed="'+(day()===i)+'"><span>'+(r?sum(r)+' g':'未记')+'</span><i style="height:'+(r?sum(r)/peak*76:0)+'px"></i>第'+(i+1)+'天</button>').join('');$('week9').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{$('day9').value=i;$('status9').textContent='';stats()});$('csv9').disabled=!n}
$('day9').onchange=()=>{$('status9').textContent='';stats()};
$('log9').onsubmit=e=>{e.preventDefault();if(preview)return;mine[day()]=cats.map((_,i)=>+$('g'+i).value);persist('第 '+(day()+1)+' 天已保存。重复保存将更新当天记录。')};
$('preview9').onclick=()=>{preview=!preview;$('status9').textContent=preview?'示例只读，不会覆盖个人记录。':'';stats()};
$('del9').onclick=()=>{if(!preview&&confirm('删除第 '+(day()+1)+' 天的记录？')){mine[day()]=null;persist('当天记录已删除。')}};
$('csv9').onclick=()=>{let csv=['来源,记录日,'+cats.map(c=>c+'(g)').join(',')+',合计(g)',...active().map((r,i)=>[preview?'教学示例':'个人记录',i+1,...(r?[...r,sum(r)]:['','','','',''])].join(','))].join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=preview?'循物-教学示例.csv':'循物-七日记录.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};stats();
const questions=['热敏小票','沾油纸盒','纽扣电池','无汞一次性干电池','一次性纸杯','咖啡渣','干净纸箱','过期药品','矿泉水瓶','用过的纸巾','旧衣物','陶瓷碎片','剩米饭','大棒骨','香蕉皮','牛奶盒','荧光灯管','茶叶渣'].map(n=>WasteData.items.find(i=>i.name===n)).filter(Boolean);
const game=$('game9');let round,pos,wrong;
function start(list){round=list;pos=0;wrong=[];question()}
function fresh(){const a=questions.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}start(a.slice(0,6))}
function question(){const q=round[pos];if(!q){game.innerHTML='<h2>答对 '+(round.length-wrong.length)+' / '+round.length+' 题</h2>'+(wrong.length?wrong.map(w=>'<p>'+w.name+' · '+WasteData.categories[w.cat].name+'。'+w.prep+'</p>').join('')+'<button class="lite9" id="retry9">重练错题</button> ':'<p>全部答对！试试换一组物品。</p>')+'<button class="primary" id="again9">再来一轮</button>';if(wrong.length)$('retry9').onclick=()=>start(wrong.slice());$('again9').onclick=fresh;return}
game.innerHTML='<span class="location">第 '+(pos+1)+' / '+round.length+' 题</span><progress max="'+round.length+'" value="'+pos+'"></progress><h2>「'+q.name+'」应投到哪一类？</h2><div class="answers9">'+cats.map(c=>'<button>'+c+'</button>').join('')+'</div><div id="feedback9"></div>';
const bs=game.querySelectorAll('.answers9 button'),right=WasteData.categories[q.cat].name;
bs.forEach((b,i)=>b.onclick=()=>{const ok=cats[i]===right;if(!ok)wrong.push(q);bs.forEach(x=>{x.disabled=true;if(x.textContent===right)x.classList.add('right9')});if(!ok)b.classList.add('wrong9');game.querySelector('progress').value=pos+1;$('feedback9').innerHTML='<h3>'+(ok?'答对了':'正确答案为'+right)+'</h3><p>'+q.prep+' '+routes[q.route][5]+'</p><button class="primary">'+(pos+1===round.length?'查看成绩':'下一题')+'</button>';$('feedback9').querySelector('button').onclick=()=>{pos++;question()}})}
fresh();
})();
