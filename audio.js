// 原创程序音乐：三层声部按小节排程，场景改变时在下一拍换调。
const audioPrefs={music:28,fx:50};
try{const opts=JSON.parse(localStorage.getItem('valley.audio'));for(let k in audioPrefs)if(Number.isFinite(opts?.[k]))audioPrefs[k]=Math.min(100,Math.max(0,opts[k]))}catch{}
let ac,tracks={},beat=0,nextBeat=0;
function audioStart(){
 if(!window.AudioContext)return;
 if(!ac){ac=new AudioContext();for(let k in audioPrefs){tracks[k]=ac.createGain();tracks[k].gain.value=audioPrefs[k]/100;tracks[k].connect(ac.destination)}}
 if(ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{})
}
function voice(bus,f,t,d,vol,type='sine',to=f){
 if(!ac||!audioPrefs[bus])return;
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.04,d*.16));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(tracks[bus]);o.start(t);o.stop(t+d+.01)
}
function sound(kind){if(!ac||ac.state!=='running')return;const t=ac.currentTime;
 if(kind==='hit')voice('fx',170,t,.12,.15,'triangle',42);
 else if(kind==='win')[330,494,660,831,988].forEach((f,i)=>voice('fx',f,t+i*.11,.55,.12));
 else if(kind==='travel')voice('fx',245,t,.38,.08,'sine',555);
 else if(kind==='collect'){voice('fx',620,t,.16,.08);voice('fx',910,t+.05,.23,.06)}
 else if(kind==='do'){voice('fx',284,t,.11,.1,'triangle',180);voice('fx',846,t+.06,.18,.04)}
 else voice('fx',450,t,.058,.045,'sine',360)
}
function musicLoop(){
 if(!ac||ac.state!=='running'||document.hidden||!audioPrefs.music)return;
 const battle=dragonLock(),dark=['晶洞','矿洞','深层矿洞','下界','末地'].includes(S.place)||S.day>.5||S.place==='月球';
 const dur=battle?.21:dark?.44:.36,scale=battle?[0,1,3,5,7,8,10]:dark?[0,2,3,5,7,9,10]:[0,2,4,6,7,9,11];
 if(nextBeat<ac.currentTime)nextBeat=ac.currentTime+.025;
 while(nextBeat<ac.currentTime+.19){
  const t=nextBeat,i=beat%8,bar=Math.floor(beat/8)%16,base=[0,4,5,2,3,1,5,4,0,2,6,5,3,4,1,4][bar],hz=x=>(battle?110:dark?146.83:164.81)*2**(Math.floor(x/7)+scale[x%7]/12);
  if(!i){voice('music',hz(base)/2,t,dur*9,.22,'triangle');for(let n of [0,2,4])voice('music',hz(base+n),t+n*.033,dur*10,.08)}
  if(battle||i%2===0){const f=hz(base+[0,2,4,2,7,4,2,4][i]);voice('music',f,t,dur*3,.072,'triangle')}
  const j=[[2,-1,4,5,-1,4,7,-1],[-1,2,0,-1,4,-1,2,-1],[7,-1,-1,5,4,2,-1,4],[4,2,-1,0,-1,-1,-1,-1]][bar%4][i];
  if(j>=0){const f=hz(base+j+7);voice('music',f,t,dur*3.7,.078);voice('music',2.003*f,t,dur,.018)}
  nextBeat+=dur;beat++
 }
}
function soundPanel(){dialog('声音设置',`<p>首次点击后播放。工坊、夜间和龙战有不同的配乐。</p>${['music','fx'].map((k,i)=>`<div class="between gap"><b>${i?'游戏音效':'背景音乐'}</b><em id="${k}Val">${audioPrefs[k]}%</em></div><input aria-label="${i?'游戏音效':'背景音乐'}" type="range" min="0" max="100" value="${audioPrefs[k]}" data-volume="${k}">`).join('')}<p class="note">拖至 0 即静音，设置在本机保存。</p>`)}
document.addEventListener('input',e=>{const k=e.target.dataset.volume;if(!k)return;audioPrefs[k]=+e.target.value;$(k+'Val').textContent=audioPrefs[k]+'%';if(ac)tracks[k].gain.setTargetAtTime(audioPrefs[k]/100,ac.currentTime,.02);try{localStorage.setItem('valley.audio',JSON.stringify(audioPrefs))}catch{}});
document.addEventListener('click',e=>{audioStart();let a=e.target.closest('button')?.dataset.a;if(a&&!['dragon','hit','shoot','bomb','milk'].includes(a))sound(a)},true);
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend().catch(()=>{});else audioStart()}});setInterval(musicLoop,85);
