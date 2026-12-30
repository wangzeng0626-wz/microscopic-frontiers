const teal='#62e6d8',gold='#ffb66a',blue='#82b8ff';
const txt=(x,y,v,col='#dceeff',big=false,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="'+col+'" class="'+(big?'big':'')+'">'+v+'</text>'
const line=(d,col=teal,w=2)=>'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>'
const dot=(x,y,r,col=teal)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r*1.65)+'" fill="'+col+'" opacity=".12"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/><circle cx="'+(x-r*.24)+'" cy="'+(y-r*.26)+'" r="'+r*.37+'" fill="white" opacity=".47"/>'
const rect=(x,y,w,h,col)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'" rx="4"/>'
const wave=(x,y,w,amplitude,phase=0)=>'M'+Array.from({length:w},(_,i)=>(x+i)+' '+(y+amplitude*Math.sin(i/w*6*Math.PI+phase))).join(' L')
function experiment(f,l){
 let model=(title,sub,options,draw)=>{
 $('#dt').textContent=title;$('#ds').textContent=sub
 const el=$('.mini')
 function set(v){
 const [drawing,caption]=draw(v)
 $('#svg').innerHTML='<svg viewBox="0 0 560 229" aria-label="'+title+'" role="img">'+drawing+'</svg>';$('#note').textContent=caption
 }
 if(typeof options[1]==='number'){let [label,min,max,step,init,unit]=options;el.innerHTML='<label for="dial">'+label+'</label><input type="range" id="dial" min="'+min+'" max="'+max+'" value="'+init+'" step="'+step+'"><output></output>';$('#dial').oninput=()=>{const v=+$('#dial').value;$('output').textContent=v+unit;set(v)};$('#dial').oninput()}
 else{let paint=v=>{el.innerHTML=options.map((t,j)=>button('phase',j,t,j===v)).join('');set(v)};el.onclick=e=>{const b=e.target.closest('button');if(b)paint(+b.dataset.phase)};paint(0)}
 }
 if(!f&&l===0)model('单光子干涉实验','理想模型',['相位差',0,360,5,60,'°'],v=>{
 const p=Math.round(100*Math.cos(v*Math.PI/360)**2)
 let d=line('M45 115H115Q155 115 178 58H341Q370 115 402 115',teal)+line('M115 115Q155 115 178 172H341Q370 115 402 115',blue)+line(wave(187,58,146,11,v*Math.PI/180))+line(wave(187,172,146,11),blue)+dot(44,115,9)+dot(115,115,6)+dot(402,115,6)+txt(43,154,'光子')+txt(113,82,'分束')+txt(403,154,'合束')+txt(259,27,'路径 A',teal)+txt(259,211,'路径 B',blue)+txt(259,122,'相位差 '+v+'°',teal,true)
 ;[p,100-p].forEach((n,i)=>{let y=i?173:56,c=i?gold:teal;d+=line('M402 115 Q441 115 459 '+y+'H474',c,1+n/25)+dot(474,y,4+n/14,c)+txt(519,y-10,'D'+i)+txt(519,y+16,n+'%',c,true)})
 return[d,'重复 100 次，平均约有 '+p+' 次在 D0、'+(100-p)+' 次在 D1 测到光子。试试 0° 和 180°。']})
 else if(!f&&l===1)model('偏振与测量','理想无噪声',['同一组方向','不同组方向'],v=>{let d=line('M80 114H477');[85,276,472].forEach((x,i)=>{d+=dot(x,114,32,'#225576')+line(i===2&&v?'M451 135l42-42':'M'+x+' 86v56',teal,5)+txt(x,48,['发送端','光子偏振','接收端'][i])});return[d+txt(84,194,'发送 0',teal,true)+txt(465,194,v?'随机 0 或 1':'读出 0',gold,true),v?'双方方向组不同。这一位的结果随机，在筛选时丢弃。':'双方方向组相同，理想条件下接收方得到相同的比特。']})
 else if(!f)model('读出微小磁场变化','简化单峰示意',['磁场变化',0,100,1,30,'%'],v=>{
 let d=line('M69 34V185H522','#577895')+txt(107,23,'荧光强度')+txt(488,215,'微波频率')
 for(let k of [0,v])d+=line('M'+Array.from({length:426},(_,j)=>(j+76)+' '+(58+112/(1+((j-109-k*2)/18)**2))).join(' L'),k===v?teal:'#7291b2',3)
 return[d+txt(400,32,'共振谷移动',teal),'改变磁场，共振频率随之改变。这里仅画一个分量，横轴和滑块为示意刻度。']})
 else if(f===1&&l===0)model('一次氘氚聚变','橙色为质子，青色为中子',['靠近','聚变','能量去向'],v=>{
 const nuc=(x,n)=>Array.from({length:n},(_,i)=>dot(x+Math.cos(2*Math.PI*i/n+.6)*17,114+Math.sin(2*Math.PI*i/n+.6)*17,17,i===0||i===2&&n===4?gold:teal)).join('')
 let d=!v?nuc(125,2)+nuc(435,3)+txt(280,123,'+',gold,true):nuc(125,4)+dot(435,114,19)+line('M197 114H356',gold,2)+dot(277,114,9,gold)
 return[d+txt(125,43,['氘核','氦核','约 20%'][v],gold,true)+txt(435,43,['氚核','中子','约 80%'][v],teal,true)+txt(125,199,['1 个质子 + 1 个中子','3.5 MeV','加热等离子体'][v])+txt(435,199,['1 个质子 + 2 个中子','14.1 MeV','加热包层'][v]),['原子核靠得足够近时，强相互作用就有机会让它们结合。','反应前后质子数和中子数分别守恒，释放的能量约为 17.6 MeV。','磁场能改变带电氦核的运动方向，中子带着大部分能量飞出。'][v]]})
 else if(f===1&&l===1)model('两种约束思路','概念示意',['磁约束','惯性约束'],v=>{let d='';if(!v){for(let n of [78,49,23])d+='<ellipse cx="280" cy="100" rx="'+n*2.2+'" ry="'+n+'" stroke="'+(n===49?gold:'#698ba4')+'" stroke-width="'+(n===49?14:2)+'" fill="none"/>';for(let i=0;i<16;i++){let a=i*Math.PI/8;d+=line('M'+(280+55*Math.cos(a))+' '+(100+27*Math.sin(a))+' L'+(280+166*Math.cos(a))+' '+(100+76*Math.sin(a)),teal,3)}}else{for(let i=0;i<16;i++){let a=i*Math.PI/8;d+=line('M'+(280+174*Math.cos(a))+' '+(100+88*Math.sin(a))+' L'+(280+40*Math.cos(a))+' '+(100+28*Math.sin(a)),gold,3)}d+=dot(280,100,22,gold)}
 return[d+txt(280,217,v?'在极短时间内压缩燃料':'磁场约束带电粒子'),v?'选择高密度与极短时间，关键在能否对称压缩并持续重复。':'选择较低密度与较长约束时间，关键在减少能量流失。']})
 else if(f===1)model('电站能量账','假设算例',['厂内用电',0,500,10,220,' MW'],v=>{let d='';[1000,400,v,400-v].forEach((n,i)=>{let y=32+53*i;d+=txt(21,y+6,['可用热功率','毛发电功率','厂内用电','净上网功率'][i],'#daeefa',false,'start')+rect(145,y-10,Math.abs(n)*.257,21,[gold,blue,'#b6a5fc',n>0?teal:gold][i])+txt(540,y+6,n+' MW',i===3?teal:'#daeefa',i===3,'end')});return[d,'按 40% 热电效率，毛发电功率为 400 MW。'+(v>400?'仍需从外部购入 '+(v-400)+' MW。':'扣除自用，能送出 '+(400-v)+' MW。')]})
 else diagrams(f,l,model)
}
function diagrams(f,l,model){
 if(f===2&&l===0||f===3&&l===1)return model('把图案转移到薄膜上','简化正胶工艺',['涂胶','曝光','显影','刻蚀'],i=>{
 let d=rect(65,165,430,40,'#426087')+txt(280,192,'硅片')
 for(let j=0;j<5;j++){let x=65+86*j;if(i<3||j%2===0)d+=rect(x,128,86,37,teal);if(i<2||j%2===0)d+=rect(x,90,86,38,i===1&&j%2?gold:'#af96ed');if(i===1)d+=j%2?rect(x,30,86,55,'#f3bd6266'):rect(x,30,86,11,'#8496ad')}
 d+=txt(171,70,'',teal)+txt(280,20,['紫色为胶，青色为目标薄膜','光从掩膜开口照下','曝光处被显影液移走','下方薄膜被刻出沟槽'][i])
 return[d,['在目标薄膜上涂一层正性光刻胶。','橙色区域受光，后续烘烤使它更易溶于显影液。','显影后出现两个开口，露出下方薄膜。','图案转移到薄膜中。下一步还要去胶和清洗。'][i]]
 })
 if(f===4&&l===2)return model('带宽与计算上限','假设每字节做 50 次计算',['带宽',1,40,1,12,' × 100 GB/s'],v=>{
 const val=Math.min(100,v*5)
 return[line('M60 28V185H520','#6984a0')+line('M60 185L280 57H500',teal,3)+dot(60+11*v,185-val*1.28,8,gold)+txt(272,28,'有效上限 '+val+' TFLOPS',teal,true)+txt(155,212,'带宽受限')+txt(403,212,'计算受限'),'带宽为 '+v*100+' GB/s。'+(v<20?'继续提高带宽，理论上限仍可提升。':'达到 100 TFLOPS 计算上限后，继续加带宽的收益趋于零。')]
 })
 if(f===5&&l===2)return model('同一次抓取的三路信号','示意波形 · 非实测',['准备','接触','握稳'],v=>{
 let d=''
 ;['表面肌电','弯曲角度','指尖受力'].forEach((t,i)=>{let y=51+67*i;d+=txt(60,y+5,t)+line('M126 '+y+'H520','#506982')+line('M'+Array.from({length:391},(_,x)=>{let a=1/(1+Math.exp(-(x-105)/14)),b=1/(1+Math.exp(-(x-204)/11));return (126+x)+' '+(y+(i===0?(4+16*a-8*b)*(Math.sin(x*1.9)+.4*Math.sin(x*.42)):i===1?13-31*a:12-26*b))}).join(' L'),[teal,blue,gold][i],1.8)})
 return[d+line('M'+[182,330,456][v]+' 19v193','#fff',1.5),['人准备发力时，肌电会发生变化。不同人的波形差别可能很大。','手指已弯曲，触碰物体后指尖受力才开始变化。','持续握住时，手指角度可以不变，肌肉和触觉信号仍会波动。'][v]]
 })
 const set={
 '20':[], '21':['曝光系统',['光源','物镜','工件台'],['曝光光源','投影物镜','晶圆工件台'],['曝光能量稳定，图形才容易保持一致。','物镜把掩膜图案缩小并准确投到晶圆。','工件台移动晶圆，按不同位置反复曝光。']],
 '22':['晶圆复检',['检测','量测','复核'],['找异常','测偏差','查原因'],['快速找出与周围图案不一样的位置。','测出膜厚、线宽或层间对准误差。','选少量位置高精度复查，追溯机台和批次。']],
 '30':['材料的去向',['留在芯片','加工消耗','反复使用'],['硅片与金属','胶与清洗液','掩膜与工件'],['硅片和部分沉积膜构成最终器件。','光刻胶用于临时成像，后续去除。','掩膜重复曝光，石英工件按寿命更换。']],
 '32':['晶圆厂验证',['实验室','上机验证','量产'],['纯度测试','机台与工艺','稳定复购'],['测颗粒、痕量杂质和批次差异。','先在指定机台和工艺层观察缺陷和良率。','多批次重复供货后，再判断真实份额。']],
 '40':['从存储到计算',['硬盘','内存','片上缓存'],['NAND','DRAM','SRAM'],['断电保留，适合大容量存放。','当前运行的程序需要快速读写，断电后数据丢失。','靠近核心，访问更快，芯片面积成本也高。']],
 '41':['从图纸到芯片',['设计','制造','封测'],['EDA 与 IP','晶圆厂','封装测试'],['设计电路并预先检查功能。','将版图转移到晶圆上，形成器件与多层互连。','筛选可用芯片、封装并测试，再交给客户验证。']],
 '50':['关节闭环',['目标','驱动','反馈'],['目标角度','电机输出','实测角度'],['根据杯子位置确定关节应当转多少。','驱动器控制电流，电机输出力矩。','编码器报告实际角度，反馈给控制器修正。']],
 '51':['手指驱动结构',['直驱','连杆','腱绳'],['关节电机','刚性杆件','绳索牵引'],['电机直接作用于转轴，传动短，手指局部的散热难度大。','杆件推动关节，几何关系稳定，注意铰接间隙。','远端电机通过绳索拉动关节，注意张力、摩擦和伸长。']]
 }[String(f)+l]
 model(set[0],'点击切换',set[1],v=>{let d=''
 if(f===5&&l===1){
 d=line('M115 154H261L366 93L451 119','#546d87',39)+line('M115 154H261L366 93L451 119','#b6cce1',29)
 ;[[261,154],[366,93]].forEach(([x,y])=>{d+=dot(x,y,v===0?20:9,v===0?gold:blue)})
 if(v===1)d+=line('M145 137L256 124 365 67 451 92',gold,8)+dot(256,124,8,gold)+dot(365,67,8,gold)
 if(v===2)d+=line('M84 167Q214 169 261 166L367 108L450 134',gold,4)+dot(84,167,21,teal)
 d+=txt(282,35,set[2][v],teal,true)+txt(100,212,'手掌侧')+txt(448,184,'指尖侧')
 }else{
 d=line('M80 105H480','#648399',3)
 set[2].forEach((t,i)=>{let x=102+178*i;d+=rect(x-77,64,154,82,v===i?teal:'#203e58')+txt(x,112,t,v===i?'#062941':'#dfedff',true)+txt(x,42,'0'+(i+1),i===v?teal:'#8ba3be')})
 if(f===5)d+=line('M458 153V192H102V152',gold)+txt(280,219,'反馈修正',gold)
 else d+=txt(280,198,set[1][v],teal)
 }
 return[d,set[3][v]]})
}

const allVolumes=Object.values(globalThis.volumes),homeMode=allVolumes.length>1
const merge=k=>allVolumes.flatMap(d=>d[k])
const originPage=['quantum','fusion','semiconductor','semiconductor','semiconductor','robotics']
const DB=homeMode?{slug:'index',number:-1,guide:[['全行业']],fs:merge('fs'),firms:merge('firms'),docs:merge('docs'),fiscal:merge('fiscal'),atlas:merge('atlas'),gaps:allVolumes.flatMap(d=>d.gaps.map((g,i)=>({...g,slug:d.slug,index:i}))),routes:Object.assign({},...allVolumes.map(d=>d.routes))}:allVolumes[0]
const legacy=['quantum','fusion','equipment','materials','chips','robotics']
function converted(raw){
 let [a,b='',c='']=raw.split('/')
 const shortcuts={home:'quantum',memory:'chips/memory',emg:'robotics/emg',startups:'equipment/list/startups',list:'all/list',money:'all/money',lab:'quantum/lab',tech:'quantum/tech',economy:'quantum/economy',catalog:'quantum',chain:'quantum/chain'}
 if(Object.hasOwn(shortcuts,raw))return converted(shortcuts[raw])
 if(a==='all')return (b==='money'?'#funds':'#firms')+(Object.hasOwn(paths,c)?'/'+c:'')
 if((a==='company'||a==='co')&&Object.hasOwn(map,b))return originPage[map[b].f]+'.html#co/'+b
 const f=legacy.indexOf(a)
 if(f<0)return ''
 const page=originPage[f]+'.html'
 const path=Object.hasOwn(paths,c)?c:''
 if(['list','money'].includes(b))return page+(b==='list'?'#firms':'#funds')+(path?'/'+path:c==='startups'?'/startups':f>=2&&f<=4?'/f'+f:'')
 if(['tech','lab','chain','economy'].includes(b))return page+'#'+({tech:'routes',lab:'learn',chain:'cases',economy:'money'})[b]+'/'+f+(b==='economy'&&path?'/'+path:/^\d+$/.test(c)?'/'+c:'')
 if(Object.hasOwn(paths,b))return page+'#chain/'+b
 return page+(f>=2&&f<=4?'#chain/'+['litho','wafer','memory'][f-2]:'')
}
function target(k){
 if(!homeMode)return '#'+k
 let [a,b]=k.split('/')
 if(a==='routes'&&!originPage[b])return (allVolumes.find(v=>v.book?.some(c=>c.id===b))?.slug||'semiconductor')+'.html#'+k
 if(a==='facilities')return (b==='fgtasks'?'fusion':(allVolumes.find(v=>v.facilities?.some(r=>r.id===b))?.slug||'quantum'))+'.html#'+k
 if(a==='deals'||(a==='cases'&&!originPage[b]))return (allVolumes.find(v=>v.market?.[a==='deals'?'projects':'scenes'].some(r=>r.id===b))?.slug||'quantum')+'.html#'+k
 if(a==='gaps'&&gaps[b])return gaps[b].slug+'.html#gaps/'+gaps[b].index
 if(a==='chain'&&Object.hasOwn(paths,b))return originPage[paths[b].f]+'.html#'+k
 if(['routes','money','learn','cases'].includes(a)&&originPage[b])return originPage[b]+'.html#'+k
 return '#'+k
}

const primaryKeys=['super','magnet','etch','hand']
function catalogue(term=''){
 let u=atlas.filter(p=>has([p.title,p.g,...p.stages.flat().map(x=>x.label),...p.ids.map(i=>map[i]?.name)].join(' '),term))
 return each(unique(u.map(x=>x.g)),g=>`<div class="catGroup"><b>${g}</b><div>${each(u.filter(x=>x.g===g),x=>anchor('chain/'+x.key,x.title,(part||primaryKeys[num])===x.key?'active':''))}</div></div>`)||empty('没找到对应内容，请缩短搜索词。')
}
function browse(){
 popup(closeBar(guide[0][0]+' · 选择产业链')+`<div class="modalbody"><input type="search" id="lookup" placeholder="搜索设备、零部件或企业" aria-label="检索产业链"><div id="catResults">${catalogue()}</div></div>`)
}
const technical=DB.book?['gaps','learn','money']:['routes','gaps','learn','money']
function navBlock(){
 if(homeMode)return each(Object.entries(nav),([k,n])=>anchor(k,n,view===k?'on':''))
 const customer=['cases','facilities','deals'].includes(view)
 const tabs=customer?(marketMode?[['cases','行业应用'],['facilities','大设施'],['deals','项目库']]:[]):[['chain','产业链'],['firms','企业库'],['funds','融资追踪']]
 if(!customer&&book.length)tabs.unshift(['routes','技术图谱'])
 const scene=book.length?customer?[part,item].filter(k=>k!=null&&k!=='').join('/'):view==='routes'?(DB.sheets[part+'/'+item]?.[2]||chapter(part).scene):book[0].scene:''
 if(book.length){
  const modes=[['routes','技术图谱'],['chain','产业链'],['cases','客户场景'],['firms','企业库'],['funds','融资追踪']]
  return `<div class="sectionsBar" role="navigation" aria-label="产业研究">${each(modes,([k,n])=>anchor(k==='cases'&&scene?'cases/'+scene:k,`<span class="wideName">${n}</span><span class="shortName">${({routes:'图谱',chain:'产业链',cases:'场景',firms:'企业',funds:'融资'})[k]}</span>`,view===k?'on':'').replace('<a ',`<a aria-label="${n}" `))}<button class="techMenu ${technical.includes(view)?'on':''}" data-do="extra" aria-label="更多栏目" aria-haspopup="dialog">更多<i></i></button></div>`
 }
 const main=anchor(scene?'cases/'+scene:'cases','客户场景',customer?'on':'')+anchor(book.length?'routes':'chain','产业研究',customer?'':'on')
 const more=customer?'':`<button class="techMenu ${technical.includes(view)?'on':''}" aria-haspopup="dialog" data-do="extra">${technical.includes(view)?nav[view]:book.length?'更多':'技术资料'}<span aria-hidden="true">⌄</span></button>`
 return `<div role="navigation" class="mainModes" aria-label="研究视角">${main}</div>`+(tabs.length?`<div role="navigation" class="subModes" aria-label="${customer?'客户场景':'产业研究'}栏目">${each(tabs,([k,n])=>anchor(k,n,view===k?'on':''))}${more}</div>`:'')
}
function directoryDialog(p,only=false){
 let rows=p.stages.flatMap((stage,s)=>stage.map((x,j)=>[s,j,x,x.ids.map(id=>map[id]).filter(c=>c&&(!only||c.career))]))
 const seen=unique(rows.flatMap(r=>r[3].map(c=>c.id)))
 popup(closeBar(p.title+' · 企业对照')+`<div class="modalbody"><div class="pills">${button('pick',p.key,'全部企业',!only)}${button('pick',p.key+'/1','创业精选',only)}</div><p class="note">共 ${seen.length} 家，按环节列示。一家公司可能出现在多行，点名称查看证据。${only?'创业精选为编辑选取。':''}</p>${each(rows,([s,j,x,set])=>!set.length?'':`<div class="catGroup compareGroup">${anchor('chain/'+p.key+'/'+s+'-'+j,levels[s]+' · '+x.label+' ↗','blocktitle')}${each(set,c=>`<div>${jump(c.id)}<span>${x.spot?.[c.id]?.status||c.status}</span><small>${c.city} · ${c.year}　${c.events[0]?[c.events[0].round,c.events[0].amount].join(' '):''}</small></div>`)}</div>`)}${seen.length?'':empty('该链暂未选入创业样本。')}</div>`)
}
function evidenceCard(c,x){
 let o=x.spot?.[c.id]||c, e=c.events[0],u=o.refs[0]||[c.name,c.links[0]]
 return `<section class="companyNote"><div class="firmName">${jump(c.id)}<em>${o.status}</em></div>
 <div class="lightmeta">${c.city}　·　${c.year}${c.career?'　·　创业精选':''}</div>
 <strong>${o.prod}</strong><p>${o.proof||'该条目只记录产品关联，交付情况待核。'}</p>
 ${e?`<div class="fundLine"><b>${e.date}　${e.round} · ${e.amount}</b>${e.invest?'<span>'+e.invest+'</span>':''}</div>`:''}
 <div class="sourceLinks">${ref((['os6','os2','et4'].includes(c.id)?o.refs[1]?.[1]:null)||u[1],'进展依据')}${e?.urls?.[0]?ref(e.urls[0],'融资依据'):''}${jump(c.id,'企业档案 →')}</div></section>`
}
function chamberFigure(){
 return `<div class="machine" aria-label="刻蚀腔概念剖面，图上标记可切换条目" role="group">${each([['1-0','等离子体'],['0-3','静电卡盘'],['0-5','分子泵']],([ix,n],i)=>anchor('chain/etch/'+ix,`<i></i><span>${n}</span>`,'hot h'+i))}</div>`
}
function profileSketch(){
 const examples=[['理想轮廓','M26 8V78H54V8'],['孔底收窄','M26 8L34 78H46L54 8'],['侧壁鼓起','M26 8Q6 37 26 78H54Q74 37 54 8'],['孔底残留','M26 8V62Q40 70 54 62V8']]
 return `<figure class="cut"><figcaption>深孔截面示意 <small>同一目标深度</small></figcaption><div>${each(examples,([t,d],i)=>`<div><svg viewBox="0 0 80 90" aria-hidden="true"><defs><pattern id="stripes${i}" width="80" height="9" patternUnits="userSpaceOnUse"><path d="M0 3H80" stroke="#a4bedb" stroke-width="2"/></pattern></defs><rect y="8" width="80" height="75" rx="2" fill="#dbe7f7"/><path d="M0 9H80V83H0Z" fill="url(#stripes${i})"/><path d="${d}" fill="#fff" stroke="${i?'#ba603a':'#1855b7'}" stroke-width="2"/><path d="M0 78H80" stroke="#59749a" stroke-dasharray="3 3"/></svg>${t}</div>`)}</div></figure>`
}
function chain(p,ix){
 const key=p.key,base='chain/'+key+'/',isEtch=key==='etch',at=/^[012]-\d+$/.test(ix)?ix.split('-').map(Number):[0,0]
 let s=at[0],j=at[1]
 if(!p.stages[s]?.[j]){s=0;j=0}
 const st=p.stages[s],x=st[j],firmlist=x.ids.map(k=>map[k]).filter(Boolean).sort((a,b)=>(+!!b.added-+!!a.added)||(+!!b.career-+!!a.career))
 const labelsShort=['射频电源','匹配器','流量控制','静电卡盘','温控机','分子泵','干式泵','逆止阀','聚焦环','硅原料']
 const short=(v,h)=>isEtch&&s===0?labelsShort[h]:v.label
 const titles=[['器件','系统','应用'],['部件','装备','装置'],['部件','整机','应用'],['原料','材料','应用'],['支撑','芯片','应用'],['部件','系统','应用']][p.f]
 const hook={etch:'深孔要刻到底，侧壁也要直。难点在哪？',super:'芯片足够冷了，为什么还会算错？',magnet:'一卷超导带材，怎样绕成能通大电流的磁体？',hand:'一只手能抓起鸡蛋，为什么换成软袋就可能脱手？',litho:'从光源到工件台，图形如何精准落在晶圆上？'}
 const n=p.ids.filter(id=>map[id]?.career).length
 const hero=marketMode?qHeader(p):`<div class="spotlight ${isEtch?'etching':''}"><div class="spotcopy">${chainParent(key)}<div class="eyebrow">${labels[p.f]}　/　${p.g}</div><h1>${p.title}</h1><p>${hook[key]||p.wall}</p><div class="bannerBtns"><button data-do="browse">切换链条 <span>⌄</span></button><button data-pick="${key}">企业对照 <span>↗</span></button></div></div>${isEtch?chamberFigure():'<div class="plate" role="img" aria-label="专题配图"></div>'}</div>`
 const steps=`<div class="levelbar" id="levelbar">${each(p.stages,(a,i)=>anchor(base+i+'-0',`<span>${levels[i]}</span>${titles[i]}<small>${a.length}</small>`,s===i?'chosen':''))}</div>`
 const parts=`<aside class="parts"><div class="subcap">${headings[p.f][s]}</div><div class="partgrid ${isEtch&&s===0?'tight':''}">${each(st,(v,h)=>anchor(base+s+'-'+h,`<i>${seq(h)}</i><span>${short(v,h)}</span>`,j===h?'chosen':''))}</div></aside>`
 const briefLinks=firmlist.length?`<button class="inFocus" data-do="seefirms"><b>${firmlist[0].name}</b><span>${x.spot?.[firmlist[0].id]?.status||firmlist[0].status}</span><i>${firmlist.length>1?'共 '+firmlist.length+' 家 ':''}↓</i></button>`:''
 const benchmark=x.benchmark?`<div class="metriccase"><b>${x.benchmark[0]}</b><p>${x.benchmark[1]}</p>${ref(x.benchmark[3],x.benchmark[2])}</div>`:''
 const notes=`<article class="brief"><div class="subcap">${levels[s]}　/　${seq(j)} <span>${st.length>1?anchor(base+s+'-'+((j+1)%st.length),'下一项 →'):''}</span></div>
 <h2>${x.label}</h2>${briefLinks}<p>${x.notes[0]}</p>
 <div class="wall"><h3>技术壁垒</h3><p>${x.notes[1]}</p></div>
 <h3>怎样验证</h3><p>${x.notes[2]}</p>
 ${benchmark}${isEtch?profileSketch():''}
 <details class="detailRefs"><summary>原理资料与阅读口径</summary><p>${p.wall}</p><small>验收项为研究建议。企业进展以对应产品的公开资料为准。</small><div>${refs(p.refs)}</div></details></article>`
 const same=p.stages.flatMap((arr,h)=>arr.map((v,k)=>[h,k,v])).filter(([h,k,v])=>v!==x&&v.ids.some(id=>map[id]?.career)).slice(0,3)
 const moreSet=same.length?`<div class="around"><b>本链其他创业样本</b>${each(same,([h,k,v])=>anchor(base+h+'-'+k,`<span>${v.label}</span><b>${map[v.ids.find(id=>map[id]?.career)].name} →</b>`))}</div>`:''
 const firmsHere=`<section class="who"><div class="subcap">企业进展　${firmlist.length||''}<button data-pick="${key}${n?'/1':''}">${n?"本链创业精选 "+n:"全链对照"} ↗</button></div>
 ${firmlist.length?each(firmlist,c=>evidenceCard(c,x)):x.cross?.length?each(x.cross,z=>`<a class="company" href="${z.slug}.html#co/${z.id}">${z.name} · 跨专题 ↗</a>`):'<p class="noFirm">这个环节尚无可核实的直接企业样本。</p>'}
 ${marketMode||firmlist.some(c=>c.career)?'':moreSet}<small>按技术与产品关联。并列出现的企业之间，供货关系需另行核实。</small></section>`
 return hero+`<div class="reader">${steps}<div class="readergrid">${parts}${notes}${firmsHere}</div></div>
 <section class="paper further"><h3>沿着${p.title}继续看</h3>
 ${linkRow('技术路线',each(p.tech,h=>chip('routes/'+p.f+'/'+h,routes[p.f][h][0])))}
 ${linkRow('关键瓶颈',gapLinks([key]))}
 ${linkRow('相邻环节',related(p.rel)+each(p.cross||[],z=>`<a class="chip" href="${z.slug}.html#chain/${z.key}">${z.title} ↗</a>`))}
 <div class="actions">${chip('firms/'+key,'企业库 · '+p.ids.length)}${chip('funds/'+key,'相关融资 · '+ledger.filter(e=>p.ids.includes(e.c.id)).length)}${chip('money/'+p.f+'/'+key,'市场与成本')}<button class="chip" data-do="share">复制本页链接</button></div></section>`+(marketMode?'':records(recordsFor(p)))
}

// Join public evidence to customer tasks. Industry peers are not presumed to be suppliers.
const qm=DB.market,marketMode=!!qm,qs=allVolumes.flatMap(v=>v.market?.scenes||[]),qp=allVolumes.flatMap(v=>v.market?.projects||[])
const qOne=id=>qs.find(s=>s.id===id),qRow=id=>qp.find(r=>r.id===id)
const qByFirm=id=>qp.filter(r=>r.firms.includes(id))
const qCaseLinks=ids=>each(unique(ids),id=>chip('cases/'+id,qOne(id).name))
function qHeader(p){
 let ids=qs.filter(s=>s.stages.some(k=>k.startsWith(p.key+'/'))).map(s=>s.id)
 return `<div class="qHead"><div><small>${p.g}</small><h1>${p.title}</h1></div><div><button data-do="browse">切换产业链</button><button data-pick="${p.key}">企业对照</button></div></div><div class="qBack">${linkRow('对应场景',qCaseLinks(ids))}</div>`
}
function qContacts(c){
 let hits=qByFirm(c.id)
 return `<div class="qCustomer"><b>${c.f===1?'客户与合作方向':'潜在客户方向'}</b><p>${c.client.target}</p><small>${c.f===1?'商业跟踪':'建议追踪'}　${c.client.repeat}</small>${(c.focus?.[2]||c.watch)!==c.client.repeat?`<details class="technical"><summary>技术验证要看什么</summary><p>${c.focus?.[2]||c.watch}</p></details>`:''}${linkRow('应用拆解',qCaseLinks(c.client.scenes))}${hits.length?`<div class="qProof"><b>收录的关联记录</b>${each(hits,r=>qMini(r))}</div>`:''}</div>`
}
const qTypes=DB.number===1?['采购与合同','交付与供货','研究与验证','未来购电','合作意向','服务与公示','历史条件协议']:['采购与合同','交付与使用','合作试点','产品与自述']
const qBadge=r=>`<span class="qTag t${qTypes.indexOf(r.evidence)}">${r.status}</span>`
const qMini=r=>anchor('deals/'+r.id,`${qBadge(r)}<span><b>${esc(r.short)}</b>　${esc(r.item)}</span>`,'qMini')
const qProjectText=r=>[r.item,r.buyer,r.seller,r.title,r.short,r.fact,r.amount,r.date,r.status,r.kind,r.domain,r.group,r.evidence,r.price,...r.firms.map(id=>map[id]?.name),...r.scenes.map(id=>qOne(id).name)].join(' ')
function qSearch(s,put,hit){
 if(!qs.length)return
 if(!s.trim()){put('按客户找应用',qs.filter(x=>['best','care','electric','fwire','qpu','light','network','epr'].includes(x.id)).map(x=>hit('cases/'+x.id,x.name,x.title)));return}
 put('客户与项目',qp.filter(r=>has(qProjectText(r),s)).map(r=>hit('deals/'+r.id,r.short+' · '+r.item,r.status+' · '+r.date+' · '+r.amount)))
 put('应用场景',qs.filter(x=>has([x.domain,x.name,x.title,x.why,x.client,x.check,x.deal,x.note,...x.process].join(' '),s)).map(x=>hit('cases/'+x.id,x.name,x.title)))
}
function qIcon(i){
 const paths=['M3 21h18M5 21V8l9-5v18m0-12h5v12M8 11h2m-2 4h2m6-2h1m-1 3h1','M5 5h14v14H5zm4 4h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3','M3 5h18v13H3zm4 16h10m-5-3v3M6 12h3l2-4 3 7 2-4h2','M4 19V5h16v14zM8 9h8m-8 3h6m-6 3h4','M3 7h5l3 6h5l2-3h3M3 17h5m8 0h5M6 6v2M18 16v2','M2 12h5l3-8 4 16 3-8h5']
 return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[i]}"/></svg>`
}
function qCase(k,i){
 const s=qOne(k===String(num)?qm.aliases[Number(i)||0]:k)||qs[0],group=qs.filter(x=>x.domain===s.domain),r=qRow(s.records[0]),types=unique(qs.map(v=>v.domain))
 const area=`<div class="qChoose">${each(types,(d,n)=>anchor('cases/'+qs.find(t=>t.domain===d).id,qIcon(n+3)+d,d===s.domain?'sel':''))}</div>`
 const menu=`<aside class="qSide"><small>${s.domain}　·　${group.length} 个场景</small>${each(group,t=>anchor('cases/'+t.id,t.name,t.id===s.id?'sel':''))}</aside><div class="qSwitch"><select aria-label="切换客户场景" data-sel="qscene">${each(types,d=>`<optgroup label="${d}">${each(qs.filter(t=>t.domain===d),t=>`<option value="${t.id}" ${s.id===t.id?'selected':''}>${t.name}</option>`)}</optgroup>`)}</select>${anchor('cases/'+group[(group.indexOf(s)+1)%group.length].id,'下一项')}</div>`
 const chain=`<div class="qFlow">${each([0,1,2],j=>`<div>${qIcon(j)}<span><small>${s.chain[j*2]}</small><b>${s.chain[j*2+1]}</b></span></div>`)}</div>`
 const complement={best:'fwire',fwire:'burst',feed:'cryo',cryo:'wall',vessel:'repair',gyro:'care',diagnose:'beamtest',burst:'steel',tiles:'wall',care:'repair',repair:'tiles',wall:'electric',beamtest:'mediso',mediso:'beamtest',lasers:'diagnose',electric:'steel',steel:'utility',utility:'electric',qpu:'light',light:'qpu',finance:'line',line:'finance',factory:'software',mag:'gravity',atom:'system',network:'line',system:'rack',nv:'epr',epr:'nv'}[s.id]
 const compare=s.id==='best'?`<div class="fCompare">${each([['cnCS','2026','买磁体','聚变新能采购，合肥物质院与曦合超导联合承接','4.995 亿元'],['cnLine','2025','买产线','合肥物质院采购，曦合超导中标','495.8 万元']],([key,year,title,who,amount])=>anchor('deals/'+key,`<span><small>${year}</small>${title}</span><b>${amount}</b><span>${who}</span><strong>${key==='cnCS'?'查看合同':'查看中标公告'}</strong>`))}</div>`:''
 const background=DB.facilities.filter(f=>f.scene===s.id)
 const story=`<article class="qStory">
 <div class="qLead"><h1>${s.title}</h1><p>${s.why}</p></div>
 <div class="qExample">${compare||chain}${compare?'<p>合肥物质院从买方变为联合供方。4.995 亿元是整份合同的金额，曦合超导的份额和回款还需另查。</p>':`<p>${s.lead}</p><div class="qMeta">${qBadge(r)}<small>${r.date}</small>${anchor('deals/'+r.id,'查看项目依据')}</div>`}</div>
 <div class="qAside">${s.note}${s.id==='best'?'　'+anchor('deals/cnVessel','真空室发运'):''}${s.id==='qpu'?'　'+jump('jlq','矩量光启档案'):s.id==='light'?'　'+jump('tl','图灵量子档案'):''}</div>
 <section class="qWays"><h3>${s.domain==='未来用电'?'离实际售电还有多远？':s.id==='mediso'?'怎样判断供货是否持续？':'这单生意怎么做？'}</h3><small>业务分析与建议</small><dl>${each([['该找谁',s.client],[s.domain==='未来用电'?'钱从哪来':'怎么收费',s.deal],[s.domain==='未来用电'?'落地条件':'如何验收',s.check]],([t,v])=>`<dt>${t}</dt><dd>${v}</dd>`)}</dl></section>
 <details class="qMake"><summary>${s.process[0]}</summary><ol>${each(s.process.slice(1),p=>`<li>${p}</li>`)}</ol>${s.refs?.length?`<div class="qSources">${refs(s.refs)}</div>`:''}</details>
 <div class="qLinks">${linkRow('设施背景',each(background,f=>chip('facilities/'+f.id,esc(f.short))))}${!!s.stages.length?linkRow('产品与部件',each(s.stages,v=>{let [p,h]=v.split('/'),[a,b]=h.split('-');return chip('chain/'+v,paths[p].stages[a][b].label)})):''}
 ${s.firms.length?linkRow('相关企业',cs(s.firms))+'<small>按技术方向关联，具体参与方见项目原文。</small>':''}</div>
 </article>`
 let others=s.records.slice(compare?2:1).filter(id=>!compare||id!=='cnVessel')
 return `<div class="qArea">${area}<div class="qLayout">${menu}<div>${story}
 <div class="qRelated"><h3>${others.length?'对照项目':'继续查阅'}</h3>${each(others,id=>qMini(qRow(id)))}<div>${anchor('deals','查全部项目')}${complement?anchor('cases/'+complement,qOne(complement).name):''}<button data-do="share">复制本页链接</button></div></div>
 </div></div></div>`
}
let qFilter={},qShown=[]
function marketGrid(k){
 const row=qRow(k)
 if(row)return qDetail(row)
 const fields=[['domain','全部领域'],['group','所有客户'],['evidence','全部证据'],['price','金额口径'],['region','区域']]
 return `<div class="qList"><div class="qTop"><div><h1>${num===1?'核聚变':'量子'}项目库</h1><p>${num===1?'同一项目可对应多条记录。合同、投资和未来电费分开看。':'按客户找项目。采购、交付与试点分开核实，列表金额不作加总。'}</p></div><button data-do="qcsv">导出筛选结果</button></div>
 <div class="qFilters"><input id="qfind" type="search" value="${esc(qFilter.query||'')}" placeholder="客户、供方、产品或年份" aria-label="搜索项目">${each(fields,([id,t])=>sel('q_'+id,t,unique(qp.map(r=>r[id])),qFilter[id]))}<button data-do="qreset">清空</button></div>
 <div id="qRows"></div></div>`
}
function qResults(){
 qShown=qp.filter(r=>Object.keys(qFilter).every(k=>k==='query'?has(qProjectText(r),qFilter[k]):!qFilter[k]||r[k]===qFilter[k]))
 const n=qShown.length
 $('#qRows').innerHTML=`<div class="qFound"><b>${n} 条记录</b><small>${qTypes.map(t=>[t,qShown.filter(r=>r.evidence===t).length]).filter(pair=>pair[1]).map(([t,n])=>`<span>${t} ${n}</span>`).join('')}</small></div>`+(n?`<div class="qLine qLabels"><span>时间与进度</span><span>客户或使用方</span><span>交付物与供方</span><span>金额与口径</span></div>`+each(qShown,r=>anchor('deals/'+r.id,`<span>${qBadge(r)}<small>${r.date}</small></span><span><b>${esc(r.short)}</b><small>${r.domain} · ${r.group}</small></span><span>${esc(r.item)}<small>${esc(r.seller)}</small></span><span>${esc(r.amount)}</span>`,'qLine')):empty('没有符合全部条件的记录。可以减少条件或清空筛选。'))
}
function qDetail(r){
 const related=unique(r.scenes.flatMap(k=>qOne(k).records)).filter(id=>id!==r.id)
 const names=r.roles||({cpchip:['接收方','提供方'],cpjl:['采购方','研发企业'],apSchool:['采购方','产品厂商'],snBbgu:['采购方','成交供应商'],snService:['仪器平台','登记供应商'],snDiamond:['使用机构','制造商'],cpcryo:['使用机构','制造商'],apLucy:['设备持有方','联合供方'],ntgrid:['合作单位','中标方'],nthefei:['建设牵头方','承建与供货'],oldInside:['内部平台','研发企业']})[r.id]||(r.evidence==='采购与合同'?['采购或项目方','供应或中标方']:['使用或合作方','提供或研制方'])
 return `<div class="qDetail"><div class="qBar">${anchor('deals','返回项目库')}<button data-do="share">复制项目链接</button></div><article class="qStory">
 <div class="qMeta">${qBadge(r)}<small>${r.domain}　/　${r.datescope}　${r.date}</small></div>
 <h1>${esc(r.item)}</h1>
 <dl>${each([[names[0],r.buyer],[names[1],r.seller],['金额口径',r.amount]],([t,v])=>`<dt>${t}</dt><dd>${esc(v)}</dd>`)}</dl>
 <h3>公开资料能确认什么？</h3><p>${esc(r.fact)}</p><div class="qAside">${esc(r.limit)}</div>
 <h3>下一步核实</h3><p>${esc(r.ask)}</p>
 <div class="qSources">${refs(r.refs)}</div>
 ${r.facility?linkRow('设施背景',chip('facilities/'+r.facility,DB.facilities.find(x=>x.id===r.facility).short)):''}${linkRow('对应场景',qCaseLinks(r.scenes))}${r.firms.length?linkRow('相关档案',cs(r.firms)):''}</article>
 ${related.length?`<section class="qRelated"><h3>关联记录</h3>${each(related,id=>qMini(qRow(id)))}</section>`:''}</div>`
}
function qExport(){
 if(!qShown.length)return notify('请先调整筛选条件')
 const headers=['编号','领域','分类','客户类型','地区','日期','时间口径','采购、使用或合作方','供应、研制或合作方','交付物','阶段','证据分类','金额类型','原始金额','可确认事实','边界','跟进问题','对应场景','原始链接']
 const lines=[headers,...qShown.map(r=>[r.id,r.domain,r.kind,r.group,r.region,r.date,r.datescope,r.buyer,r.seller,r.item,r.status,r.evidence,r.price,r.amount,r.fact,r.limit,r.ask,r.scenes.map(k=>qOne(k).name).join(' / '),r.refs.map(a=>a[1]).join(' ')])]
 const str=lines.map(row=>row.map(v=>'"'+String(v??'').replace(/^[=@+\-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',str],{type:'text/csv;charset=utf-8;'}));a.download=(num===1?'核聚变':'量子')+'项目与客户.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}

// Facility reading room. The left-hand list and mobile picker share permanent links.
const allFacilities=allVolumes.flatMap(v=>v.facilities||[])
function facKey(key){
 const old=num===0?['space','secu','hfnl','mozi']:['best','craft','east','cfetr']
 return /^fg[0-3]$/.test(key)?old[+key.slice(-1)]:key
}
function facSearch(s,put,hit){
 if(!s.trim())return
 let rows=allFacilities.filter(r=>has([r.name,r.city,r.short,r.category,r.why,r.owner,r.fact,r.product,r.limit,r.buyer,r.caption,r.value].join(' '),s))
 let links=rows.map(r=>hit('facilities/'+r.id,r.name,r.city+' · '+r.status))
 if(allVolumes.some(v=>v.agenda)&&has('十五五 聚变 氘氚 材料与排热 超导磁体 燃料循环 持续运行 多条路线验证 CICC',s))links.push(hit('facilities/fgtasks','“十五五”聚变攻关','规划与验证'))
 put('大设施与平台',links)
}
function facView(key){
 const a=DB.facilities,q=num===0
 const groups=q?[['专项设施',['space','weak']],['综合装置',['secu','shmff']],['研究平台',['hfnl','casq','baqis','zj']],['通信工程',['mozi','line']]]:[['合肥装置',['best','craft','east']],['国内协作',['hl3','cfetr']],['国际共建',['iter']],['十五五',['fgtasks']]]
 const index=Object.fromEntries(a.map(r=>[r.id,r]))
 if(!q)index.fgtasks={id:'fgtasks',short:'“十五五”任务',status:'规划',name:DB.agenda.title}
 const selected=facKey(key)
 const r=Object.hasOwn(index,selected)?index[selected]:a[0],task=r.id==='fgtasks'
 const link=(id,t,cl='')=>anchor('facilities/'+id,t,(id===r.id?'chosen ':'')+cl)
 const side=each(groups,([name,ids])=>`<div><small>${name}</small>${each(ids,id=>link(id,`<strong>${index[id].short}</strong><span>${index[id].status}</span>`))}</div>`)
 const small=`<select aria-label="选择设施" data-sel="fac">${each(groups,([label,ids])=>`<optgroup label="${label}">${each(ids,id=>`<option value="${id}" ${r.id===id?'selected':''}>${index[id].short}</option>`)}</optgroup>`)}</select>`
 const top=`<div class="facTop"><b class="facCount">${a.length} ${q?'项设施与平台':'个装置与工程'}</b><div class="facPicker">${small}</div><button data-do="share">复制链接</button></div>`
 const title=task?'聚变攻关的五项任务':r.name
 const banner=`<div class="facLead"><div><div class="facStamp">${task?'政策与研发　/　2026—2030':esc(r.city)+'　/　'+esc(r.status)}</div><h1>${r.id==="space"?"<span>空地一体</span><span>量子精密测量实验设施</span>":esc(title)}</h1><p>${task?'规划提出技术方向。判断企业能否拿到订单，要再查试验、招标和验收。':esc(r.why)}</p></div>${task?'':`<div class="facMetric"><b>${r.value}</b><span>${r.caption}</span></div>`}</div>`
 const body=task?facPlan():facArticle(r)
 return `<div class="facWrap">${top}<div class="facGrid"><aside class="facRail" aria-label="设施目录">${side}</aside><article class="facRead">${banner}${body}</article></div></div>`
}
function facPlan(){
 const t=DB.agenda
 return `<div class="facBody facPlan">${each(t.rows,([name,what,watch,id],i)=>`<section><b>${seq(i)}</b><div><h3>${name}</h3><p>${what}${watch}</p>${anchor('cases/'+id,'看应用 · '+qOne(id).name)}</div></section>`)}<div class="qSources">${refs(t.refs)}</div></div>`
}
function facArticle(r){
 const records=r.deals.map(qRow)
 const order=p=>anchor('deals/'+p.id,`<strong>${esc(p.item)}</strong><span>${esc(p.status)}　·　${esc(p.amount)}</span>`,'facOrder')
 const facts=`<div class="facProof"><div><b>公开进展</b><time>资料节点　${r.date.replaceAll('-','.')}</time></div><p>${esc(r.fact)}</p><details><summary>${r.id==='space'?'投资与面积口径':'核对口径'} · ${r.refs.length} 份来源</summary><p>${esc(r.limit)}</p><div class="qSources">${refs(r.refs)}</div></details></div>`
 const paid=records.length?`<div class="facDeals"><h3>${r.id==='baqis'?'北京量子院采购记录':'项目记录'} <small>${records.length}</small></h3>${r.id==='baqis'?'<p>以下采购方为北京量子院，具体设备是否供夸父使用需另核。</p>':''}${each(records.slice(0,3),order)}${records.length>3?`<details><summary>其余 ${records.length-3} 条记录</summary>${each(records.slice(3),order)}</details>`:''}</div>`:''
 return `<div class="facBody">${facts}
 <div class="facTrade"><h3>采购与应用</h3><dl>${each([['相关单位',r.owner],['客户方向',r.buyer],['产品与服务',r.product],['下一步核验',r.watch]],([label,t])=>`<dt>${label}</dt><dd>${esc(t)}</dd>`)}</dl></div>
 ${paid}<div class="facSee">${anchor('cases/'+r.scene,'相关场景　·　'+qOne(r.scene).name)}${r.peers.length?`<div><small>同领域企业，供货关系另核</small>${cs(r.peers)}</div>`:''}</div></div>`
}
function eventScope(e){
 if(/未单列|未披露|未公布/.test(e.amount))return '金额未列'
 if(/股权受让/.test(e.round))return '转让与增资'
 if(/债务/.test(e.round))return '股债组合'
 if(/及B|天使及Pre|合披|系列前|及A4|A、Pre|天使轮与/.test(e.round+e.kind))return '合并披露'
 if(/累计|历次|最终规模|含追加|合计/.test(e.round+' '+e.amount+' '+e.kind))return '累计披露'
 if(/首关|追加|交割/.test(e.round))return '分次交割'
 if(/公开发行|定增|IPO发行/.test(e.kind))return '公开发行与定增'
 return '单笔披露'
}
function fundingTableRow(x){
 let c=x.c,scope=eventScope(x),more=x.urls.slice(1)
 return `<div class="dline"><div>${x.date}<small>${esc(x.round)}</small></div><div><b>${jump(c.id)}</b><small>${esc(c.city)} · ${esc(c.prod)}</small></div><div><b>${esc(x.amount)}</b>${scope==='单笔披露'||scope==='金额未列'?'':`<small class="fundScope">${scope}</small>`}</div><div>${esc(x.invest||'参与方未列')}${x.detail||more.length?`<details><summary>披露说明</summary>${esc(x.detail)} ${each(more,(u,i)=>ref(u,'补充来源 '+(i+1)))}</details>`:''}</div><div>${ref(x.urls[0],'原文 ↗')||jump(c.id,'档案')}</div></div>`
}

// Figures illustrate function, not a specific floorplan or production gripper.
function figureFrame(label,body){
 return `<svg class="engraving" role="img" aria-label="${label}" viewBox="0 0 520 290" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
 <defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="#888d8c" stroke-width=".9"/></pattern>
 <pattern id="silicon" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 4h4V0M5 6h2" fill="none" stroke="#191c1b" opacity=".45"/></pattern>
 <pattern id="mesh" width="5" height="4" patternUnits="userSpaceOnUse"><rect width="4.2" height="3.4" fill="#313434"/></pattern>
 <pattern id="lines" width="3.5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0v5" stroke="currentColor" stroke-width="2"/></pattern>
 </defs>${body}</svg>`
}
const repeatInk=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
function dieDiagram(){
 const modules=[[12,12,2,4,40,15],[107,12,3,3,31,21],[12,110,4,4,19,12],[107,110,2,2,48,25]]
 const floor=each(modules,([x,y,n,m,w,h],k)=>`<g class="part ink${k===3?4:k}" transform="translate(${x},${y})">
  ${repeatInk(n*m,i=>`<g transform="translate(${(i%n)*(w+2)},${Math.floor(i/n)*(h+2)})"><rect width="${w}" height="${h}" class="tile"/>
   <rect x="1" y="1" width="${w-2}" height="${h-2}" fill="url(#silicon)" stroke="none"/>
   <rect x="2" y="2" width="${w*.46}" height="${h-4}" fill="url(#lines)" stroke="none"/><path d="M${w*.59} 2H${w-2}V${h*.58}H${w*.59}Z" fill="currentColor" stroke="none"/>
   <path d="M${w*.59} ${h-2}H${w-2}" stroke-width="1.7"/></g>`)}
 </g>`)
 const labels=[['CPU',215,66,160,17,84,0],['GPU',341,115,381,44,463,1],['NPU',159,118,80,206,11,2],['ISP',269,165,409,210,504,4],['内存接口',236,117,205,262,83,3]]
 return figureFrame('系统芯片功能示意图，CPU、GPU、NPU、ISP 通过片上互连与内存接口交换数据。',`<g stroke="#242727" stroke-width="1.2">
 <g transform="matrix(1 .46 -.86 .53 225 22)">
 ${[39,33,21,13,6,0].map((n,j)=>`<g transform="translate(${n*.93} ${n*1.08})"><rect x="${j<3?-12:0}" y="${j<3?-12:0}" width="${j<3?238:214}" height="${j<3?202:178}" fill="${['#242727','#fcfcfb','url(#mesh)','#272827','#d8dbdb','#fff'][j]}"/></g>`).join('')}
 <rect width="206" height="170" x="4" y="4" fill="url(#hatch)"/>
 <rect width="200" height="164" x="7" y="7" fill="#f6f7f6"/>
 <path d="M96 8v162m4-162v162M8 84h198M8 105h198" stroke-width="1.3"/>
 ${floor}
 <g class="part ink3">${repeatInk(12,i=>`<rect class="tile" x="${12+16*i}" y="88" width="14" height="13"/><rect x="${14+16*i}" y="90" width="10" height="9" fill="url(#lines)" stroke="none"/>`)}</g>
 ${repeatInk(42,i=>`<path d="M${i*5+4} 185v10" stroke-width="2"/>`)}
 ${repeatInk(35,i=>`<path d="M221 ${i*5+4}h9" stroke-width="2"/>`)}
 </g></g>
 ${each(labels,([name,x,y,a,b,c,k])=>`<g class="leader ink${k}"><path d="M${x} ${y}L${a} ${b}H${c}" stroke="white" fill="none" stroke-width="4"/><path d="M${x} ${y}L${a} ${b}H${c}" stroke="currentColor" fill="none" stroke-width="1.55"/><circle cx="${x}" cy="${y}" r="4.3" stroke="white" stroke-width="1.6" fill="currentColor"/><text x="${c}" y="${b+(b===17?23:-8)}" text-anchor="${a<c?'end':'start'}">${name}</text></g>`) }`)
}
function graspDiagram(){
 const jaw=`<g stroke="#212320" stroke-width="1.6" fill="white">
 <path fill="url(#hatch)" d="M50 202 69 195 97 136 133 111 173 109 171 138 128 156 100 220 50 237"/>
 <path d="M50 188 74 180 95 192 88 216 50 228Z"/>
 <path d="M52 195 60 191 58 206 52 208Z" fill="url(#lines)"/>
 <path fill="#e7e7e6" d="M68 190 97 127 119 121 137 137 104 202Q77 216 68 190Z"/>
 <path d="M80 187 109 132 121 137 91 194Z" fill="#1a1c1c"/>
 <path d="M109 110 143 97 169 102 175 139 127 149 100 134Z"/>
 <path d="M143 103 163 107 166 128 141 133Z" fill="url(#hatch)"/>
 ${each([[85,198],[117,130]],([x,y])=>`<g transform="translate(${x} ${y})">${[19,16,12,9,4].map((r,i)=>`<circle r="${r}" fill="${['#303333','white','url(#hatch)','white','#222'][i]}"/>`).join('')}<path d="M-2 1 2-1" stroke="white"/></g>`)}
 <g transform="rotate(-6 184 128)"><rect x="165" y="94" width="23" height="66" rx="6" fill="#ddd"/>
 <path d="M170 99h10v55h-10z" fill="url(#lines)"/>
 <rect x="184" y="91" width="12" height="72" rx="4" class="fingerpad" fill="#161717"/>
 ${repeatInk(12,i=>`<path d="M188 ${98+i*5}h6" stroke="white" stroke-width=".9"/>`)}</g></g>`
 function sides(d){return d+'<g transform="translate(520 0) scale(-1 1)">'+d+'</g>'}
 return figureFrame('两侧指垫夹取纸杯。依次观察杯口位置、接近间隙、接触力与滑移方向。',`<g fill="none" stroke="#727575"><path d="M20 255H500M200 261H320" stroke-width="1.3"/><ellipse cx="260" cy="248" rx="55" ry="8" fill="url(#hatch)"/></g>
 <g class="specimen">
 <g stroke="#1c1d1d" stroke-width="1.6" fill="white">
 <path d="M188 65 209 242 Q260 259 311 242 L332 65Z"/>
 <path d="M188 65 209 242 Q233 250 246 248 Q208 204 212 74Z" stroke="none" fill="url(#hatch)"/>
 <path d="M189 75Q260 103 331 75L330 87Q260 112 190 87Z" fill="url(#mesh)" stroke="none"/>
 <ellipse cx="260" cy="64" rx="75" ry="19"/>
 <ellipse cx="260" cy="64" rx="69" ry="13.5" fill="url(#hatch)"/>
 <path d="M193 67Q260 51 327 67Q260 87 193 67Z" fill="white" stroke="none"/>
 <path d="M207 228Q260 247 313 228M208 235Q260 253 312 235" fill="none"/></g>
 ${sides('<g class="jaw">'+jaw+'</g>')}
 </g>
 <g fill="none" stroke="#dd3c10" stroke-width="2.6">
 <g class="only ink0"><path d="M168 69V35H209M311 35H352V69 M181 205V236H201M319 236H339V205"/><path d="M260 40V229M176 64H344" stroke-dasharray="5 5" stroke-width="1.5"/>
 <circle cx="260" cy="64" r="6" fill="white"/><text x="260" y="24">杯口中心</text></g>
 <g class="only ink1">${sides('<path d="M143 159h45m-10 7 10-7-10-7M146 82V50H178M187 39v22"/>')}<text x="260" y="28">预留间隙</text></g>
 <g class="only ink2">${sides('<path d="M196 132h40m-10-8 10 8-10 8" stroke-width="4"/><path d="M186 100 192 153" stroke-width="7"/>')}<text x="260" y="28">限制夹持力</text></g>
 <g class="only ink3">${sides('<path d="M203 136h28M196 109h35" stroke-dasharray="3 3"/>')}<path d="M260 90V163m-10-12 10 12 10-12" stroke-width="4"/><text x="260" y="196">滑移</text></g></g>`)
}
function sceneFigure(id){
 const notes={joint:'两种传动原理示意，尺寸不按比例',hand:'圆环标关节，方框标驱动通道，位置示意',design:'验证对象示意，省略部分总线与外围器件',tools:'刻蚀腔示意，配置视机型而定'}
 if(Object.hasOwn(notes,id))return `<figure class="study" data-stage="0">${circuitDiagram(id)}<figcaption>${notes[id]}</figcaption></figure>`
 if(id!=='logic'&&id!=='grip')return ''
 let logic=id==='logic'
 return `<figure class="study" data-stage="0">${logic?dieDiagram():graspDiagram()}<figcaption>${logic?'SoC 功能示意，位置与面积不代表实物':'双指抓取示意，红色标出当前观察点'}</figcaption></figure>`
}

// The examples are independent, reproducible estimates, not benchmarks.
function insight(id,values){
 const [a,b,c,d]=values
 let series,note
 if(id==='logic'){
   const max=a,band=b*c,breakpoint=a/b
   series=[['算力上限',max],['带宽上限',band]]
   note=band<max?`即使算力翻倍，当前上限仍是 ${+band.toFixed(2)} TFLOPS。若能把计算强度提高到 ${+breakpoint.toFixed(2)} FLOP/B，就能碰到算力上限。`:`即使显存带宽翻倍，当前上限仍是 ${max} TFLOPS。下一步应检查计算单元的实际利用率。`
 }else if(id==='grip'){
   const need=a/1000*(9.81+c)/(2*b)
   if(!(Number.isFinite(+d)&&+d>0))return ''
   series=[['防滑下限',need],['变形上限',+d]]
   const mass=2*b*d/(9.81+c)*1000
   note=`按这个上限反推，杯与水的理论总质量最多约为 ${+mass.toFixed(1)} 克，尚未预留安全余量。`
 }else return ''
 const max=Math.max(...series.map(v=>v[1]))
 return `<div class="compareLimits">${each(series,([name,v])=>`<div><span>${name}</span><i><b style="width:${v/max*100}%"></b></i><b>${+v.toFixed(2)} ${id==='logic'?'TFLOPS':'N'}</b></div>`)}<p>${note}</p></div>`
}
function fieldTest(id){
 const isChip=id==='logic'
 if(!isChip&&id!=='grip')return ''
 const label=isChip?'把 GPU 换成更快的，为什么滤镜还是卡？':'杯子滑了，为什么不能直接加力？'
 const options=isChip?[
 ['像素读写','算一帧要搬多少数据','假设预览分辨率为 3840 × 2160，每像素 4 字节。一个全屏滤镜完整读一次、写一次，每帧约搬运 66.4 MB。每秒 60 帧，就是约 3.98 GB/s。','这里计算的是逻辑读写量。缓存命中、压缩和片上分块都会改变实际的外存流量。'],
 ['中间结果','两道滤镜合并，少写一张中间图','若两道逐像素滤镜各自读写整帧，每秒约搬运 7.96 GB。把第一道的结果直接交给第二道，只读原图、只写成图，理想读写量降至约 3.98 GB/s。','邻域运算可能还要访问旁边的像素。先核对合并前后的画面，再看访存计数器和执行时间。'],
 ['帧时间','把 16.67 毫秒花在哪里查清楚','60 帧每秒给每帧约 16.67 毫秒。若关键路径上依次有 10 毫秒等数据、4 毫秒算滤镜、4 毫秒合成显示，总计 18 毫秒。即使滤镜计算速度翻倍，也只省 2 毫秒。','这是假设串行的教学算例。真机要对齐 CPU 和 GPU 的时间线，重叠的区间不能重复相加。']
 ]:[
 ['刚接触就瘪','先查接触峰值','假设指垫接触杯壁后仍以每秒 20 毫米向内运动，控制链路晚 15 毫秒才开始制动。制动前每指就多走了 0.30 毫米，两指间距多缩小 0.60 毫米。','同步记录接触信号、指令和实际位移。多走的距离会被指垫和机构共同吸收，不能直接当成杯壁形变量。'],
 ['提起才滑','先算还有没有余量','假设杯和水共 200 克，静摩擦系数为 0.4，匀速时每指至少需要 2.45 牛。若杯壁每侧只能承受 3 牛，以 3 m/s²向上加速时，每指需要约 3.20 牛。','在这个例子里，增加夹力会超过变形上限。降低上提加速度，或换摩擦更大的指垫，再测一次。'],
 ['换一只就失败','重新测两条边界','同样的重量，冷凝水可能改变杯壁与指垫之间的摩擦；同样的夹力，薄壁杯和厚壁杯的变形也可能不同。把空杯重量和注水量分别记下来。','固定接触高度和指垫材料，分别测试干湿杯的起滑力、杯径变化和残余变形。记录失败样本，别只报平均成功率。']
 ]
 return `<details class="mathBox fieldCase" id="testing"><summary><span>复盘</span>${label}</summary><div class="testCase"><div class="cutline">${isChip?'性能分析':'故障排查'} · 假设算例</div>${each(options,([tag,title,body,check],i)=>`<details id="trial-${i}" ${i?'':'open'}><summary><b>${tag}</b>${title}</summary><div><p>${body}</p><p>${check}</p></div></details>`)}${sourceLinks(isChip?'roof':'friction slip')}</div></details>`
}

// Orthographic figures. The colored layer is selected by the tab state.
function circuitDiagram(id){
 const box=(x,y,w,h,t,i)=>`<g class="tracePart ink${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><text x="${x+w/2}" y="${y+h/2+7}">${t}</text></g>`
 const line=(d,i)=>`<path class="traceWire ink${i}" d="${d}"/>`
 const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r*.64}" fill="url(#hatch)"/><circle cx="${x}" cy="${y}" r="${r*.34}"/>`
 let art=''
 if(id==='design'){
  art=`<rect x="18" y="10" width="484" height="270" fill="url(#hatch)" rx="7"/><rect x="26" y="18" width="468" height="254" rx="3"/>
  <rect x="50" y="42" width="332" height="204" stroke-dasharray="6 5"/>
  <text x="82" y="72">SoC</text>
  ${line('M115 114v52',0)}${line('M169 192h29M263 192h133',1)}
  ${line('M169 95H216M249 131v35',2)}
  ${line('M332 106h28V68h35',3)}
  ${box(63,82,106,49,'CPU',2)}${box(63,166,106,49,'缓存',0)}
  ${box(216,82,116,49,'DMA',2)}${box(197,166,66,49,'互连',1)}
  ${box(284,166,86,49,'控制器',1)}${box(396,166,87,49,'内存',3)}${box(395,40,88,58,'探针',3)}
  <text x="75" y="264" style="font-size:17px">板卡</text>`
 }else if(id==='tools'){
  art=`<g stroke-width="2.3"><path fill="url(#hatch)" d="M108 88H388V244H108ZM122 103V229H374V103Z" fill-rule="evenodd"/>
  <rect x="101" y="80" width="293" height="12"/><rect x="101" y="242" width="293" height="12"/>
  <g class="tracePart ink0"><rect x="155" y="94" width="188" height="17"/><path d="M193 189H304V216H193Z"/></g>
  ${line('M68 63V99H155M69 63v144h124',0)}${box(23,14,90,49,'射频',0)}
  ${box(198,12,100,45,'供气',1)}${line('M248 57V105M210 105h78',1)}
  <g class="tracePart ink1">${repeatInk(9,i=>`<path d="M${168+i*20} 105v20l-3-5m3 5 3-5"/>`)}</g>
  <g fill="url(#hatch)" stroke="none"><ellipse cx="248" cy="149" rx="101" ry="24"/></g>
  <text x="248" y="154" style="stroke:white;stroke-width:6;paint-order:stroke">等离子体</text>
  <rect x="153" y="177" width="190" height="7" fill="#252827"/>
  <g class="tracePart ink3"><rect x="150" y="184" width="196" height="17"/><path d="M163 193h168" stroke-dasharray="10 6"/></g>
  ${line('M248 200v69h153',3)}${box(400,243,109,44,'温控',3)}
  ${line('M346 165h93V86',2)}<path d="M401 155l22 20v-20l-22 20Z"/><g class="tracePart ink2"><circle cx="439" cy="60" r="29"/><path d="M420 38 439 87 458 38"/><text x="441" y="126" style="stroke:white;stroke-width:6;paint-order:stroke">真空泵</text></g></g>`
 }else if(id==='joint'){
  art=`<path d="M245 12v266" stroke="#b0b4b1" stroke-dasharray="3 6"/>
  <text x="121" y="36">旋转减速</text><text x="374" y="36">丝杠推拉</text>
  <path d="M94 64h54l-7 75 65 91-34 23-71-99Z" fill="url(#hatch)"/>
  <g class="tracePart ink1"><circle cx="122" cy="149" r="65"/>
  ${repeatInk(28,i=>`<path d="M122 91v9" transform="rotate(${i*360/28} 122 149)" stroke-width="4"/>`)}
  ${repeatInk(3,i=>`<g transform="rotate(${i*120} 122 149)">${ring(122,115,16)}</g>`)}
  </g><g class="tracePart ink0">${ring(122,149,18)}<path d="M42 144A80 80 0 0 1 77 83M65 81l12 2-3 12" fill="none"/></g>
  <path d="M303 59h44v100l87 77-25 25-106-87Z" fill="url(#hatch)"/>
  ${ring(325,171,25)}
  <path d="M338 71h53v15H338Z"/>
  <g class="tracePart ink2"><rect x="375" y="71" width="32" height="66" rx="5"/><rect x="383" y="137" width="16" height="90"/>
  ${repeatInk(13,i=>`<path d="M383 ${143+i*6}l16-5"/>`)}<path d="M422 116v94l-6-8m6 8 6-8" fill="none"/></g>
  ${ring(391,78,8)}${ring(391,226,10)}
  ${line('M325 171h66m-12 0v-12h12M359 172v43l-20 20h-16',3)}
  <g class="tracePart ink3"><text x="293" y="242" style="stroke:white;stroke-width:6;paint-order:stroke">4 cm</text></g>`
 }else{
  const tips=[[67,65],[128,32],[189,15],[250,43]]
  art=`<path d="M36 137H277L310 180 271 251H60Z" fill="url(#hatch)"/>
  ${each(tips,([x,y])=>`<rect x="${x-20}" y="${y}" width="40" height="${182-y}" rx="18"/><rect x="${x-11}" y="${y+10}" width="22" height="18" rx="4" fill="url(#hatch)"/><g class="tracePart ink0">${ring(x,y+43,11)}${ring(x,142,12)}</g>`)}
  <g transform="rotate(34 290 186)"><rect x="268" y="18" width="44" height="179" rx="20"/><rect x="277" y="29" width="26" height="18" rx="5" fill="url(#hatch)"/><g class="tracePart ink0">${ring(290,68,11)}${ring(290,100,11)}${ring(290,132,11)}${ring(290,164,12)}</g></g>
  <path d="M49 169h227l23 17-17 41H60Z" fill="white"/>
  ${each(tips,([x])=>line(`M${x} 154v22`,1))}
  ${line('M349 115H403M315 168H403',1)}
  ${box(403,95,101,40,'5  弯曲',1)}${box(403,148,101,40,'6  侧摆',1)}
  ${each(tips,([x],i)=>box(x-15,176,30,40,String(i+1),1))}
  <g class="tracePart ink2">${[67,128,189,250].map(x=>`<path d="M${x} 216v10"/><circle cx="${x}" cy="233" r="8"/>`).join('')}
  <circle cx="386" cy="115" r="8"/><circle cx="386" cy="168" r="8"/></g>
  <g class="tracePart ink3"><path d="M49 260h264" stroke-dasharray="6 6"/><text x="378" y="267">腕部边界</text></g>`
 }
 return figureFrame(({design:'芯片验证范围',joint:'膝关节传力路径',tools:'刻蚀腔体关键回路',hand:'长指各两个关节，拇指四个，共六路独立驱动'})[id],`<g class="engraver">${art}</g>`)
}

// The two reading guides share search, navigation and the original numeric detail URLs.
const book=DB.book||[]
const chapter=id=>book.find(c=>c.id===id)||book[0]
const sourceLinks=keys=>`<div class="sourceLine">${refs(unique(keys.split(' ')).map(k=>DB.citations[k]))}</div>`
function bookSearch(s,put,hit){
 if(!s.trim())return
 let matched=[],rows=[],texts=[]
 for(const v of allVolumes)for(const c of v.book||[]){
   const url='routes/'+c.id
   if(has(c.label+' '+c.title+' '+c.question,s))matched.push(hit(url,c.label,c.title))
   c.rows.forEach(([title,task,index,info],i)=>{
     if(has(title+' '+task+' '+index,s))rows.push(hit(url+'/r'+i,title,c.label+' · '+task))
     else if(has(info,s))texts.push(hit(url+'/r'+i,title,c.label+' · '+index))
   })
   const j=c.steps.findIndex(q=>has(q.slice(0,3).join(' '),s))
   if(j>=0)texts.push(hit(url+'/s'+j,c.label+' · '+c.steps[j][0],c.question))
   else if(has(c.intro,s))texts.push(hit(url,c.label,c.question))
 }
 let seen=new Set()
 put('技术图谱',[...matched,...rows,...texts].filter(x=>{let id=x.split('"')[1];if(seen.has(id))return false;seen.add(id);return true}).slice(0,12))
}
function bookRail(c){
 const groups=unique(book.map(x=>x.group)),subset=g=>book.filter(x=>x.group===g)
 return `<nav class="chapterRail" aria-label="技术图谱章节">${each(groups,g=>`<div><h2>${g}</h2>${each(subset(g),x=>anchor('routes/'+x.id,x.label,c===x?'isHere':'').replace('<a ',c===x?'<a aria-current="page" ':'<a '))}</div>`)}</nav><label class="chapterPicker">章节<select data-sel="chapter" aria-label="切换章节">${each(groups,g=>`<optgroup label="${g}">${each(subset(g),x=>`<option value="${x.id}" ${c===x?'selected':''}>${x.label}</option>`)}</optgroup>`)}</select></label>`
}
function bookIcon(key){
 const symbols={
 link:'M10 13a5 5 0 0 0 7.4.4l3-3a5 5 0 0 0-7-7l-1.8 1.8M14 11a5 5 0 0 0-7.4-.4l-3 3a5 5 0 0 0 7 7l1.8-1.8',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 gpu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 npu:'M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 5h10M5 7v10M19 7v10M7 19h10M7 7l10 10M17 7 7 17',
 mem:'M2 6h20v12H2zM6 10v4m4-4v4m4-4v4m4-4v4M5 18v2m5-2v2m4-2v2m5-2v2',
 eye:'M2 12C7 2 17 2 22 12 17 22 7 22 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 path:'M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 5h10a3.5 3.5 0 1 1 0 7H7a3.5 3.5 0 1 0 0 7h14m-4-4 4 4-4 4',
 grip:'M4 4v8q0 6 6 6h4q6 0 6-6V4M4 4l4 3m12-3-4 3m-4 11v4M9 10h6v4H9z',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6'
 }
 return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[key]}"/></svg>`
}
const exercises={
 logic:['GPU 卡在算力还是带宽？',[['峰值算力','TFLOPS',10,500,10,120],['显存带宽','TB/s',.5,6,.5,2],['计算强度','FLOP/B',1,250,1,30]],([p,b,i])=>[Number(Math.min(p,b*i).toFixed(1))+' TFLOPS',p===b*i?'恰好到达转折点':p<b*i?'受算力限制':'受显存带宽限制',`每读取或写入 1 字节做 ${i} 次浮点运算，带宽给出的上限为 ${Number((b*i).toFixed(1))} TFLOPS。与同精度峰值算力取较小值。转折点在 ${Number((p/b).toFixed(1))} FLOP/B。`],'下方是独立的 GPU 假设算例，参数不代表 M4 或 H100。Roofline 只给出性能上界，未计入调度、访存延迟和多卡通信。','roof'],
 grip:['夹住纸杯，每根手指至少要用多大力？',[['杯和水的总质量','g',20,600,10,200],['静摩擦系数','',.1,1,.05,.4],['向上加速度','m/s²',0,5,.1,0]],([m,u,a])=>[(m/1000*(9.81+a)/(2*u)).toFixed(2)+' N','每侧最小法向力',`两侧需共同提供 ${(m/1000*(9.81+a)).toFixed(2)} N 向上的摩擦力。每侧下限等于质量（kg）乘以重力加速度与上提加速度之和，再除以两倍静摩擦系数。`],'假设两指对称、竖直提起，忽略液体晃动。上限指同一杯型、接触位置和指垫下，杯壁达到允许变形量时的每指法向力。','slip'],
 joint:['减速比提高，输出力矩会变多少？',[['电机力矩','N·m',.1,5,.1,1],['减速比','∶1',5,150,5,50],['传动效率','%',40,100,1,80]],([m,r,e])=>[Number((m*r*e/100).toFixed(2))+' N·m','估算输出力矩',`输入力矩 × 减速比 × 效率。若电机转速为 3,000 转/分，减速后约为 ${Number((3000/r).toFixed(1))} 转/分。`],'只计算稳态传动，未计入过载、温升和机械强度限制。','motor harm'],
 delivery:['每步都很准，一班能完成多少单？',[['单步条件成功率','%',65,100,1,95],['有效工时','小时',1,12,.5,6],['每次尝试','秒',10,180,5,30]],([p,h,s])=>{let n=Math.floor(h*3600/s),rate=(p/100)**4;return ['约 '+Math.round(n*rate)+' 单','预计一次通过',`每单经过四步，一次通过率为 ${(rate*100).toFixed(2)}%。每班可尝试 ${n} 次，每班支出按 1,200 元计，预计每合格单 ${(1200/(n*rate)).toFixed(2)} 元。`]},'假设每个环节在前序成功后都有同样的通过率，失败与成功占用相同时间，不重试。','']
}
function exerciseResult(id,values){
 let [v,t,p]=exercises[id][2](values),decision=''
 if(id==='grip'){
  const [m,u,a,limit]=values,lo=m/1000*(9.81+a)/(2*u)
  let warning='未填实测上限，只能估算防滑下限。可填 3 N 试算，未实测时无法判断杯壁会不会变形过大。'
  if(limit!=null&&limit!==''){
   const d=Number(limit)-lo
   if(!Number.isFinite(+limit)||+limit<=0)warning='请输入大于零的实测值，单位为牛顿（N）。'
   else if(d<-.000001)warning='防滑所需的力已超过变形上限。停止加力，放回杯子。改用更大的接触面或换抓取位置，降低上提加速度后重新测量。'
   else if(d<.01)warning='两者相差不足 0.01 N，几乎没有调整余量。先改变接触条件，再重新测量。'
   else warning=`理论上每指还有 ${d.toFixed(2)} N 的调节余量。实际控制还需考虑传感误差、瞬时冲击和杯壁差异。`
  }
  v='约 '+v;t='每指防滑下限'
  decision=`<p class="gripDecision">${warning}</p>`
 }
 return `<div><strong>${v}</strong>${t}</div><p>${p}</p>${decision}${insight(id,values)}`
}
function calcBlock(id){
 if(!Object.hasOwn(exercises,id))return ''
 const [t,fields,,hint,src]=exercises[id]
 return `<details class="mathBox" id="estimate"><summary><span>算一算</span>${t}</summary><div class="mathBody"><p class="finePrint">${hint}</p><div class="mathFields">${each(fields,([l,u,min,max,step,value],i)=>`<label><span>${l}<b id="read${i}">${value} ${u}</b></span><input type="range" aria-label="${l}" min="${min}" max="${max}" step="${step}" value="${value}" data-calc="${id}"></label>`)}</div>${id==='grip'?'<label class="gripLimit"><span>每指变形上限（可选）</span><span><input aria-label="每指变形上限（牛顿）" type="number" step="any" min="0" inputmode="decimal" data-calc="grip" placeholder="试填 3"> N</span></label>':''}<div class="mathResult" aria-live="polite">${exerciseResult(id,fields.map(d=>d[5]))}</div><div class="mathActions"><button data-resetcalc>${bookIcon('reset')}重置参数</button>${src?sourceLinks(src):''}</div></div></details>`
}
function updateCalc(reset=false,values){
 const el=$$('[data-calc]')
 if(!el.length)return
 let id=el[0].dataset.calc
 $('.mathResult').innerHTML=exerciseResult(id,el.map((input,i)=>{
  const field=exercises[id][1][i]
  if(reset)input.value=field?.[5]??''
  else if(values?.[i]!=null)input.value=values[i]
  if(!field)return input.validity?.badInput?NaN:input.value
  $('#read'+i).textContent=input.value+' '+field[1]
  input.setAttribute('aria-valuetext',input.value+' '+field[1])
  return +input.value
 }))
}
function rememberChapter(){
 if(view!=='routes'||!book.length||currentCompany)return
 try{history.replaceState({route:location.hash,y:scrollY,step:$('.workSteps [aria-selected=true]')?.dataset.step,opened:$$('.bookLayout details[open]').map(el=>el.id),values:$$('[data-calc]').map(x=>x.value)},'',location.href)}catch{}
}
function restoreChapter(i){
 const st=history.state
 for(let cur of $$('.chapterRail .isHere')){
   const rail=cur.closest('nav')
   if(cur.offsetTop+cur.offsetHeight>rail.clientHeight)rail.scrollTop=cur.offsetTop-rail.clientHeight/2
 }
 if(st?.route===location.hash){
  if(st.step!=null)showStep(+st.step)
  for(let el of $$('.bookLayout details'))el.open=st.opened.includes(el.id)
  updateCalc(false,st.values)
  focusTop(st.y)
  return true
 }
 if(/^s[0-4]$/.test(i)&&+i.slice(1)<chapter(part).steps.length)showStep(+i.slice(1))
 if(/^r\d+$/.test(i)){
  let row=$('#entry-'+i.slice(1))
  if(row){
   if(part==='logic'&&+i.slice(1)<4)showStep([0,1,2,4][+i.slice(1)])
   scrollAt(row);return true
  }
 }
 return false
}
function showStep(i,focus=false){
 $('.study')?.setAttribute('data-stage',String(i))
 $$('.workSteps button').forEach((b,n)=>{
   b.setAttribute('aria-selected',String(+b.dataset.step===i));b.tabIndex=+b.dataset.step===i?0:-1
   if(+b.dataset.step===i&&focus)b.focus({preventScroll:true})
 })
 $$('.panelForStep').forEach((el,n)=>el.setAttribute('aria-hidden',String(n!==i)))
}
document.addEventListener('keydown',e=>{
 if(!e.target.matches?.('.workSteps button'))return
 let names=$$('.workSteps button').map(b=>+b.dataset.step),i=names.indexOf(+e.target.dataset.step),n=names.length,step=names[{ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key]]
 if(step!=null){e.preventDefault();showStep(step,true)}
})
function shareDestination(){
 if(!book.length||view!=='routes'||!$('.workSteps'))return location.hash||(marketMode?'#cases':book.length?'#routes':'#chain/'+primaryKeys[num])
 const c=chapter(part),s=$('.workSteps [aria-selected=true]')?.dataset.step
 return '#routes/'+c.id+(s&&s!=='0'?'/s'+s:'')
}
const shareBook=()=>`<button class="bookShare" data-do="share" aria-label="复制链接" title="复制链接">${bookIcon('link')}<span>复制链接</span></button>`
function chapterDemo(c){
 const order=c.id==='logic'?[0,4,2,1,3]:[0,1,2,3]
 const icons={logic:['cpu','gpu','npu','mem','eye'],grip:['eye','path','grip','pulse']}[c.id]
 const detail={logic:[['logic/r0','CPU 架构'],['logic/r1','GPU 性能对比'],['logic/r2','NPU 算子'],['memory','存储层次'],['logic/r3','白平衡验证']],grip:[['perception','手眼标定'],['motion','运动控制'],['hand','手指传动'],['touch','力觉与触觉']]}[c.id]
 return `<section class="bookBox worked"><div class="bookTitle"><h2>${c.question}</h2>${c.id==='logic'?'<span class="exampleName">机型参考 · iPad Air M4</span>':''}</div>
 <div class="workSteps" role="tablist" aria-label="${c.question}">${each(order,i=>`<button role="tab" aria-label="${c.steps[i][0]}" id="stage-${i}" aria-selected="${!i}" aria-controls="desc-${i}" tabindex="${i?-1:0}" data-step="${i}">${icons?bookIcon(icons[i]):'<span>'+seq(i)+'</span>'}${c.id==='logic'?c.steps[i][0].replace(/^(CPU|GPU|ISP|NPU|内存) *(.*)$/,'$1<small>$2</small>'):c.steps[i][0]}</button>`)}</div>
 <div class="bench">${sceneFigure(c.id)}<div class="stepStack">${each(c.steps,([,v,desc,s],i)=>`<div class="panelForStep" id="desc-${i}" role="tabpanel" aria-labelledby="stage-${i}" aria-hidden="${!!i}"><strong>${v}</strong><div><p>${desc}</p><div class="stepLinks">${sourceLinks(s)}${detail?anchor('routes/'+detail[i][0],detail[i][1]+'' ,'deepLink'):''}</div></div></div>`)}</div>
 </div>${calcBlock(c.id)}</section>`
}
const tableHeading={logic:'数字逻辑的 11 类分工',architecture:'四个术语，四种判断依据',memory:'六类存储怎么选？',analog:'从物理量到电信号',design:'研发各环节交付什么？',fab:'五类关键工序',control:'同一片晶圆的五种检查',packaging:'封装环节与失效风险',tools:'整机与关键部件',materials:'不同材料如何验证？',grip:'抓取失败，从哪里查起？',form:'本体与集成方案',perception:'定位误差从哪里来？',motion:'五类计算与控制任务',joint:'拆开一个关节',hand:'五种手部设计选择',touch:'四种测力与接触感知方式',power:'从电池到关节',training:'四类数据与验证方法',delivery:'从演示到跨站点复制'}
function productLinks(ids){
 if(!ids)return ''
 return `<div class="productRoll" role="group" aria-label="相关企业与产品">${each(ids.split(' '),k=>anchor('co/'+k,`<b>${esc(map[k].name)}</b><span>${esc(map[k].prod)}</span>`,'productCo'))}</div>`
}
function chapterTable(c,i){
 const head=c.id==='grip'?['失败现象','排查方向','验证指标']:['类别','主要作用','验证指标']
 return `<section class="bookBox compRows"><div class="bookTitle"><h2>${tableHeading[c.id]}</h2><span>展开查看原理与来源</span></div>${c.id==='logic'?`<p class="taxonomy">CPU、GPU 和 NPU 描述的是分工。它们能集成在同一颗 SoC 上，也可以做成独立芯片。要比较 ASIC 和 FPGA，再看${anchor('routes/architecture','电路如何实现')}。</p>`:''}${c.caption?`<p class="tableCaption">${c.caption}</p>`:''}<div class="colLabels" aria-hidden="true">${each(head,x=>'<b>'+x+'</b>')}</div>
 ${each(c.rows,([label,job,metric,desc,path,ids,source],n)=>`${c.id==='logic'&&[0,4,6,8,10].includes(n)?'<h3 class="groupRow">'+({0:'计算与图像处理',4:'实时控制与信号处理',6:'网络与基础设施',8:'存储控制与接口',10:'板级逻辑'})[n]+'</h3>':''}<details id="entry-${n}" ${i==='r'+n?'open':''}><summary><strong>${label}</strong><span>${job}</span><span><em>验证指标　</em>${metric}</span></summary>
 <div class="rowMore"><p>${desc}</p>${sourceLinks(source)}${productLinks(ids)}<div class="rowRoute">${path?anchor((path.includes('/')?'routes/':'chain/')+path,(path.includes('/')?'技术详解':'查看产业链')+'' ,'deepLink'):''}</div></div></details>`)}
 <div class="scopeNote"><h3>阅读口径</h3><p>${c.note[0]}</p>${sourceLinks(c.note[1])}</div></section>`
}
function sceneButton(k){
 let [f,j]=k.split('/')
 return anchor('cases/'+k,`<span>客户场景</span><b>${scenes[f][j][0]} →</b>`,'sceneLink')
}
const bridges={
 logic:['motion/r4','机器人怎样分配推理和控制任务？'],
 architecture:['perception/r0','深度相机如何定位纸杯？'],
 analog:['joint/r0','电机怎样把电流变成力矩？'],
 perception:['logic/r3','像素从传感器出来后，ISP 做什么？'],
 motion:['logic/r4','MCU 为什么必须按时更新电流？'],
 joint:['analog','驱动器怎样测量并调节电流？'],
 power:['analog/r2','电能经过哪些功率器件？']
}
function otherTopic(id){
 const link=bridges[id]
 if(!link)return ''
 const z=slug==='semiconductor'?{slug:'robotics',name:'机器人'}:{slug:'semiconductor',name:'半导体'}
 return linkRow(z.name,`<a class="deepLink" href="${z.slug}.html#routes/${link[0]}">${link[1]} →</a>`)
}
function bookPage(c,i){
 const next=book[book.indexOf(c)+1]
 return `<div class="bookLayout">${bookRail(c)}<article><div class="bookHero"><div class="heroLead"><div class="eyebrow"><span>${c.group}</span>${shareBook()}</div><h1>${c.title}</h1><p>${c.intro}</p></div></div>${chapterDemo(c)}${fieldTest(c.id)}${chapterTable(c,i)}
 <section class="bookBox bookFurther"><h2>继续研究</h2>${linkRow('技术详解',each(c.tech,k=>{let [f,i]=k.split('/');return chip('routes/'+k,routes[f][i][0])}))}${linkRow('产业链',related(c.chains))}
 ${otherTopic(c.id)}${sceneButton(c.scene)}</section>${next?goNext('routes/'+next.id,next.label,'下一章 · '+next.group):''}</article></div>`
}
function subjectPage(f,i){
 let [name,title,what,parts,benefit,hard,measure,ids]=routes[f][i]
 let [pid,s,scene]=DB.sheets[f+'/'+i],c=chapter(pid)
 let peers=c.tech.filter(k=>k!==f+'/'+i)
 return `<div class="bookLayout">${bookRail(c)}<article class="techRead"><section class="bookBox">
 <div class="bookTitle">${anchor('routes/'+pid,'← '+c.label,'deepLink')}${shareBook()}</div>
 <h1>${title}</h1><p class="leadRead">${what}</p>
 <div class="techFacts">${small('核心组成',parts)}${small('解决的问题',benefit)}</div>
 <h2>难点在哪里？</h2><p>${hard}</p>
 <h2>怎样验证？</h2><p>${measure}</p>${sourceLinks(s)}
 ${ids?`<h2>关联企业与产品</h2><div class="techFirms">${each(ids.split(' ').filter(k=>map[k]),k=>`<div>${jump(k)}<span>${map[k].prod}</span></div>`)}</div><p class="finePrint">按产品和上下游能力收录，具体供货与客户关系见企业档案。</p>`:''}
 ${sceneButton(scene)}</section>
 <section class="bookBox bookFurther"><h2>相关条目</h2>${linkRow('技术详解',each(peers,k=>{let [f,i]=k.split('/');return chip('routes/'+k,routes[f][i][0])}))}${linkRow('产业链',related(techPath(f,i).map(p=>p.key)))}</section></article></div>`
}
function chainParent(key){
 const primary={joint:'joint',hand:'hand',touch:'touch',vision:'perception',emg:'training',gloves:'training',data:'delivery',etch:'tools',rf:'tools',chamber:'tools'}
 const c=primary[key]?chapter(primary[key]):book.find(c=>c.chains.includes(key)&&!['grip','form'].includes(c.id))
 return c?anchor('routes/'+c.id,'← '+c.label,'returnBook'):''
}
function chainDirectory(){
 const list=num===2?[
 ['芯片设计与产品','logic gpu memory nand hbm nor sense twod'],
 ['晶圆制造与核心部件','crystal coat litho etch strip pvd cvd implant cmp rf chamber'],
 ['检测、量测与封测','inspect overlay sem bond test'],
 ['材料与耗材','wafer mask resist wet gas precursor target slurry quartz pack substrate inp']
 ]:[['感知与执行','vision joint hand touch'],['数据采集与训练','emg gloves data']]
 return `<div class="readDirectory">${heading('产业链目录','选择一条产业链，按上游、中游、下游查看部件、企业与公开进展。',anchor('routes','技术图谱 →','deepLink'))}<div class="directoryLists">${each(list,([t,keys])=>`<section class="bookBox"><h2>${t}</h2>${each(keys.split(' '),key=>{let p=paths[key];return anchor('chain/'+key,`<strong>${p.title}</strong><span>${p.ids.length} 家企业　→</span>`,'directoryItem')})}</section>`)}</div></div>`
}
const buyerCases={
 2:[
 ['晶圆厂光刻部门','涂胶显影、曝光及量测设备','看跨机台套刻、缺陷率和稳定产能','fab','e3 e5'],
 ['晶圆厂刻蚀部门与设备厂','工艺腔室、射频系统、供气和真空部件','连续跑片后复测孔形、均匀性与恢复时间','tools','e6 e20'],
 ['存储器制造厂','沉积、深孔刻蚀和清洗工艺设备','检查孔底是否刻穿、侧壁是否变形','memory','e6'],
 ['晶圆厂良率与制程团队','光学检测、电子束复检与尺寸量测','同一批样片比捕获率、误报与吞吐','control','e12 e17'],
 ['封测厂或晶圆厂封装部门','减薄、键合、互连与测试能力','检查接点、翘曲和热循环后良率','packaging','e15 m12 m14']
 ],
 3:[
 ['晶圆厂光刻工艺部门','掩膜版、胶及配套化学品','跨批次比较工艺窗口与刻后尺寸','materials','m2 e5'],
 ['晶圆厂薄膜和刻蚀部门','高纯特气、靶材和前驱体','追踪终端纯度、颗粒和最终膜质','materials','e6'],
 ['晶圆厂或封装厂','抛光液、抛光垫及配套设备','在相同图形上对比去除率与划伤','materials','m7 m6 e10'],
 ['封装测试厂','载板、贴片膜和底填材料','回流后测翘曲、分层与热循环寿命','packaging','m13 m12 m14']
 ],
 4:[
 ['服务器、终端及固态硬盘厂商','DRAM、闪存、主控或存储模组','满载带宽、稳态写入和数据保持','memory','c1 c4 c16'],
 ['加速器设计商与服务器集成商','高带宽内存、先进封装与整机集成','固定模型和精度比较单卡吞吐、扩展效率和能耗','logic','c9 e15 m12'],
 ['芯片设计公司与设备品牌方','IP 授权、晶圆代工与封装测试服务','从样片功能到批量良率、交期和单颗成本','design','sm'],
 ['车企、一级供应商或终端厂商','传感器、计算平台、工具链与软件','在目标设备上测最坏延迟、功耗和稳定性','architecture','c11']
 ],
 5:[
 ['整机厂与关节模组厂','驱动器、电机、传动机构和反馈系统','带载循环后的温升、回差与故障率','joint','r11 r14'],
 ['整机厂或抓取工站集成商','灵巧手、相机、触觉与抓取控制','同一杯型换装液量，统计滑落、压坏和恢复次数','grip','r16'],
 ['人机交互与具身数据团队','肌电设备、姿态和触觉采集系统','换人重戴后的识别误差与跨模态时间差','training','r7 r10'],
 ['机器人研发与部署团队','质检后的示范轨迹、模型和适配服务','留出新物体和新本体，比较适配所需样本','training','r10'],
 ['仓储运营商或连锁门店','含系统接入和运维的完整工作站','每班合格单量、异常接管时间和单均成本','delivery','r3 r4']
 ]
}
function fieldCases(f,i){
 let set=scenes[f],[name,t,...rows]=set[i],[buyer,product,test,section,idList]=buyerCases[f][i],ids=idList.split(' ')
 const here=docs.filter(d=>ids.includes(d[4])),other=docs.filter(d=>!ids.includes(d[4]))
 return heading('客户买什么，怎样验收？','按产品类别列举相关企业，供货关系、金额和交付阶段以披露原文为准。',fieldTabs(f))+
 `<div class="pills">${each(set,([t],j)=>anchor('cases/'+f+'/'+j,t,j===i?'on':''))}</div>
 <section class="paper"><h3>${t}</h3><div class="buyerFacts">${small('典型买方',buyer)}${small('交付内容',product)}${small('验收重点',test)}</div>
 <div class="steps scene">${each(rows,([k,title,p,ids],j)=>`<article><span class="index">${seq(j)}　${k}</span><h4>${title}</h4><p>${p}</p>${cs(ids)}</article>`)}</div>
 ${anchor('routes/'+section,'技术图谱 · '+chapter(section).label+'' ,'deepLink')}</section>`+
 records(here,'相关环节的企业披露')+`<details class="moreDocs"><summary>本行业其他披露（${other.length}）</summary>${records(other,'其他环节')}</details>`+goNext('money/'+f,'比较市场与企业成本')
}


const {slug,number:num,guide,gaps,atlas,docs,firms,fiscal,economics,lessons,scenes,routes,fs,headings,papers}=DB
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const map=Object.fromEntries(firms.map(c=>[c.id,c])),paths=Object.fromEntries(atlas.map(p=>[p.key,p]))
const unique=a=>[...new Set(a.filter(Boolean))], seq=i=>String(+i+1).padStart(2,'0'), esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const numfmt=(n,d=2)=>Number(n).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d}),labels=['量子科技','可控核聚变','设备','材料','芯片设计','人形机器人']
const nav=homeMode?{firms:'全行业企业库',funds:'全行业融资追踪'}:marketMode?{cases:'客户场景',facilities:'大设施',deals:'项目库',funds:'融资追踪',chain:'产业链',firms:'企业库',money:'市场与成本',gaps:'关键瓶颈',routes:'技术路线',learn:'原理图解'}:{chain:'产业拆解',gaps:'关键瓶颈',learn:'原理图解',routes:'技术图谱',cases:'场景与采购',money:'市场与成本',firms:'企业库',funds:'融资追踪'}
const levels=['上游','中游','下游'],ledger=firms.flatMap(c=>c.events.map(e=>({...e,c}))).sort((a,b)=>b.date.localeCompare(a.date))
const panel=$('#panel'),main=$('#content'),menubar=$('#menubar')
let stars=new Set, view='',part='',item='',tab='',filter={},page=1,active='',localGroup='',lastHref='',shown=[],currentCompany='',subFilter='',beforeHash='',savedY=0
try{stars=new Set(JSON.parse(localStorage.getItem('focus')||'[]'))}catch{}
const fav=id=>`<button class="star ${stars.has(id)?'marked':''}" data-star="${id}" title="${stars.has(id)?'取消关注':'关注公司'}" aria-label="${stars.has(id)?'取消关注':'关注'}${esc(map[id].name)}">${stars.has(id)?'★':'☆'}</button>`
function countStars(){$('#nstar').textContent=firms.filter(c=>stars.has(c.id)).length||''}
const each=(a,fn)=>a.map(fn).join(''), anchor=(hash,text,cl='')=>`<a href="${target(hash)}" class="${cl}">${text}</a>`
const chip=(k,t)=>anchor(k,t,'chip')
const button=(k,id,n,on=false)=>`<button data-${k}="${esc(id)}" class="${on?'on':''}" aria-pressed="${on}">${n}</button>`
const jump=(c,t)=>Object.hasOwn(map,c)?anchor('co/'+c,esc(t||map[c].name),'company'):''
const cs=a=>`<div class="coms">${each(unique(typeof a==='string'?a.split(' '):a),k=>jump(k))}</div>`
const ref=(u,t)=>/^https?:\/\//.test(u)?`<a class="ref" target="_blank" rel="noreferrer noopener" href="${esc(u)}">${esc(t)}</a>`:''
const refs=a=>each(a,([t,u])=>ref(u,t))
const citation=a=>`<div class="sources"><b>资料依据</b>${refs(a)}</div>`
const related=keys=>each(unique(keys).filter(k=>paths[k]),k=>chip('chain/'+k,paths[k].title))
const small=(t,p)=>`<div class="bit"><h4>${t}</h4><p>${p}</p></div>`
const goNext=(k,text,desc='')=>`<a class="next" href="#${k}"><div><small>${desc||'继续阅读'}</small><b>${text}</b></div></a>`
const heading=(h,p,s='')=>`<div class="heading"><div><h2>${h}</h2><p>${p}</p></div>${s}</div>`
const fieldTabs=(i,k=view)=>fs.length>1?`<div class="fields">${each(fs,f=>anchor(k+'/'+f,labels[f],f===i?'on':''))}</div>`:''
const sel=(key,caption,arr,val='',cl='')=>`<select class="${cl}" aria-label="${caption||"选择成本样本"}" data-sel="${key}">${caption?`<option value="">${caption}</option>`:''}${each(arr,r=>{let [k,t]=Array.isArray(r)?r:[r,r];return `<option value="${esc(k)}" ${String(k)===String(val)?'selected':''}>${esc(t)}</option>`})}</select>`
const linkRow=(label,content)=>content?`<div class="linkrow"><b>${label}</b><div>${content}</div></div>`:''
const trace=(a)=>`<div class="trace">${each(a,(x,i)=>`<div><small>${i===0?'起因':i===a.length-1?'影响':'传导'}</small>${x}</div>`)}</div>`
const empty=(s)=>`<div class="empty">${s}</div>`
const explain=`<details class="method"><summary>如何判断“卡脖子”？</summary><p>先查有没有明确的外部供给限制，再看国内同类产品在同一工况下是否通过验证，最后看连续运行、复购和全周期成本。下列类型标注的是主要约束，没有按严重度打分。</p><p><b>出口许可</b> 有公开条目涉及特定设备，需按时间、型号和目的地核对。许可要求不等于全面禁售。<b>工程难点 / 前沿研究</b> 说明性能或科学验证的障碍，不能据此推定依赖进口。<b>客户验证 / 商业验证</b> 分别看产品能否导入和用户是否愿意持续付费。</p><p>影响路径与验证问题为研究判断。公司按技术方向列举，所列资料只支持各自披露的事实，未公开的供货关系与市场份额不做推定。</p></details>`
const allG=i=>gaps.map((g,j)=>[j,g]).filter(([,g])=>!i||g.group===i||g.kind===i)
const status=g=>`<span class="flag ${g.kind==='出口许可'?'amber':''}">${g.kind}</span>`
function cards(i){
 const g=gaps[i], items=allG(localGroup)
 const top=`<div class="issuefilter"><div class="pills">${each(['',...unique(gaps.map(g=>g.group))],s=>button('cat',s,s||'全部 '+gaps.length,s===localGroup))}</div>${sel('constraint','全部约束类型',unique(gaps.map(g=>g.kind)),localGroup)}</div>`
 const rail=`<div class="rail">${each(items,([j,b])=>anchor('gaps/'+j,`<small>${seq(j)}</small><span>${b.name}</span><i>›</i>`,i===j?'on':''))}</div>`
 const direct=g.ids.map(id=>map[id]).filter(Boolean)
 const matches=num===1?qp.filter(r=>r.firms.some(id=>g.ids.includes(id))&&r.scenes.some(k=>qOne(k).stages.some(t=>g.paths.includes(t.split('/')[0])))):docs.filter(r=>g.ids.includes(r[4])&&r[0].split(' ').some(k=>g.paths.includes(k)))
 const audit=`<div class="gapbody"><article class="paper gap"><div class="paperline"><div><span class="index">${seq(i)} / ${gaps.length}</span>　${g.group}　·　${g.name}</div><div class="actions">${status(g)}<button class="copyLink" data-do="share">复制本页链接</button></div></div>
 <h3>${g.q}</h3><p>${g.why}</p>${trace(g.flow)}
 <div class="evidence">${small(num===2||num===0?'公开证据与国内进展':'目前能确认什么',g.cn)}${small('下一步看什么',g.measure)}</div>
 ${g.ids.length?linkRow('相关企业',cs(g.ids)):''}${linkRow('对应产业链',related(g.paths))}
 ${citation(g.refs)}
 ${direct.length?`<div class="actions dbshort">${chip('firms/gap-'+i,'查看 '+direct.length+' 家相关企业')}${chip('funds/gap-'+i,'相关企业融资 '+direct.reduce((n,c)=>n+c.events.length,0)+' 条')}</div>`:'<p class="note">尚未收录能直接对应这个瓶颈的企业，相关环节可从产业链继续查阅。</p>'}</article>
 ${matches.length?`<details class="linkedDocs"><summary>相关项目与披露 · ${matches.length} 条</summary>${num===1?each(matches,qMini):records(matches,'按企业与链条交叉匹配')}</details>`:''}</div>`
 return heading(['量子计算，难在把系统做大','从实验装置到电站，哪一步最难？','哪些环节制约先进芯片量产？','从演示到连续作业，难在哪？'][num],['先看低温系统的供给限制，再看读出、控制与纠错。通信和测量单独评估。','按磁体、反应维持、排热维护和售电逐步看。工程共性难题与进口依赖分开判断。','先分清有出口许可要求的设备和仍需客户验证的国产产品，再逐项看替代证据。','分别看硬件寿命、感知精度、数据可用性和整机经济性。'][num],explain)+top+`<div class="split">${rail}${audit}</div>`+goNext('learn',guide[0][5],'从原理开始')
}
function lessonsPage(f,i){
 let [,,q,,cap,h,p]=guide[0],a=lessons[f][i]
 return heading(h,p)+`<div class="steps">${each(guide.slice(1),([n,b,t,k],j)=>`<article><span class="index">STEP　${seq(j)}</span><h3>${n}</h3><p>${b}</p>${anchor('chain/'+k,t+'','minor')}</article>`)}</div>
 <div id="experiments" class="paper lesson"><div class="subhead"><h3>交互实验</h3>${fieldTabs(f)}</div>
 <div class="pills">${each(lessons[f],([t],j)=>anchor('learn/'+f+'/'+j,t,j===i?'on':''))}</div>
 <div class="two"><div><h3>${a[1]}</h3>${each(a.slice(2,5),t=>'<p>'+t+'</p>')}<details><summary>${a[5]}</summary><p>${a[6]}</p></details></div><div class="demo"><div class="subhead"><b id="dt"></b><small id="ds"></small></div><div id="svg"></div><div class="mini"></div><p id="note" aria-live="polite"></p></div></div>${citation(papers[f])}</div>`+goNext('routes/'+f,['四种计算路线怎样选？','比较五种装置方案','按技术环节找零部件','把信号、执行器与整机连起来'][num])
}
const techPath=(f,i)=>atlas.filter(p=>p.f===f&&p.tech.includes(i))
const rail=(list,fn,i)=>`<aside class="rail">${each(list,([n],j)=>anchor(fn(j),`<small>${seq(j)}</small><span>${n}</span><i>›</i>`,j===i?'on':''))}</aside>`
function routePage(f,i){
 let [n,t,p,d,e,g,h,ids]=routes[f][i], list=routes[f],pairs=techPath(f,i),current=new Set(pairs.map(z=>z.key))
 const compare=`<details class="compare paper" ><summary>${num===0?'四种量子计算路线对照':num===1?'五种装置路线对照':'展开'+list.length+'项横向对照'}</summary><div class="responsive"><table><thead><tr><th>方向</th><th>关键部件</th><th>主要难点</th><th>比较指标</th></tr></thead><tbody>${each(list.slice(0,num===0?4:undefined),(a,j)=>`<tr><td>${anchor('routes/'+f+'/'+j,a[0]+'','minor')}</td><td>${a[3]}</td><td>${a[5]}</td><td>${a[6]}</td></tr>`)}</tbody></table></div></details>`
 return heading(['四种载体，四套硬件','先看怎样约束燃料','从整机拆到零部件','从关节传动到操作模型'][num],
 ['前四项用于计算。密钥分发与精密测量是独立应用，采用不同的验收指标。','托卡马克与仿星器靠磁场约束。球形托卡马克是托卡马克的一个分支。激光惯性路线换用短时压缩。','设备负责加工，材料决定工艺表现，芯片设计决定要实现的功能。三条线可以交叉查看。','先比较三种灵巧手传动，再对照腕部、手指与示范者分别提供什么信号。'][num],fieldTabs(f))+`<div class="split">${rail(list,j=>'routes/'+f+'/'+j,i)}<div class="paper"><div class="over">${n}</div><h3>${t}</h3><p>${p}</p>${small('关键构成',d)}<div class="evidence">${small('有哪些优势',e)}${small('最难做的部分',g)}</div>${small('验证指标',h)}${linkRow('代表企业',cs(ids))}${linkRow('相关产业链',related([...current]))}${linkRow('关键瓶颈',gapLinks([...current]))}${citation(papers[f])}</div></div>`+compare+goNext('chain/'+(pairs[0]?.key||atlas[0].key),'查看上下游与对应企业')
}
function gapLinks(ks){return each(gaps.map((g,i)=>g.paths.some(k=>ks.includes(k))?chip('gaps/'+i,g.name):'').filter(Boolean).slice(0,5),v=>v)}
const recordsFor=p=>docs.filter(d=>d[0].split(' ').includes(p.key))
function records(list,title='采购与交付记录'){
 return list.length?`<section class="paper records"><div class="subhead"><h3>${title} <small>${list.length}</small></h3></div><p class="note">${book.length?'按相关企业收录，含产品进展、适配和公司整体业绩。仅有明确项目与买方的记录能作为该场景订单的依据。':'中标、发运、技术适配与收入确认分列。金额沿用公告口径。'}</p>
 ${each(list,([k,d,b,t,id,m,s,u])=>`<div class="record"><div><span class="flag">${s}</span><small>${d}</small></div><div><b>${b}</b><p>${t}</p></div><div>${jump(id)}<small>${m}</small></div>${ref(u,'原文')}</div>`)}</section>`:''
}
function cases(f,i){
 if(book.length)return fieldCases(f,i)
 let set=scenes[f], [name,t,...rows]=set[i]
 return heading('谁在采购，交付了什么？','下方采购记录可查交付进度和原文。',fieldTabs(f))+`<div class="pills">${each(set,([t],j)=>anchor('cases/'+f+'/'+j,t,j===i?'on':''))}</div><section class="paper"><h3>${t}</h3><div class="steps scene">${each(rows,([k,title,p,ids],j)=>`<article><span class="index">${seq(j)}　${k}</span><h4>${title}</h4><p>${p}</p>${cs(ids)}</article>`)}</div></section>`+records(docs.filter(d=>d[0].split(' ').some(x=>paths[x]?.f===f)),'本板块全部记录')+goNext('money/'+f,'比较市场与企业成本')
}


const cash=v=>v==null?'未单列':v>=1?numfmt(v)+' 亿':numfmt(v*1e4)+' 万'
function money(f,k){
 const [t,n,u,p,s,d,v,rows]=economics[f],sum=rows.reduce((a,x)=>a+x[1],0)
 const scope=Object.hasOwn(paths,k)&&paths[k].f===f?k:'', pool=fiscal.filter(r=>r.f===f&&(!scope||r.keys.includes(scope))), pick=pool.find(r=>r.j===+k&&r.m!=null)||pool.find(r=>r.b)||pool.find(r=>r.m!=null)
 const picker=sel('costScope','全部细分链条',atlas.filter(p=>p.f===f).map(p=>[p.key,p.title]),scope)
 const ranked=sel('rank','按原顺序', [['r','营收从高到低'],['c','成本从高到低'],['m','毛利率从高到低']])
 const scopedDocs=scope&&num!==1?records(recordsFor(paths[scope]),'本环节项目与公开披露'):''
 const meta=`<div class="paper budget"><div class="over">${f===1?'2024–2026':'2025'}　/　${labels[f]}</div><h3>${s}</h3><p>${d}</p><div>${each(rows,([t,n,url])=>`<div class="barrow"><span>${url?ref(url,t):t}</span><span class="bar"><i style="width:${n/sum*100}%"></i></span><b>${numfmt(n)} 万</b><em>${numfmt(n/sum*100,1)}%</em></div>`)}</div>${v?ref(v,'成本取数来源'):'<small>各项点击查看对应披露</small>'}</div>`
 const unit=pick?.m!=null?unitCost(pick):''
 return heading('从市场看需求，从成本看上游','市场规模、企业分部、采购样本使用不同分母。金额未特别标明时为人民币，毛利还需扣除研发、销售等费用才能推算利润。',fieldTabs(f))+
 `<div class="moneygrid"><div class="metric"><span>2025　/　${t}</span><h3>${n}</h3><p>${p}</p>${ref(u,'统计来源')}</div>${meta}</div>
 <div class="paper" id="finance"><div class="subhead"><h3>2025 年分业务收入与成本</h3><div class="actions">${picker}${ranked}</div></div><p class="note">上方为板块参照，下表按细分链条筛选。业务存在重叠，请勿加总。</p>
 <div class="responsive"><table><thead><tr><th>企业 / 产品</th><th>营收</th><th>营业成本</th><th>毛利率</th><th>数据范围</th></tr></thead><tbody>${each(pool,r=>`<tr data-fiscal="${r.j}"><td>${jump(r.id)}<br>${anchor('chain/'+r.keys[0],r.t+'')}</td><td>${cash(r.r)}</td><td>${cash(r.c)}</td><td>${r.m==null?'未单列':anchor('money/'+f+'/'+r.j,numfmt(r.m)+'%','minor')}</td><td>${r.n} ${ref(r.u,'来源')}</td></tr>`)}</tbody></table></div>${pool.length?'':empty('此环节暂无可单列的收入或成本数据。')}</div>${unit}${scopedDocs}
 ${f===1?goNext('learn/1/2','用交互算例看净发电','用厂内自用电推算净输出'):goNext('firms','查看公司产品与验证进度')}`
}
function unitCost(r){
 const vals=r.b||[1],sum=vals.reduce((a,b)=>a+b,0),cost=vals.map(v=>(100-r.m)*v/sum)
 const ts=r.b?r.id==='c4'?['原材料','加工成本']:['直接材料','直接人工','制造费用',r.id==='r14'?'委外加工':'质保等']:['营业成本']
 return `<div class="paper" id="unit"><div class="subhead"><h3>每卖出 100 元，留下多少毛利？</h3>${sel('unit','',fiscal.filter(x=>x.f===r.f&&x.m!==null).map(x=>[x.j,map[x.id].name+' · '+x.t]),r.j)}</div><p>${map[r.id].name} · ${r.t}　按披露毛利率换算，金额单位为元。</p><div class="stack">${each([...cost,Math.max(0,r.m)],(v,i)=>`<i style="flex:${v};background:var(--b${i})"></i>`)}</div><div class="pieces">${each([...cost,r.m],(v,i)=>`<span><i style="background:var(--b${i})"></i>${i===cost.length?'毛利':ts[i]} <b>${numfmt(v)}</b></span>`)}</div><small>${r.m<0?'营业成本超过收入，图条显示成本总额，毛利为负。':r.b?'成本项按分项占比折算，存在四舍五入尾差。':'分项成本未在这里拆分。'} ${ref(r.u,'来源')}</small></div>`
}
const byCompany=c=>atlas.filter(p=>p.ids.includes(c.id)||homeMode&&p.stages.flat().some(x=>x.cross?.some(z=>z.id===c.id)))
const roles=(c,k='',f='')=>unique(byCompany(c).filter(p=>(!k||k===p.key)&&(f===''||p.f==f)).flatMap(p=>levels.filter((_,i)=>p.stages[i].some(x=>(x.ids.includes(c.id)||homeMode&&x.cross?.some(z=>z.id===c.id))))))
const has=(s,k)=>!k||k.trim().toLowerCase().split(/\s+/).every(w=>s.toLowerCase().includes(w))
const companyText=c=>[c.name,c.client?.target,c.client?.repeat,...(c.client?qByFirm(c.id).map(r=>r.short+' '+r.buyer):[]),c.city,c.year,c.route,c.prod,c.person,c.holder,c.status,c.use,c.wall,c.proof,c.watch,labels[c.f],...docs.filter(r=>r[4]===c.id).map(d=>d[2]+d[3]),...gaps.filter(g=>g.ids.includes(c.id)).map(g=>g.name),...(c.focus||[]),...byCompany(c).map(p=>p.title)].join(' ')
const infoText=e=>[e.round,e.amount,e.invest,e.detail,e.date,e.kind].join(' ')
function library(fund,k){
 const subset=Object.hasOwn(paths,k)?' · '+paths[k].title:filter.gap!=null?' · '+gaps[filter.gap].name:''
 const filters=`${fs.length>1?sel('field','所有板块',fs.map(i=>[i,labels[i]]),filter.field):''}
 ${sel('path','全部产业链',atlas.map(p=>[p.key,p.title]),filter.path)}
 ${sel('level','上下游',levels,filter.level)}
 ${sel('city','全部城市',unique(firms.flatMap(x=>x.city.split('/'))).sort((a,b)=>a.localeCompare(b,'zh-CN')),filter.city)}`
 const coPills=`<div class="pills">${each(['全部企业','核心详解','创业精选','我的关注'],(x,i)=>button('subset',i,x,(filter.group||0)===i))}</div>`
 const extra=`<details class="filterMore"  ${filter.more?'open':''}><summary>更多筛选${filter.path||filter.city||filter.field||filter.level||filter.size||filter.currency||(fund&&filter.group)||filter.order||filter.prod||filter.invest||filter.holder||filter.person?" · 已设置":""}</summary>${fund?coPills:""}<div class="filters">${fund?filters+sel("currency","金额币种",unique(ledger.map(e=>e.currency)),filter.currency)+sel("size","人民币规模",["10 亿及以上","1 亿至不足 10 亿","不足 1 亿","概数或未单列"],filter.size):""}
 ${each([['person','团队或创始人'],['holder','股东或出资人'],['invest','融资参与方'],['prod','产品或部件']],([n,t])=>`<input type="search" placeholder="${t}" aria-label="${t}" data-key="${n}" value="${esc(filter[n])}">`)}
 ${fund?'':sel('hasEvent','融资收录情况',['有记录','暂无记录'],filter.hasEvent)}
 ${sel('order','默认排序',fund?['披露时间升序','成立时间降序']:['成立时间降序','成立时间升序','融资记录数降序'],filter.order)}
 </div></details>`
 const notice=filter.gap!=null?`<p class="scopeNote">${anchor('gaps/'+filter.gap,'返回瓶颈分析')}　仅筛选该条目列出的企业。公司融资的用途以原披露为准。</p>`:''
 const chooser=`<div class="toolsdb"><button data-do="reset">清除筛选</button><button class="primary" data-do="csv">导出 CSV</button></div>`
 return heading((homeMode?'全行业 · ':'')+(fund?'融资追踪':'企业库')+subset,fund?'按披露时间倒序，保留原币。合并与累计金额单独标记。':'点企业名查看产品、客户、技术壁垒与融资。',chooser)+
 `<div class="paper directory ${fund?'fundDir':''}">${notice}${fund?'<div class="fundQuick">'+anchor("funds","全部时间",!filter.year?"on":"")+anchor("funds/december","12 月披露",filter.year==="2026-12"?"on":"")+'</div>':coPills}
 <div class="filters"><input type="search" id="query" aria-label="检索企业和投资方" placeholder="${fund?'搜索企业、投资方、轮次…':'搜索企业、产品、创始人…'}" value="${esc(filter.kw)}">
 ${fund?sel('year','披露时间',['2026-12','2026 年四季度','2026 年下半年',...unique(ledger.map(e=>e.date.slice(0,4)))],filter.year)+sel('kind','全部轮次',unique(ledger.map(e=>e.kind)),filter.kind)+sel('scope','金额口径',unique(ledger.map(eventScope)),filter.scope):filters+sel('age','成立时间',['2024 年起','2020 至 2023 年','2020 年前'],filter.age)+sel('progress','商业化线索',unique(firms.map(c=>c.status)),filter.progress)}
 </div>${extra}<div id="results"></div></div>`
}
function amount(e){
 if(e.currency!=='人民币')return e.currency==='金额未列'?'概数或未单列':''
 let n=parseFloat(e.amount.replace(/[^0-9.]/g,''))*(e.amount.includes('亿')?1:0.0001)
 return /近|约|超|数|级|逾|以上|多|累计/.test(e.amount)||!Number.isFinite(n)?'概数或未单列':n>=10?'10 亿及以上':n>=1?'1 亿至不足 10 亿':'不足 1 亿'
}
function results(){
 let {group:b,kw,city,level,path,year,kind,age,progress,currency,size,field}=filter,fund=view==='funds'
 function ok(c,e){
  let y=parseInt(c.year)
  return (filter.gap==null||gaps[filter.gap]?.ids.includes(c.id))&&(!filter.hasEvent||(filter.hasEvent==='有记录'?c.events.length:!c.events.length))&&has(c.person||'',filter.person)&&has(c.holder||'',filter.holder)&&has((e?[e]:c.events).map(x=>x.invest).join(' '),filter.invest)&&has([c.prod,c.route,...byCompany(c).flatMap(p=>p.stages.flat().filter(x=>x.ids.includes(c.id)).map(x=>x.label))].join(' '),filter.prod)&&
  (!field||c.f==field||byCompany(c).some(p=>p.f==field))&&(!path||byCompany(c).some(p=>p.key===path))&&(!level||roles(c,path,field).includes(level))&&(!city||c.city.split('/').includes(city))&&(!b||(b===1?c.focus:b===2?c.career:stars.has(c.id)))&&
  (fund?(!year||(year==='2026 年四季度'?e.date>='2026-10':year==='2026 年下半年'?e.date>='2026-07':e.date.startsWith(year)))&&(!filter.scope||eventScope(e)===filter.scope)&&(!kind||e.kind===kind)&&(!currency||e.currency===currency)&&(!size||amount(e)===size):(!age||(age==='2024 年起'?y>=2024:age==='2020 年前'?y<2020:y>=2020&&y<=2023))&&(!progress||c.status===progress))&&has(companyText(c)+' '+(e?infoText(e):c.events.map(infoText).join(' ')),kw)
 }
 shown=fund?ledger.filter(e=>ok(e.c,e)):firms.filter(c=>ok(c)).sort((x,y)=>Number(!!y.focus)-Number(!!x.focus))
 if(filter.order==='披露时间升序')shown.reverse()
 if(filter.order?.startsWith('成立时间'))shown.sort((a,b)=>(filter.order.endsWith('升序')?1:-1)*String((a.c||a).year).localeCompare(String((b.c||b).year)))
 if(filter.order==='融资记录数降序')shown.sort((a,b)=>b.events.length-a.events.length)
 const n=shown.length, np=Math.ceil(n/12)
 page=Math.min(Math.max(1,np),page)
 const name=c=>`<div><b>${jump(c.id)}${c.focus?'<em>详解</em>':''}</b><small>${c.city}${c.year==='待核'?'':' · '+c.year}</small></div>`
 const header=fund?['时间与轮次','企业与产品','披露金额','投资方','来源']:['企业 / 成立','产品与位置',marketMode?(num===1?'客户与合作方向':'潜在客户方向'):'创始团队或沿革','进展与最近收录融资','关注']
 $('#results').innerHTML=`<div class="summary"><b>${n} ${fund?'条记录':'家企业'}</b><span>${fund?'点企业名看产品与客户':'创业精选为编辑选取，未按估值排名'}</span></div>`+(n?`<div class="db ${fund?'fund':''}"><div class="dhead">${each(header,s=>'<b>'+s+'</b>')}</div>${each(shown.slice((page-1)*12,page*12),x=>{let c=fund?x.c:x,e=c.events[0];return fund?fundingTableRow(x):`<div class="dline">`+`${name(c)}<div>${c.prod}<small>${roles(c,path,field).join(' / ')||c.route}</small></div><div>${marketMode?c.client.target:c.person||'暂未核实'}</div><div>${c.status}<small>${e?e.date+'　'+e.round+' · '+e.amount:'暂未收录融资'}</small></div>${fav(c.id)}`+'</div>'})}</div><div class="pages">${np<=1?'':each(Array.from({length:np},(_,i)=>i+1),i=>button('page',i,i,i===page))}</div>`:empty('暂无符合条件的记录。可更换关键词或清除筛选。'))
}
function download(){
 const fund=view==='funds'
 let lines=[fund?['披露时间','公司','城市','成立','轮次','类别','金额','金额口径','投资方','说明','原文']:['公司','城市','成立','产品','细分链条','角色','团队或沿革','股东线索','场景','难点','进展','验证','来源']]
 for(let x of shown){let c=x.c||x;lines.push(fund?[x.date,c.name,c.city,c.year,x.round,x.kind,x.amount,eventScope(x),x.invest,x.detail,x.urls.join(' ')]:[c.name,c.city,c.year,c.prod,byCompany(c).map(p=>p.title).join(' / '),roles(c).join(' / '),c.person,c.holder,c.use,c.wall,c.proof,c.watch,c.refs.map(x=>x[1]).concat(c.links).join(' ')])}
 if(marketMode&&!fund){lines[0].push(num===1?'客户与合作方向':'潜在客户方向','复购观察','关联记录编号');shown.forEach((c,i)=>lines[i+1].push(c.client.target,c.client.repeat,qByFirm(c.id).map(r=>r.id).join(' ')))}
 const s=lines.map(row=>row.map(v=>'"'+String(v??'').replace(/^[=@+\-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',s],{type:'text/csv;charset=utf-8;'}));a.download=guide[0][0]+'_'+nav[view]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const closeBar=t=>`<div class="modalhead"><b>${t}</b><button data-do="close" aria-label="关闭">×</button></div>`
function popup(s){panel.innerHTML=s;if(!panel.open)panel.showModal();panel.scrollTop=0}
function profile(id){
 let c=map[id];currentCompany=id
 let keys=byCompany(c).map(p=>p.key),rows=c.client?[]:docs.filter(d=>d[4]===id),fisc=fiscal.filter(r=>r.id===id)
 let urls=new Map([...c.refs.map(([t,u])=>[u,t]),...c.links.map((u,i)=>[u,'团队与股权 '+(i+1)])])
 let steps=c.focus||[]
 popup(closeBar(guide[0][0]+'　/　企业档案')+`<div class="modalbody"><div class="subhead"><h2>${c.name} ${fav(id)}</h2><button data-do="copy">复制档案链接</button></div>
 <p>${[c.city,c.year==='待核'?'':c.year,roles(c).join(' / ')||c.route].filter(Boolean).join('　·　')}　<span class="flag">${c.status}</span></p><div class="pills">${each([['biz','产品与壁垒'],['own','团队与股东'],['cap','融资 '+c.events.length],['proof','商业化与来源']],([k,t])=>button('section',k,t))}</div>
 <section id="biz"><h3>${c.prod}</h3><p>${c.use}</p>${c.client?qContacts(c):steps.length?small('应用场景 · '+steps[0],steps[1]):''}${small('主要壁垒',c.wall)}${c.client?'':small('跟进指标',steps[2]||c.watch||'跟踪实际交付与复购。')}${linkRow('所在链条',related(keys))}${linkRow('直接相关瓶颈',gaps.map((g,i)=>g.ids.includes(id)?chip('gaps/'+i,g.name):'').join(''))}</section>
 <section id="own"><h3>团队与股东</h3>${small('创始团队 / 关键人物 / 沿革',c.person||'未核实创始人，暂不按法定代表人填报。')}${small('股东与出资线索',c.holder||'暂未核实股东清单。')}<small>所列为公开披露时点的部分信息。创始人、实控人和投资方身份分别判断。</small><div class="sources">${each(c.links,(u,i)=>ref(u,'资料 '+(i+1)))}</div></section>
 <section id="cap"><h3>融资时间线</h3>${each(c.events,e=>`<div class="event"><small>${e.date}　·　${e.kind}</small><h4>${e.round}　${e.amount}</h4><p>${e.invest||'未列投资方'}</p><p>${e.detail}</p>${each(e.urls,(u,i)=>ref(u,'融资原文 '+(i+1)))}</div>`)||'<p>未收录可核实的融资事件，不能据此判断从未融资。</p>'}</section>
 <section id="proof"><h3>商业化与项目</h3><p>${c.proof||c.status}</p>${each(rows,d=>`<div class="event"><small>${d[1]}　${d[6]}</small><h4>${d[2]}　·　${d[5]}</h4><p>${d[3]}</p>${ref(d[7],'查看项目')}</div>`)}${each(fisc,r=>'<p>'+anchor('money/'+r.f+'/'+r.j,'2025 年 '+r.t+' · '+cash(r.r)+'','minor')+'</p>')}<h4>更多原始资料</h4><div class="refset">${each(Array.from(urls),([u,t])=>ref(u,t.slice(0,38)||'原文'))}</div></section></div>`)
}


function search(){
 popup(closeBar('搜索 · '+guide[0][0])+`<div class="modalbody"><input type="search" id="ask" placeholder="搜产品、工序、公司、创始人、股东或投资机构" aria-label="页内检索"><div class="pills">${each([['制冷','纠错','合肥','光子'],['BEST','磁体','偏滤器','合肥'],['逻辑芯片','刻蚀','光刻胶','HBM','AFM','合肥'],['抓取','肌电','灵巧手','丝杠','触觉']][num]||['合肥','制冷','光刻','BEST','肌电'],x=>button('suggest',x,x))}</div><div id="matches"></div></div>`)
 $('#ask').focus();matchResults('')
}
function matchResults(s){
 let out=[],put=(n,a)=>{if(a.length)out.push(`<h4>${n}　${a.length}</h4>`+a.join(''))}
 let hit=(k,t,d)=>anchor(k,`<b>${esc(t)}</b><small>${esc(d)}</small>`,'hit')
 bookSearch(s,put,hit)
 facSearch(s,put,hit)
 qSearch(s,put,hit)
 if(!s.trim()){put('从关键瓶颈开始',gaps.map((g,i)=>hit('gaps/'+i,g.name,g.kind)))}
 else{
 put('关键瓶颈',gaps.flatMap((g,i)=>has([g.name,g.group,g.kind,g.q,g.cn,g.why,g.measure].join(' '),s)?[hit('gaps/'+i,g.name,g.kind)]:[]))
 put('零部件与应用',atlas.flatMap(p=>p.stages.flatMap((stage,i)=>stage.flatMap((x,j)=>has(x.label+' '+x.notes.join(' '),s)?[hit('chain/'+p.key+'/'+i+'-'+j,x.label,p.title+' · '+levels[i])]:[]))).slice(0,10))
 put('产业链',atlas.filter(p=>has(p.title+p.g+p.wall+p.stages.flat().map(x=>x.label).join(' '),s)).map(p=>hit('chain/'+p.key,p.title,p.g)))
 put('公司及投资方',firms.filter(c=>has(companyText(c)+' '+c.events.map(infoText).join(' '),s)).map(c=>hit('co/'+c.id,c.name,c.city+' · '+c.prod)))
 put('技术与产品',fs.flatMap(f=>routes[f].flatMap((r,i)=>has(r.join(' '),s)?[hit('routes/'+f+'/'+i,r[0],r[1])]:[])))
 put('项目与披露',docs.filter(d=>!map[d[4]]?.client&&has(d.slice(1,7).join(' '),s)).map(d=>hit('co/'+d[4],map[d[4]].name,d[3])))
 }
 $('#matches').innerHTML=out.join('')||empty('没有匹配项，请试试更短的词。')
}
function focusTop(y=0){window.scrollTo(0,Math.max(0,y))}
function scrollAt(el){if(el)focusTop(scrollY+el.getBoundingClientRect().top-(book.length?$('header'):menubar).offsetHeight-15)}
const goMenu=()=>focusTop()
function render(first=false,restore=false){
 const prev=view,same=lastHref===location.hash
 let [v,k,i]=location.hash.slice(1).split('/'),company=(v==='co'||v==='company')&&Object.hasOwn(map,k)
 if(homeMode&&company&&(first||v==='company')){location.replace(converted(location.hash.slice(1)));return}
 if(company&&!first){if(!currentCompany){beforeHash=lastHref;savedY=scrollY}profile(k);return}
 if(homeMode&&!company){
  const old=converted(location.hash.slice(1))
  if(old&&old.startsWith('#')){history.replaceState(null,'',old);[v,k,i]=old.slice(1).split('/')}
  else if(old){location.replace(old);return}
  if(v==='december'){v='funds';k='december'}
  if(v==='core'||v==='hefei'){k=v;v='firms'}
  let home=!Object.hasOwn(nav,v)
  $('#homepage').hidden=!home
  menubar.hidden=main.hidden=home
  if(home){if(panel.open)panel.close();view='';currentCompany='';lastHref='';document.title='硬科技产业图谱 · 微观前沿';focusTop();return}
 }
 if(company){v='firms'}
 else if(!Object.hasOwn(nav,v))v=homeMode?'firms':marketMode?'cases':book.length?'routes':'chain'
 if(panel.open)panel.close()
 currentCompany=''
 const previousPart=part;view=v;part=k;item=i;document.body?.classList.toggle('discover',v==='chain'&&(!book.length||!!k));document.body?.classList.toggle('qInner',marketMode&&v!=='cases');document.body?.classList.toggle('libraryView',['funds','firms'].includes(v))
 let f=fs.includes(Number(k))?Number(k):fs[0]
 if(!same&&v!=='gaps')localGroup=''
 const choose=(rows,j)=>Number.isInteger(+j)&&rows[+j]?+j:0
 $('#menu').innerHTML=navBlock()
 let html=''
 if(v==='gaps'){
  let pos=choose(gaps,k)
  if(!allG(localGroup).some(([i])=>i===pos)||!k)localGroup=''
  html=cards(pos)
 }else if(v==='learn')html=lessonsPage(f,choose(lessons[f],i))
 else if(v==='chain')html=book.length&&!k?chainDirectory():chain(Object.hasOwn(paths,k)?paths[k]:paths[primaryKeys[num]],i)
 else if(v==='routes')html=book.length?(fs.includes(Number(k))?subjectPage(f,choose(routes[f],i)):bookPage(chapter(k),i)):routePage(f,choose(routes[f],i))
 else if(v==='facilities')html=facView(k)
 else if(v==='deals'){if(prev!=='deals'&&!k&&!restore)qFilter={};html=marketGrid(k)}
 else if(v==='cases')html=marketMode?qCase(k,i):cases(f,choose(scenes[f],i))
 else if(v==='money')html=money(f,i)
 else{
  if(!same||!restore){filter={path:Object.hasOwn(paths,k)?k:'',group:k==='stars'?3:k==='startups'?2:k==='core'?1:0};page=1
    if(k==='hefei')filter.city='合肥'
    if(k==='december')filter.year='2026-12'
    if(/^f[0-5]$/.test(k))filter.field=k.slice(1)
    if(/^gap-\d+$/.test(k)&&gaps[+k.slice(4)])filter.gap=+k.slice(4)}
  html=library(v==='funds',filter.path)
 }
 main.innerHTML=html
 if(v==='deals'&&!qRow(k))qResults()
 if(v==='learn')experiment(f,choose(lessons[f],i))
 if(v==='firms'||v==='funds')results()
 document.title=(v==='routes'&&book.length?(fs.includes(Number(k))?routes[f][choose(routes[f],i)][0]:chapter(k).label)+' · ':v==='chain'&&book.length&&!k?'产业链目录 · ':v==='facilities'?(k==='fgtasks'&&DB.agenda?DB.agenda.title:(DB.facilities.find(r=>r.id===facKey(k))||DB.facilities[0]).short)+' · ':v==='deals'&&qRow(k)?qRow(k).short+' · ':v==='cases'&&marketMode?(qOne(k===String(num)?qm.aliases[Number(i)||0]:k)||qs[0]).name+' · ':v==='chain'?((paths[k]||paths[primaryKeys[num]]).title+' · '):(homeMode?'':guide[0][0]+' · '))+nav[v]+' | 微观前沿'
 lastHref=location.hash
 for(const a of $$('#menu .on'))a.setAttribute('aria-current',a.closest('.mainModes')?'true':'page')
 $('#menu').scrollLeft=0
 for(let t of $$('.rail .on,.chainnav .on')){
  let box=t.closest('.rail,.chainnav');box.scrollTop=t.offsetTop-box.clientHeight/2+20;box.scrollLeft=t.offsetLeft-box.clientWidth/2+60
 }
 if(company){lastHref=beforeHash='';savedY=0;profile(k);return}
 if(v==='routes'&&book.length&&restoreChapter(i))return
 if(first&&!location.hash)return
 if(restore){focusTop(savedY);return}
 if(marketMode&&(v==='deals'||(v!=='chain'&&v!=='cases'&&i==null))){focusTop();return}
 if(v==='chain'){
   if(!first&&i&&prev==='chain'&&(previousPart||primaryKeys[num])===k&&(window.innerWidth<840||$('#levelbar').getBoundingClientRect().top<menubar.offsetHeight))scrollAt($('#levelbar'))
   else focusTop()
   return
 }
 if(v==='learn'&&k!=null)scrollAt($('#experiments'))
 else if(v==='money'&&Object.hasOwn(paths,i))scrollAt($('#finance'))
 else if(v==='money'&&i!=null&&$('#unit'))scrollAt($('#unit'))
 else goMenu()
}
function navigate(h){if('#'+h===location.hash)render();else location.hash=h}
function dismiss(){
 if(!currentCompany){panel.close();return}
 currentCompany=''
 history.replaceState(null,'',location.href.split('#')[0]+beforeHash)
 panel.close();focusTop(savedY)
}
function notify(t){$('#toast').textContent=t;$('#toast').classList.add('appear');clearTimeout(notify.tm);notify.tm=setTimeout(()=>$('#toast').classList.remove('appear'),2100)}
document.addEventListener('click',async e=>{
 let a=e.target.closest('a')
 if(a){
  if(a.hash!==location.hash&&a.getAttribute('href')?.startsWith('#'))rememberChapter()
  if(a.getAttribute('href')?.startsWith('#')){
   if(panel.open&&!currentCompany)panel.close()
   if(a.hash===location.hash){e.preventDefault();if(!currentCompany)render()}
  }return
 }
 if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();return}
 let b=e.target.closest('button')
 if(!b)return
 let d=b.dataset
 if('step'in d)return showStep(+d.step)
 if('resetcalc'in d)return updateCalc(true)
 if(d.do==='qcsv')qExport()
 if(d.do==='qreset'){qFilter={};main.innerHTML=marketGrid();qResults()}
 if('cat'in d){localGroup=d.cat;navigate('gaps/'+allG(localGroup)[0][0])}
 if('star'in d){
   let k=d.star;stars.has(k)?stars.delete(k):stars.add(k)
   try{localStorage.setItem('focus',JSON.stringify([...stars]))}catch{notify('已在当前页面记录，浏览器未允许长期保存')}
   $$('[data-star="'+k+'"]').forEach(x=>x.outerHTML=fav(k));countStars()
   if($('#results'))results()
 }
 if('section'in d)panel.scrollTop+=$('#'+d.section).getBoundingClientRect().top-panel.getBoundingClientRect().top-64
 if('suggest'in d){$('#ask').value=d.suggest;matchResults(d.suggest)}
 if('subset'in d){filter.group=+d.subset;if(view==='funds')filter.more=true;page=1;main.innerHTML=library(view==='funds',filter.path);results()}
 if('page'in d){page=+d.page;results();scrollAt($('#results'))}
 if(d.do==='close')dismiss()
 if(d.do==='seefirms')scrollAt($('.who'))
 if(d.do==='browse')browse()
 if(d.do==='extra')popup(closeBar('技术资料')+'<div class="modalbody catGroup"><div>'+each(technical.map(k=>[k,nav[k]]),([k,n])=>anchor(k,n,k===view?'active':''))+'</div></div>')
 if(d.do==='topics')popup(closeBar('切换专题')+'<div class="modalbody catGroup"><div>'+$('nav').innerHTML+'</div></div>')
 if('pick'in d){let [key,only]=d.pick.split('/');directoryDialog(paths[key],!!only)}
 if(d.do==='search')search()
 if(d.do==='starlist')navigate('firms/stars')
 if(d.do==='reset'){
  filter={};page=1
  if(location.hash==='#'+view){main.innerHTML=library(view==='funds','');results()}else navigate(view)
 }
 if(d.do==='csv'){if(!shown.length)return notify('请先调整筛选条件');download()}
 if(d.do==='copy'||d.do==='share'){
  let url=location.href.split(/[?#]/)[0]+(d.do==='share'?shareDestination():'#co/'+currentCompany)
  if(location.protocol==='file:')return notify('当前为离线文件，请用在线版复制公开链接')
  try{await navigator.clipboard.writeText(url);if(b.classList.contains('bookShare'))return notify('链接已复制');b.textContent='已复制链接'}catch{b.outerHTML='<input id="copyurl" aria-label="档案网址" readonly>';$('#copyurl').value=url;$('#copyurl').select()}
 }
})
document.addEventListener('toggle',e=>{if(e.target.classList?.contains('filterMore'))filter.more=e.target.open},true)
document.addEventListener('input',e=>{
 if('calc'in e.target.dataset)return updateCalc()
 if(e.target.dataset.key){filter[e.target.dataset.key]=e.target.value;filter.more=true;page=1;results()}
 if(e.target.id==='lookup')$('#catResults').innerHTML=catalogue(e.target.value)
 if(e.target.id==='ask')matchResults(e.target.value)
 if(e.target.id==='qfind'){qFilter.query=e.target.value;qResults()}
 if(e.target.id==='query'){filter.kw=e.target.value;page=1;results()}
})
document.addEventListener('change',e=>{
 let k=e.target.dataset.sel,v=e.target.value
 if(!k)return
 if(k==='year'){document.querySelectorAll('.fundQuick a').forEach((el,n)=>el.classList.toggle('on',n?v==='2026-12':!v))}
 if(k==='chapter'){rememberChapter();return navigate('routes/'+v)}
 if(k==='fac')return navigate('facilities/'+v)
 if(k==='qscene')return navigate('cases/'+v)
 if(k.startsWith('q_')){qFilter[k.slice(2)]=v;return qResults()}
 if(k==='constraint'){localGroup=v;return navigate('gaps/'+allG(v)[0][0])}
 if(k==='costScope')return navigate('money/'+(v?paths[v].f:part||fs[0])+(v?'/'+v:''))
 if(k==='rank'){
  const body=$('#finance tbody'), rows=[...body.rows]
  const val=tr=>fiscal.find(x=>x.j===+tr.dataset.fiscal)[v]??-Infinity
  rows.sort((a,b)=>v?val(b)-val(a):a.dataset.fiscal-b.dataset.fiscal).forEach(x=>body.append(x))
  return
 }
 if(k==='chain')return navigate('chain/'+v)
 if(k==='unit')return navigate('money/'+(fiscal.find(x=>x.j===+v).f)+'/'+v)
 filter[k]=v;page=1
 if(k==='field')filter.path=''
 if(k==='path'&&v&&filter.field)filter.field=String(paths[v].f)
 if(['field','path'].includes(k)){
  filter.gap=null;
  history.replaceState(null,'','#'+view+(filter.path?'/'+filter.path:''));lastHref=location.hash
  main.innerHTML=library(view==='funds',filter.path)
 }
 results()
})
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
window.addEventListener('keydown',e=>{if(e.key==='/'&&!panel.open&&!['INPUT','SELECT'].includes(e.target.tagName)){e.preventDefault();search()}})
window.addEventListener('hashchange',()=>{if(currentCompany&&location.hash===beforeHash){currentCompany='';panel.close();focusTop(savedY)}else render()})
history.scrollRestoration='manual'
countStars()
render(true)

