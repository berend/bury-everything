import {levels,start,move} from './engine.js'
import {draw,preview,skyline} from './art.js'

const $=id=>document.getElementById(id)
const lines=[
  ['Press W to roll the evidence into the hole. We call this “transparency.”','Good work. Your reputation is spotless. The ground, less so.'],
  ['Roll with W, A, S, D. Two rolls forward, two back. Just like our ethics reforms.','A perfect fit. Even the auditors are applauding. We paid them to.'],
  ['Get each piece flat over an empty space and it’ll sink. The truth is heavier than it looks.','Nothing sticks to you. Except, apparently, public money.'],
  ['Use Q and E to spin around the white post. Start with Q. Spin is half the job.','The inquiry found no holes in our story. Technically correct.'],
  ['Four loose ends. Try Q first. If you slip up, Undo works better than a press conference.','All buried. Nobody will ever know. Congratulations on your appointment to the ethics committee.']
]
const hints=[['W','W'],['W W','S S'],['D W','S D'],['Q D D','W A W','D E S','S D'],['Q A S','D','A W W','A W Q']]
let save={index:0,done:[],moves:[],sound:true}
try{Object.assign(save,JSON.parse(localStorage.getItem('bury-v1')))}catch{}
// Old replays with spins or changed spawn positions no longer reproduce the same board.
if(!save.nearPivot && (save.index>=3 || save.moves.some(k=>'qe'.includes(k))))save.moves=[]
save.nearPivot=true
const history=[start(save.index)]
for(const key of save.moves)history.push(move(history.at(-1),key))
let audio, busy=false, pending=[]
const dialog=document.querySelector('dialog')
const two=n=>String(n).padStart(2,'0')
const keys={
  q:'M3 11a9 9 0 1 1 3 8M3 3v8h8',
  w:'M12 22V3M4 11l8-8 8 8',
  e:'M21 11a9 9 0 1 0-3 8M21 3v8h-8',
  a:'M22 12H3m8-8-8 8 8 8',
  s:'M12 2v19M4 13l8 8 8-8',
  d:'M2 12h19M13 4l8 8-8 8'
}
for(const [key,path] of Object.entries(keys)){
  const btn=document.createElement('button')
  btn.id=key
  btn.className='qe'.includes(key)?'spin':''
  btn.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${key}`
  btn.onclick=()=>play(key)
  $('pad').append(btn)
}
function persist(){
  try{localStorage.setItem('bury-v1',JSON.stringify(save))}catch{}
}
function effect(hz){
  if(!save.sound||!window.AudioContext)return
  audio??=new AudioContext()
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
  osc.type='triangle'
  osc.frequency.setValueAtTime(hz,now)
  osc.frequency.exponentialRampToValueAtTime(hz*.3,now+.15)
  gain.gain.setValueAtTime(.17,now)
  gain.gain.exponentialRampToValueAtTime(.001,now+.18)
  osc.connect(gain).connect(audio.destination)
  osc.start();osc.stop(now+.19)
}
function sound(){
  $('sound').setAttribute('aria-pressed',String(save.sound))
  $('waves').setAttribute('d',save.sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'M15 9l6 6m0-6-6 6')
}
function render(){
  const state=history.at(-1),{index,buried,cells}=state
  const level=levels[index],won=!cells.length
  if(won&&!save.done.includes(index))save.done.push(index)
  persist()
  draw(state)
  $('number').textContent=two(index+1)
  $('progress').innerHTML=levels.map((_,i)=>`<i class="${i===index?'here':save.done.includes(i)?'done':''}"></i>`).join('')
  $('quote').innerHTML=lines[index][+won].replace(/\b[WASDQE]\b/g,'<b>$&</b>')
  $('count').textContent=`${buried} / ${level.pieces.length} buried`
  $('pieces').replaceChildren()
  level.pieces.forEach((piece,i)=>{
    const box=document.createElement('div')
    box.className='piece '+(i===buried?'active':i<buried?'done':'')
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=200
    preview(canvas,piece,i)
    box.append(canvas)
    $('pieces').append(box)
  })
  $('next').hidden=!won
  $('next').textContent=index===levels.length-1?'Play again ↻':'Next level →'
  $('undo').disabled=history.length===1
  for(const key of Object.keys(keys))$(key).disabled=won
}
function load(index){
  if(busy)return
  dialog.close()
  save.index=index
  save.moves=[]
  history.splice(0,history.length,start(index))
  render()
}
function play(key){
  if(busy){
    if(pending.length<3)pending.push(key)
    return
  }
  const state=history.at(-1)
  if(!state.cells.length)return
  const next=move(state,key)
  $(key).classList.add('pressed')
  setTimeout(()=>$(key).classList.remove('pressed'),140)
  if(next===state){
    effect(90)
    $('board').animate([{translate:'-4px'},{translate:'4px'},{translate:'0px'}],140)
    if(pending.length)play(pending.shift())
    return
  }
  effect(250)
  busy=true
  const sinks=next.buried>state.buried
  const begin=performance.now()
  function frame(now){
    const time=(now-begin)/220
    if(time<(sinks?1.7:1)){
      draw(state,key,Math.min(time,1),Math.max(0,(time-1)/.7)**2)
      requestAnimationFrame(frame)
      return
    }
    if(sinks)effect(145)
    history.push(next)
    save.moves.push(key)
    busy=false
    render()
    if(!next.cells.length)pending=[]
    else if(pending.length)play(pending.shift())
  }
  requestAnimationFrame(frame)
}
$('undo').onclick=()=>{
  if(busy||history.length===1)return
  history.pop()
  save.moves.pop()
  render()
}
$('restart').onclick=()=>load(save.index)
$('next').onclick=()=>load((save.index+1)%levels.length)
$('sound').onclick=()=>{
  save.sound=!save.sound
  sound();persist();effect(400)
}
$('close').onclick=()=>dialog.close()
$('levels').onclick=()=>{
  if(busy)return
  $('title').textContent='Levels'
  $('content').replaceChildren()
  levels.forEach(({name},i)=>{
    const btn=document.createElement('button')
    btn.innerHTML=`${two(i+1)} &nbsp; ${name} <b>${save.done.includes(i)?'✓':i===save.index?'Playing':''}</b>`
    btn.onclick=()=>load(i)
    $('content').append(btn)
  })
  dialog.showModal()
}
$('help').onclick=()=>{
  $('title').textContent='How to play'
  $('content').innerHTML=`
    <p>Bury every piece in order. Cover the entire hole so the surface is level.</p>
    <p><b>W A S D</b> or arrow keys roll the block. Forward (W) is up and to the right.</p>
    <p><b>Q / E</b> spin left or right around the upright white line. Tap the same buttons on mobile.</p>
    <p>Land flat over free pit squares to sink automatically. You can roll across buried pieces.</p>
    <p><b>Z</b> undoes a move. <b>R</b> restarts the level.</p>
    <details><summary>Show solution</summary><p>From restart, one piece per line:</p><b>${hints[save.index].join('<br>')}</b></details>`
  dialog.showModal()
}
addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  const key=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase()
  if(Object.hasOwn(keys,key)){e.preventDefault();play(key)}
  if(key==='z')$('undo').click()
  if(key==='r')$('restart').click()
})
addEventListener('resize',skyline)
skyline()
sound()
render()
