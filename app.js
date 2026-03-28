const BETS=[0.2,0.5,1,2,5,10,20,50];
const screens=['home','games','wallet','profile','game'];

const state={
  balance:1250,
  totalPlayed:0,
  totalWon:0,
  betIndex:2,
  currentGame:'wheelplus',
  wheel:{
    spinning:false,
    lastWin:0,
    rotation:0,
    segments:[
      {label:'x2',mult:2,color:'#4690ff',weight:26},
      {label:'x3',mult:3,color:'#79ef9f',weight:22},
      {label:'x20',mult:20,color:'#ff62cf',weight:8},
      {label:'x3',mult:3,color:'#79ef9f',weight:22},
      {label:'MISS',mult:0,color:'#2a3352',weight:12},
      {label:'x5',mult:5,color:'#ffb24d',weight:10}
    ]
  }
};

const wheelCanvas=document.getElementById('wheelCanvas');
const ctx=wheelCanvas.getContext('2d');
const infoModal=document.getElementById('infoModal');

function currentBet(){return BETS[state.betIndex]}
function fmt(n){return n.toFixed(2)}

function setScreen(name){
  screens.forEach(s=>{
    document.getElementById('screen-'+s).classList.toggle('active',s===name);
  });
  document.querySelectorAll('.nav-btn').forEach(btn=>{
    btn.classList.toggle('active',btn.dataset.screen===name);
  });
}

document.querySelectorAll('.nav-btn').forEach(btn=>{
  btn.addEventListener('click',()=>setScreen(btn.dataset.screen));
});

function openGame(name){
  state.currentGame=name;
  setScreen('game');
  document.getElementById('gameWheelPlus').classList.toggle('active-pane',name==='wheelplus');
  document.getElementById('gamePlaceholder').classList.toggle('active-pane',name!=='wheelplus');

  const titles={
    wheelplus:['Wheel Plus','Wheel Plus — красивая wheel-game с множителями, спином и отдельным окном.'],
    slot:['Diamond Bonanza','Слот временно отложили. Следующей сборкой вернём его отдельным экраном.'],
    mines:['Mines','Следующая игра в очереди. Подготовлен отдельный экран под сборку.'],
    dice:['Dice','Следующая игра в очереди. Подготовлен отдельный экран под сборку.']
  };

  document.getElementById('gameTitle').textContent=titles[name][0];
  document.getElementById('gameKicker').textContent=name==='wheelplus'?'Wheel Game':'Game Placeholder';
  document.getElementById('placeholderTitle').textContent=titles[name][0];
  document.getElementById('placeholderText').textContent=titles[name][1];
}

document.querySelectorAll('[data-open-game]').forEach(btn=>{
  btn.addEventListener('click',()=>openGame(btn.dataset.openGame));
});

document.getElementById('backToGames').addEventListener('click',()=>setScreen('games'));

document.getElementById('gameInfoBtn').addEventListener('click',()=>{
  document.getElementById('infoTitle').textContent=
    state.currentGame==='wheelplus'?'Wheel Plus':document.getElementById('gameTitle').textContent;

  document.getElementById('infoBody').innerHTML=
    state.currentGame==='wheelplus'
      ? '<p>Wheel Plus — отдельная игра с красивой wheel-анимацией. Ставка списывается при каждом спине, поэтому проиграть можно. Попадание на сегмент умножает ставку на значение сегмента. Есть пустой сегмент MISS.</p><p>Сейчас это demo frontend без сервера, но визуально уже как отдельное игровое окно.</p>'
      : '<p>Этот экран пока оставлен под следующую сборку игры.</p>';

  infoModal.classList.remove('hidden');
});

document.getElementById('closeInfo').addEventListener('click',()=>infoModal.classList.add('hidden'));
infoModal.addEventListener('click',e=>{
  if(e.target===infoModal) infoModal.classList.add('hidden');
});

document.getElementById('betMinus').addEventListener('click',()=>{
  if(state.wheel.spinning)return;
  state.betIndex=Math.max(0,state.betIndex-1);
  updateUi();
});

document.getElementById('betPlus').addEventListener('click',()=>{
  if(state.wheel.spinning)return;
  state.betIndex=Math.min(BETS.length-1,state.betIndex+1);
  updateUi();
});

document.getElementById('wheelSpinBtn').addEventListener('click',spinWheel);

function updateUi(){
  document.getElementById('balanceHome').textContent=fmt(state.balance)+' USDT';
  document.getElementById('walletBalance').textContent=fmt(state.balance)+' USDT';
  document.getElementById('walletPlayed').textContent=fmt(state.totalPlayed)+' USDT';
  document.getElementById('walletWon').textContent=fmt(state.totalWon)+' USDT';
  document.getElementById('wheelBalance').textContent=fmt(state.balance);
  document.getElementById('wheelLastWin').textContent=fmt(state.wheel.lastWin);
  document.getElementById('betValue').textContent=fmt(currentBet());

  const row=document.getElementById('multiRow');
  row.innerHTML='';

  state.wheel.segments.slice(0,5).forEach(seg=>{
    const el=document.createElement('div');
    let colorClass='blue';
    if(seg.mult===3) colorClass='green';
    if(seg.mult>=10) colorClass='pink';
    if(seg.mult===5) colorClass='gold';
    if(seg.mult===0) colorClass='';
    el.className='multi-chip '+colorClass;
    el.textContent=seg.label;
    row.appendChild(el);
  });
}

function drawWheel(){
  const {segments,rotation}=state.wheel;
  const total=segments.reduce((a,s)=>a+s.weight,0);
  const cx=wheelCanvas.width/2;
  const cy=wheelCanvas.height/2;
  const radius=wheelCanvas.width*0.44;

  ctx.clearRect(0,0,wheelCanvas.width,wheelCanvas.height);
  ctx.save();
  ctx.translate(cx,cy);
  ctx.rotate(rotation);

  let start=-Math.PI/2;

  for(const seg of segments){
    const sweep=(seg.weight/total)*Math.PI*2;

    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,radius,start,start+sweep,false);
    ctx.closePath();
    ctx.fillStyle=seg.color;
    ctx.fill();

    ctx.lineWidth=10;
    ctx.strokeStyle='rgba(255,255,255,.18)';
    ctx.stroke();

    ctx.save();
    ctx.rotate(start+sweep/2);
    ctx.translate(radius*0.66,0);
    ctx.rotate(Math.PI/2);
    ctx.fillStyle=seg.mult===0?'#b8c0da':'#fff';
    ctx.font='bold 58px Inter, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(seg.label,0,0);
    ctx.restore();

    start+=sweep;
  }

  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx,cy,radius+4,0,Math.PI*2);
  ctx.lineWidth=14;
  ctx.strokeStyle='rgba(255,255,255,.12)';
  ctx.stroke();
}

function weightedPick(){
  const total=state.wheel.segments.reduce((a,s)=>a+s.weight,0);
  let r=Math.random()*total;
  for(let i=0;i<state.wheel.segments.length;i++){
    r-=state.wheel.segments[i].weight;
    if(r<=0)return i;
  }
  return 0;
}

function segmentCenterAngle(index){
  const total=state.wheel.segments.reduce((a,s)=>a+s.weight,0);
  let start=-Math.PI/2;
  for(let i=0;i<state.wheel.segments.length;i++){
    const sweep=(state.wheel.segments[i].weight/total)*Math.PI*2;
    if(i===index)return start+sweep/2;
    start+=sweep;
  }
  return 0;
}

async function spinWheel(){
  if(state.wheel.spinning)return;

  const bet=currentBet();
  if(state.balance<bet)return;

  state.wheel.spinning=true;
  state.wheel.lastWin=0;
  state.balance-=bet;
  state.totalPlayed+=bet;
  updateUi();

  const index=weightedPick();
  const seg=state.wheel.segments[index];
  const target=segmentCenterAngle(index);
  const pointer=-Math.PI/2;

  let final=pointer-target;
  while(final<state.wheel.rotation+Math.PI*8){
    final+=Math.PI*2;
  }
  final+=Math.PI*8+Math.random()*0.35;

  const start=performance.now();
  const from=state.wheel.rotation;
  const duration=4200;

  while(true){
    const t=(performance.now()-start)/duration;
    if(t>=1)break;
    const ease=1-Math.pow(1-t,3);
    state.wheel.rotation=from+(final-from)*ease;
    drawWheel();
    await new Promise(r=>requestAnimationFrame(r));
  }

  state.wheel.rotation=final;
  drawWheel();

  const win=bet*seg.mult;
  state.wheel.lastWin=win;
  state.balance+=win;
  state.totalWon+=win;
  document.getElementById('selectedMulti').textContent=seg.mult===0?'MISS':seg.label;

  updateUi();
  state.wheel.spinning=false;
}

openGame('wheelplus');
setScreen('home');
updateUi();
drawWheel();
