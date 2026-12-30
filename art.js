import {levels} from './engine.js'

// World axes: x runs up-right, y down-right, z up.
const project = ([x,y,z]) => [31+42*(x+y), 283+22*(y-x)-51*z]
const palettes = [
  ['#fff084','#ffc238','#ef8020','#924017','#fffbd0'],
  ['#87fff1','#3fd5da','#2387bd','#143955','#d6ffff'],
  ['#efa6ff','#c57afa','#824ec6','#402568','#ffeaff']
]
function randomSource() {
  let seed = 41
  return () => (seed = seed*16807%2147483647)/2147483647
}

export function skyline() {
  const c = document.querySelector('#city')
  const w = c.width = Math.ceil(innerWidth/2)
  const h = c.height = Math.ceil(innerHeight/2)
  const ctx = c.getContext('2d'), rand = randomSource()
  for(let i=0;i<w*h/1400;i++){
    const x=Math.floor(rand()*w),y=Math.floor(rand()*h)
    ctx.fillStyle = ['#8678b6','#56507b','#423e68'][i%3]
    ctx.fillRect(x,y,1,1)
    if(i%11===0){
      ctx.fillRect(x-1,y,3,1)
      ctx.fillRect(x,y-1,1,3)
    }
  }
  for(let layer=0;layer<3;layer++){
    for(let x=-5;x<w;){
      const width = 12+Math.floor(rand()*23)
      const y = h-Math.floor((.07+.22*rand()+.1*Math.abs(x/w-.5)-layer*.066)*h)
      ctx.fillStyle=['#282342','#1b1935','#101126'][layer]
      ctx.fillRect(x,y,width,h)
      ctx.fillRect(x+4,y-4,width-10,5)
      if(rand()<.24){
        ctx.fillRect(x+6,y-16,1,16)
        ctx.fillStyle='#bc587a'
        ctx.fillRect(x+6,y-16,1,1)
      }
      for(let a=x+3;a<x+width-2;a+=5)for(let b=y+4;b<h;b+=6){
        if(rand()<.32){
          ctx.fillStyle=rand()<.16?'#ffbb684d':'#9188e229'
          ctx.fillRect(a,b,2,3)
        }
      }
      x+=width
    }
  }
}

function polygon(ctx, points, fill, stroke, width=1) {
  ctx.beginPath()
  for(const [x,y] of points) ctx.lineTo(x,y)
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function ground(ctx,level){
  const rand=randomSource()
  const pit = new Set(level.hole.map(([x,y])=>`${x},${y}`))
  const inPit=(x,y)=>pit.has(`${x},${y}`)
  const face=(points,...style)=>polygon(ctx,points.map(project),...style)
  // Rock strata beneath the pavement.
  for(let side=0;side<2;side++){
    const p=(u,v)=>side?[u,9,v]:[0,u,v]
    for(let i=0;i<9+side;i++){
      const base=-1.42-rand()*.27
      const strip=(a,b,c,d,color,line)=>face([p(a,c),p(b,c),p(b,d),p(a,d)],color,line,2)
      strip(i,i+1,0,base,side?'#292442':'#393153','#100f26')
      for(let n=0;n<22;n++){
        const x=i+rand()*.78,z=-.3-rand()*.95
        strip(x,x+.05+rand()*.16,z,z-.06-rand()*.14,rand()<.5?'#13143177':'#a484ed31')
      }
      strip(i,i+1,0,-.32,side?'#403a61':'#574e78','#1b1836')
      strip(i,i+1,base+.14,base,'#14122b')
    }
  }
  for(let x=9;x>=0;x--)for(let y=0;y<9;y++){
    const tile=z=>[[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z]]
    if(inPit(x,y)){
      face(tile(0),'#0a0a1a','#0a0a1a',2)
      continue
    }
    const shade=['#736d98','#77719e','#706a94','#79729e'][Math.floor(rand()*4)]
    face(tile(0),shade,'#292645',2.4)
    face([[x+.08,y+.04,0],[x+.96,y+.04,0],[x+.96,y+.93,0]],null,'#b3acd780',1.8)
    face([[x+.04,y+.08,0],[x+.04,y+.96,0],[x+.92,y+.96,0]],null,'#39335480',2)
    const [a,b]=project([x+.5,y+.5,0])
    for(let n=0;n<6;n++){
      ctx.fillStyle=n%2?'#30275530':'#dad6ff30'
      ctx.fillRect(a+rand()*36-18,b+rand()*16-8,2+rand()*4,2)
    }
    if((x===0||x===9||y===0||y===8)&&rand()<.58){
      // Small clumps of night grass along the rim.
      for(let j=0;j<7;j++){
        const u=a+rand()*34-17,v=b+rand()*10-5
        ctx.fillStyle='#3d355f'
        ctx.fillRect(u-4,v,10,3)
        ctx.fillStyle=j%2?'#413963':'#51447c'
        const size=4+rand()*10
        ctx.fillRect(u,v-size,4,size+2)
        ctx.fillStyle='#ac91dc'
        ctx.fillRect(u,v-size,4,3)
      }
    }
  }
  ctx.save()
  clipPit(ctx,level)
  const edges=[]
  for(const [x,y] of level.hole){
    const pts=[[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]]
    const neighbors=[[x,y-1],[x+1,y],[x,y+1],[x-1,y]]
    neighbors.forEach(([a,b],i)=>{
      if(inPit(a,b))return
      const p=pts[i],q=pts[(i+1)%4]
      edges.push([p,q])
      if(i<2)face([p,q,[q[0],q[1],-1],[p[0],p[1],-1]],i?'#322843':'#201c37','#100e22',2)
    })
  }
  for(const [x,y] of level.hole)face([[x,y,-1],[x+1,y,-1],[x+1,y+1,-1],[x,y+1,-1]],'#110f24','#292440',2)
  ctx.restore()
  for(const edge of edges){
    face(edge,null,'#2d2130',7)
    ctx.setLineDash([9,7])
    face(edge,null,'#ffd56c',4)
    ctx.setLineDash([])
  }
}
function clipPit(ctx,level){
  ctx.beginPath()
  for(const [x,y] of level.hole){
    for(const point of [[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]]){
      const [a,b]=project(point)
      if(point[0]===x&&point[1]===y)ctx.moveTo(a,b)
      else ctx.lineTo(a,b)
    }
    ctx.closePath()
  }
  ctx.clip()
}

const depth=([x,y,z])=>y-x+z*.86
function blocks(ctx,cells,index,rotate=p=>p,flat=false){
  const colors=palettes[index%palettes.length]
  const faces=[]
  for(const [x,y,z] of cells){
    const corners=Array.from({length:8},(_,i)=>rotate([x+(i&1),y+((i>>1)&1),z+(i>>2)]))
    for(const ids of [[4,5,7,6],[0,2,3,1],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]]){
      const verts=ids.map(i=>corners[i])
      const pts=verts.map(project)
      const [[a,b],[c,d],[e,f]]=pts
      if((c-a)*(f-b)-(d-b)*(e-a)<=.001)continue
      const shade=Math.abs(verts[0][2]-verts[2][2])<.52?0:Math.abs(verts[0][0]-verts[2][0])<.5?1:2
      if(!flat||shade===0)faces.push({pts,shade,order:verts.reduce((n,p)=>n+depth(p),0)})
    }
  }
  for(const {pts,shade} of faces.sort((a,b)=>a.order-b.order)){
    polygon(ctx,pts,colors[shade],colors[3],2.7)
    const mid=[0,1].map(i=>(pts[0][i]+pts[2][i])/2)
    const inset=pts.map(p=>p.map((v,i)=>v*.86+mid[i]*.14))
    polygon(ctx,inset,colors[shade],colors[4]+'88',2)
    polygon(ctx,inset.slice(1,3),null,colors[3]+'66',2)
  }
}
export function preview(canvas,cells,index){
  const ctx=canvas.getContext('2d')
  const points=cells.map(project)
  const [x,y]=[0,1].map(i=>points.map(p=>p[i]))
  const scale=172/Math.max(Math.max(...x)-Math.min(...x)+84,Math.max(...y)-Math.min(...y)+95)
  ctx.translate(100,100)
  ctx.scale(scale,scale)
  ctx.translate(-(Math.max(...x)+Math.min(...x))/2-42,25-(Math.max(...y)+Math.min(...y))/2)
  blocks(ctx,cells,index)
}

const board=document.querySelector('#board')
const ctx=board.getContext('2d')
ctx.scale(2,2)
ctx.lineJoin='round'
let cached
export function draw(state,key='',t=0,drop=0){
  const {index,cells,filled,buried}=state
  if(cached!==index){
    ctx.clearRect(0,0,860,600)
    ground(ctx,levels[index])
    cached=index
    const bg=backdrop.getContext('2d')
    bg.clearRect(0,0,backdrop.width,backdrop.height)
    bg.drawImage(board,0,0)
  }else{
    ctx.clearRect(0,0,860,600)
    ctx.drawImage(backdrop,0,0,860,600)
  }
  filled.forEach((piece,i)=>blocks(ctx,piece,i,undefined,true))
  if(!cells.length)return
  const xs=cells.map(p=>p[0]),ys=cells.map(p=>p[1])
  const x=key==='s'?Math.min(...xs):Math.max(...xs)+1
  const y=key==='d'?Math.max(...ys)+1:Math.min(...ys)
  const angle=t*Math.PI/2*('saq'.includes(key)?-1:1)
  const c=Math.cos(angle),s=Math.sin(angle)
  function rotate([a,b,z]){
    const u=a-x,v=b-y
    if(key==='w'||key==='s')return [x+u*c+z*s,b,z*c-u*s-drop]
    if(key==='a'||key==='d')return [a,y+v*c+z*s,z*c-v*s-drop]
    return [x+u*c-v*s,y+v*c+u*s,z-drop]
  }
  if(!key){
    for(const [a,b,z] of cells)if(!z){
      polygon(ctx,[[a,b,0],[a+1,b,0],[a+.15,b+1.6,0],[a-.85,b+1.6,0]].map(project),'#100e2b60')
    }
  }
  ctx.save()
  if(drop>0)clipPit(ctx,levels[index])
  blocks(ctx,cells,buried,rotate,drop>=1)
  ctx.restore()
  if(key)return
  const axis=[[x,Math.max(...ys)+1,0],[x,y,0],[x,y,Math.max(...cells.map(p=>p[2]))+1.55]].map(project)
  ctx.lineCap='round'
  polygon(ctx,axis,null,'#29203d',8)
  polygon(ctx,axis,null,'#fffae7',4)
  const [a,b]=axis[2]
  polygon(ctx,[[a-6,b+8],[a,b],[a+6,b+8]],null,'white',4)
  ctx.lineCap='butt'
  const arrow=[[0,0],[-.65,-.48],[-.65,-.21],[-1.28,-.21],[-1.28,.21],[-.65,.21],[-.65,.48]]
  polygon(ctx,arrow.map(([u,v])=>project([Math.min(...xs)+u-.18,y+.5+v,.05])),'#fff9cd','#312843',3)
}
const backdrop=board.cloneNode()
