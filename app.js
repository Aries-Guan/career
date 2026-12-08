'use strict';
const {questions,dims,types,calculate,version}=WorkState;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const STORAGE='work-state-24-v1';
let answers=Array(24).fill(null),index=0,finished=false,lastResult=null,storageEnabled=true;
try{const saved=JSON.parse(localStorage.getItem(STORAGE)||'null');if(saved&&saved.version===version&&Array.isArray(saved.answers)&&saved.answers.length===24&&saved.answers.every(a=>a===null||(Number.isInteger(a)&&a>=0&&a<4))){answers=saved.answers;finished=saved.finished===true&&answers.every(a=>a!==null);index=Number.isInteger(saved.index)?Math.max(0,Math.min(23,saved.index)):0;}}catch{storageEnabled=false;}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify({version,answers,index,finished}));}catch{storageEnabled=false;}}
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('visible'),3200);}
function show(id){['home','quiz','result'].forEach(s=>$(s).hidden=s!==id);window.scrollTo({top:0,behavior:'instant'});}
function updateHome(){const n=answers.filter(a=>a!==null).length;$('start').innerHTML=finished?'查看我的完整解读 ↗':n?'继续上次的测试（已答 '+n+'/24） ↗':'开始看看现在的我 ↗';$('fresh').hidden=n===0;if(!storageEnabled)$('storageNote').textContent='当前浏览器无法保存进度，请保持页面打开。答案仍只在本页计算。';}
function renderQuestion(){
 const q=questions[index];$('counter').textContent=String(index+1).padStart(2,'0')+' / 24';$('qnumber').textContent='QUESTION '+String(index+1).padStart(2,'0');$('question').textContent=q.q;
 const n=answers.filter(a=>a!==null).length;$('progress').setAttribute('aria-valuenow',n);$('progress').setAttribute('aria-valuetext','已答 '+n+' 题，共24题');$('progressFill').style.width=n/24*100+'%';
 $('back').textContent=index?'← 上一题':'← 返回首页';
 $('optionList').innerHTML=q.o.map((o,i)=>'<label class="option"><input type="radio" name="answer" value="'+i+'"'+(answers[index]===i?' checked':'')+'><span class="letter" aria-hidden="true">'+'ABCD'[i]+'</span><span>'+esc(o.x)+'</span></label>').join('');
 $('next').disabled=answers[index]===null;$('next').textContent=index===23?'生成我的完整解读 ↗':'下一题 →';
 $('optionList').querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{answers[index]=Number(input.value);finished=false;persist();$('next').disabled=false;const count=answers.filter(a=>a!==null).length;$('progress').setAttribute('aria-valuenow',count);$('progress').setAttribute('aria-valuetext','已答 '+count+' 题，共24题');$('progressFill').style.width=count/24*100+'%';}));
 $('question').focus({preventScroll:true});
}
function reset(){answers=Array(24).fill(null);index=0;finished=false;lastResult=null;try{localStorage.removeItem(STORAGE);}catch{}updateHome();show('home');}
function insight(k,v){
 const tier=v<34?0:v<67?1:2;
 const text=[
  ['你目前较少主动把精力投入工作。可以先分清，是这份内容不吸引你，还是最近所有事情都很费力。','你仍有愿意投入的部分，也会衡量值不值得。留意哪件事能让你在完成后有一点满足感。','你仍然想把事情做成。可以选择一个真正值得投入的目标，同时给投入设上限。'],
  ['你较容易让自己的安排为工作让路。先从一次确认优先级开始，不必一次改变所有合作习惯。','你已经能在部分情境里说清限制，但仍会让步。试着提前表达可用时间，比临时硬扛更省力。','你比较能守住自己的安排。可以继续保留协商空间，让边界既清楚也可执行。'],
  ['你对下一步的资源和信息还不够确定。先补一份清单：开支、可展示的成果、能咨询的人。','你手上已经有一部分支持。挑最缺的一项补上，往往比同时准备所有事更容易推进。','你已做了一些具体准备。有底气不意味着必须马上离开，可以用它比较留下、调整与离开的条件。'],
  ['你目前自报的工作消耗较少。你依然可以保护恢复时间，不必把还有精力理解成应该再多接一点。','工作已经占用了一部分恢复空间。观察哪类情境最费力，优先协商其中一件。','你的作答反复出现疲惫或抽离的线索。先为休息与支持留位置；若这种状态持续影响生活，可以考虑寻求专业帮助。']
 ];return text[k][tier];
}
function renderResult(){
 const r=calculate(answers),t=types[r.best],s=types[r.secondary];lastResult=r;
 $('identity').innerHTML='<div class="type-code">此刻更接近 · '+esc(t.en)+'</div><h3>'+esc(t.emoji)+' '+esc(t.name)+'</h3><p>'+esc(t.lead)+'</p><p class="quote">'+esc(t.quote)+'</p><div class="identity-foot">这份工作，把你耗成了哪种人？ / 24 题完整解读</div>';
 $('blend').innerHTML='<p><strong>另一种倾向：'+esc(s.name)+'</strong></p><p>'+(r.mixed?'这两种画像与本次作答的距离较接近，不必把自己放进单一格子。你可以同时有两种反应。':'在四种画像中，这是与你的作答第二接近的一种，可对照阅读：'+esc(s.lead))+'</p>'+(r.weakFit?'<p>本次作答与四种预设画像整体贴合度有限。请优先看下面四个维度与具体答案，类型名只作趣味参考。</p>':'');
 $('dimensions').innerHTML=dims.map((d,i)=>'<div class="dim"><div class="dim-head"><span>'+esc(d.name)+'</span><b>'+r.values[i]+' / 100</b></div><div class="dim-bar" aria-hidden="true"><i style="width:'+r.values[i]+'%"></i></div><p>'+esc(d.desc)+'</p></div>').join('');
 // 选出离中点最远的三个维度，各展示一条实际作答；不宣称它们证明了人格。
 const priority=[0,1,2,3].sort((a,b)=>Math.abs(r.values[b]-50)-Math.abs(r.values[a]-50)||a-b).slice(0,3);
 $('traces').innerHTML=priority.map(d=>{const candidates=questions.map((q,i)=>({q,i,a:answers[i]})).filter(x=>x.q.dim===d);const high=r.values[d]>=50;candidates.sort((a,b)=>(high?-1:1)*(a.q.o[a.a].score-b.q.o[b.a].score)||a.i-b.i);const x=candidates[0];return '<div class="trace"><p class="trace-q">第 '+(x.i+1)+' 题 · '+esc(x.q.q)+'</p><p>你选了：<strong>'+esc(x.q.o[x.a].x)+'</strong></p><p class="trace-note">与这次作答中的「'+esc(dims[d].name)+'」一起看：'+esc(insight(d,r.values[d]))+'</p></div>';}).join('');
 $('readingTitle').textContent=t.name;$('reading').innerHTML=t.reading.map(p=>'<p>'+esc(p)+'</p>').join('');$('protect').textContent=t.protect;$('cost').textContent=t.cost;
 $('personal').innerHTML=dims.map((d,i)=>'<div class="personal-item"><strong>'+esc(d.name)+' · '+r.values[i]+'</strong><p>'+esc(insight(i,r.values[i]))+'</p></div>').join('');
 const extra=r.values[3]>=67?'先挑一天记录下班后的精力：什么事在消耗你、什么事能让你稍微恢复。只观察，不给自己打分。':r.values[2]<34?'先了解一个真实岗位或调整机会，核对要求，不急着投递或决定。':'把本周最想保护的一件事写进日程，到周末回看一次。';
 $('todo').innerHTML=t.actions.concat(extra).map(a=>'<li>'+esc(a)+'</li>').join('');$('persona').textContent='古人同款 · '+t.persona;$('allusion').textContent=t.allusion;
 finished=true;persist();show('result');$('resultTitle').focus({preventScroll:true});
}
$('start').addEventListener('click',()=>{if(finished){renderResult();return;}const gap=answers.indexOf(null);if(gap!==-1&&answers[index]!==null)index=gap;show('quiz');renderQuestion();});
$('fresh').addEventListener('click',reset);$('restart').addEventListener('click',reset);
$('back').addEventListener('click',()=>{if(index>0){index--;persist();renderQuestion();}else{updateHome();show('home');}});
$('next').addEventListener('click',()=>{if(answers[index]===null)return;if(index<23){index++;persist();renderQuestion();window.scrollTo({top:0,behavior:'instant'});}else{const gap=answers.indexOf(null);if(gap!==-1){index=gap;renderQuestion();toast('还有一道题未完成');return;}renderResult();}});
$('edit').addEventListener('click',()=>{index=0;show('quiz');renderQuestion();});$('print').addEventListener('click',()=>window.print());
$('copy').addEventListener('click',async()=>{const t=types[lastResult.best];const text='我测出来是「'+t.name+'」。\n'+t.quote+'\n你是哪一种？\n'+location.href.split('#')[0];try{if(!navigator.clipboard)throw new Error('clipboard');await navigator.clipboard.writeText(text);toast('已复制，发给那个懂你的人。');}catch{const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch{}ta.remove();toast(ok?'已复制。':'当前浏览器无法复制，请截图保存身份卡。');}});
function svgCard(){const t=types[lastResult.best];const wrap=(text,n)=>Array.from(text).reduce((a,c,i)=>{if(i%n===0)a.push('');a[a.length-1]+=c;return a;},[]);const lines=wrap(t.quote,17);return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440"><rect width="1080" height="1440" fill="#f4f1eb"/><rect x="80" y="100" width="120" height="9" fill="#921e24"/><g font-family="PingFang SC,Microsoft YaHei,sans-serif" fill="#232323"><text x="80" y="165" font-size="25">这份工作，把你耗成了哪种人？</text><text x="80" y="350" font-size="28" fill="#921e24">此刻的我，更接近</text><text x="80" y="490" font-size="72" font-weight="800">'+esc(t.name)+'</text><line x1="80" y1="570" x2="1000" y2="570" stroke="#d9d3c9"/>'+lines.map((l,i)=>'<text x="80" y="'+(710+i*78)+'" font-size="49" font-weight="600">'+esc(l)+'</text>').join('')+'<text x="80" y="1150" font-size="33">工作之外，还有你。</text><text x="80" y="1270" font-size="22" fill="#6e6b66">24 题职场状态完整解读 · 趣味测试，仅供自我观察</text><text x="80" y="1320" font-size="22" fill="#6e6b66">身份不是定论，你可以重新选择生活的重心。</text></g></svg>';}
$('saveCard').addEventListener('click',async()=>{const btn=$('saveCard');btn.disabled=true;let url;try{if(document.fonts)await document.fonts.ready;const blob=new Blob([svgCard()],{type:'image/svg+xml;charset=utf-8'});url=URL.createObjectURL(blob);const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;canvas.getContext('2d').drawImage(img,0,0);const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png)throw new Error('export');const downloadUrl=URL.createObjectURL(png);const a=document.createElement('a');a.href=downloadUrl;a.download='我的职场身份-'+types[lastResult.best].name+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(downloadUrl),60000);toast('已生成身份卡；若未下载，可截图保存。');}catch{toast('当前浏览器暂不支持导出，请截图保存身份卡。');}finally{if(url)URL.revokeObjectURL(url);btn.disabled=false;}});
updateHome();
