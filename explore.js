(()=>{
const $=id=>document.getElementById(id),{items,categories,routes}=WasteData;
const show=n=>Number(n.toFixed(2))+' kg';
function draw(){
 const x=+$('imp').value,y=(100-x)*.85;
 $('pct').textContent=x+'%';$('target').textContent=Number(y.toFixed(2));
 $('prod').textContent=show(y);$('mix').textContent=show(x);$('loss').textContent=show(100-y-x);
 document.querySelector('.ring').style.background='conic-gradient(#75ebc4 '+y+'%,#ffbd71 '+y+'% '+(y+x)+'%,#94afff '+(y+x)+'%)';
}
$('imp').oninput=draw;draw();
$('deep').onclick=()=>{document.querySelector('#labTabs button').click();['m','c','y'].forEach((id,i)=>{$(id).value=[100,$('imp').value,85][i];$(id).dispatchEvent(new Event('input'))})};
const presets=[['纸盒沾油前后','box','dirty'],['电池类型','aa','button'],['纸杯和奶盒','一次性纸杯','milk'],['陶瓷和玻璃','陶瓷碎片','glass'],['果皮和硬壳','banana','榴莲壳']];
const fields=[$('left10'),$('right10')],get=v=>items.find(i=>i.id===v||i.name===v);
function compare(){
 const [a,b]=fields.map(f=>get(f.value));
 [a,b].forEach((i,n)=>{const r=routes[i.route];$(n?'rightCard':'leftCard').innerHTML='<b>'+categories[i.cat].name+'</b><h3>'+r[1]+'</h3><p>'+i.prep+'</p><small>'+r.slice(2,5).join(' → ')+'</small>'});
 $('summary10').textContent=a.id===b.id?'两侧选了同一件物品，换一项试试。':a.route===b.route?'两者处理路径相同。'+routes[a.route][5]:a.cat===b.cat?'两者投放类别相同，但后续加工路线不同。请分别核对收集条件。':'两者需要分开投放。'+a.name+'属于'+categories[a.cat].name+'，'+b.name+'属于'+categories[b.cat].name+'。';
 $('read10').disabled=a.id===b.id;
 Array.from($('pairs').children).forEach((el,k)=>el.setAttribute('aria-pressed',get(presets[k][1]).id===a.id&&get(presets[k][2]).id===b.id))
}
fields.forEach(f=>{for(const i of items)f.add(new Option(i.name,i.id));f.onchange=compare});
for(const [label,a,b] of presets){const el=document.createElement('button');el.textContent=label;el.onclick=()=>{fields[0].value=get(a).id;fields[1].value=get(b).id;compare()};$('pairs').append(el)}
$('pairs').firstElementChild.click();
$('read10').onclick=()=>{$('term').value=fields.map(f=>get(f.value).name).join('、');$('form').requestSubmit()};
})();
