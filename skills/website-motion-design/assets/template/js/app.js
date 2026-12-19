(()=>{
  const root=document.getElementById('yw-cores')
  const $=q=>root.querySelector(q), all=q=>Array.from(root.querySelectorAll(q))
  const field=$('.yv-field'),canvas=$('.yw-sky'),ctx=canvas.getContext('2d')
  const wrap=$('.yw-viewport'),inner=$('.yw-contents')
  const {groups:topics,labels,effectOnly}=orbitSite
  let closeup=false,aspect=1,framed=false,hoverDot=null
  const sheet=$('.yv-sheet'),picture=$('.yv-picture'),tip=$('.yv-tip'),pause=$('.yv-motion')
  const icons=[
    '<path fill="currentColor" d="M2 14.5 7.4 11v9.8L2 24zm8-5.1 5.4-3.5v14.9L10 24zm8-5.2L23.4.7v20.1L18 24z"/>',
    '<g stroke="currentColor" stroke-width="2.15" fill="none"><ellipse rx="5" ry="11" cx="13" cy="13"/><ellipse rx="5" ry="11" cx="13" cy="13" transform="rotate(60 13 13)"/><ellipse rx="5" ry="11" cx="13" cy="13" transform="rotate(120 13 13)"/></g><circle cx="13" cy="13" r="2.5" fill="currentColor"/>',
    '<path fill="currentColor" d="M11.3 1.4c1.8 7.6 3.8 9.6 11.4 11.4-7.6 1.9-9.6 3.9-11.4 11.5-1.9-7.6-3.9-9.6-11.4-11.5C7.4 11 9.4 9 11.3 1.4ZM21 .3q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5Z"/>',
    '<path d="M13 1 25 7.4 13 14 1 7.4Z" fill="currentColor"/><path d="m2 12 11 6 11-6M2 17.3l11 6 11-6" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.8"/>'
  ]
  icons.push('<path fill="currentColor" d="M13 0 16 10 26 13 16 16 13 26 10 16 0 13 10 10Z"/>',
    '<path stroke="currentColor" stroke-width="2" fill="none" d="M1 5Q7 3 13 7Q19 3 25 5V22Q19 20 13 24Q7 20 1 22ZM13 7V24"/>')
  const nodes=[]
  const button=(holder,cls,name,fn)=>{
    const node=document.createElement('button')
    node.type='button'
    node.className=cls
    node.setAttribute('aria-label',name)
    node.addEventListener('click',fn)
    holder.append(node)
    return node
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const coarse=matchMedia('(pointer:coarse)')
  let selected=-1,active=0,hover=-1,preview=-1,paused=reduced.matches
  let w=0,h=0,mini=false,dpr=1,phase=0,t=0,swayX=0,swayY=0,xWanted=0,yWanted=0
  let previousFocus=null,returnFromList=null,hotSpot=-1,peekTarget=null,peekTimer=0,drag=null,speed=0,blockUntil=0,refresh=true
  const ribbon=$('.yv-ribbon'),query=$('.yv-query'),clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi))
  function featured(i){
    active=i
    const a=nodes[i],b=$('.yv-current')
    b.querySelector('span').textContent=a.title
    b.setAttribute('aria-label',(a.click==='link'?a.action:'查看详情')+'，'+a.title)
  }
  const say=text=>{$('.yv-announce').textContent=text}
  function dismissCover(focus=true){
    if(preview<0)return
    preview=-1
    picture.hidden=true
    for(const item of [field,$('.yv-panel'),sheet])item.inert=false
    if(focus&&previousFocus?.isConnected)previousFocus.focus({preventScroll:true})
  }
  function activate(i){
    const item=nodes[i]
    if(item.click==='link'){
      window.open(item.url,'_blank','noopener,noreferrer')
      return
    }
    if(closeup)setCloseup(false)
    const a=nodes[i]
    if(preview<0)previousFocus=document.activeElement
    clearHover()
    featured(i)
    preview=i
    picture.style.setProperty('--planet',topics[a.group].color)
    $('.yv-picture img').src=a.src
    $('.yv-caption span').textContent=topics[a.group].label
    $('.yv-preview h3').textContent=a.title
    const link=$('.yv-original')
    const description=$('.yv-description')
    description.textContent=a.detail
    description.hidden=!a.detail
    link.textContent=a.action+' ↗'
    link.hidden=!a.url
    if(a.url)link.href=a.url
    else link.removeAttribute('href')
    picture.hidden=false
    for(const item of [field,$('.yv-panel'),sheet])item.inert=true
    $('.yv-picture .yv-x').focus({preventScroll:true})
    say(a.title)
  }
  function entry(holder,a){
    const b=button(holder,'yv-item',(a.click==='link'?a.action:'预览')+' '+a.title,()=>activate(a.index))
    b.style.setProperty('--planet',topics[a.group].color)
    const image=document.createElement('img')
    image.alt=''
    image.src=a.src
    const text=document.createElement('span')
    text.textContent=a.title
    b.append(image,text)
    b.onpointerenter=e=>{if(e.pointerType==='mouse'&&holder===$('.yv-reading')){hotSpot=a.index;refresh=true}}
    b.onpointerleave=()=>{hotSpot=-1;refresh=true}
    return b
  }
  function paintActive(){
    refresh=true
    topics.forEach((g,i)=>{
      g.node.classList.toggle('hot',i===hover||i===selected)
      g.node.setAttribute('aria-pressed',String(selected===i))
      g.navBtn.setAttribute('aria-pressed',String(selected===i))
    })
    for(const a of nodes)a.node.classList.toggle('hot',a.index===hotSpot)
  }
  function clearHover(){
    hoverDot=null
    cardArea=null
    peekTarget=null
    hover=hotSpot=-1
    tip.hidden=true
    clearTimeout(peekTimer)
    paintActive()
  }
  let cardX=0,cardY=0,cardKey='',cardArea=null
  function placeTip(c,dt=0){
    const pin=zoom>1.3&&hoverDot?.g===c?hoverDot:null
    const scale=tip.classList.contains('yw-detail')?clamp(1/aspect,.78,2.2):1
    const r=tip.offsetWidth*scale,b=tip.offsetHeight*scale
    const {left,right}=windowEdges()
    let top=pin?pin.y:Math.min(c.y-16,...c.points.map(p=>p.y-p.size*2))
    let bottom=pin?pin.y:Math.max(c.y+16,...c.points.map(p=>p.y+p.size*2))
    const x=clamp((mini?w/2:(pin||c).x)-r/2,left+8,right-r-8)
    if(pin&&x<c.x+14&&x+r>c.x-14&&top<c.y+b+28){
      if(top>c.y+28)top=0
      else top=Math.min(top,c.y-6)
    }
    const y=mini?6:clamp(top-b-12>=8?top-b-12:bottom+12,8,h-b-10)
    const m=!cardArea||!dt||reduced.matches?1:1-Math.pow(.0001,dt)
    cardX+=(x-cardX)*m;cardY+=(y-cardY)*m
    cardArea=[cardX,cardY,cardX+r,cardY+b]
    tip.style.transformOrigin='0 0'
    tip.style.left='0px';tip.style.top='0px'
    tip.style.transform='translate3d('+cardX.toFixed(1)+'px,'+cardY.toFixed(1)+'px,0) scale('+scale+')'
  }
  function detailCard(g,p){
    if(!p||!p.post||mini&&!press){
      tip.hidden=true;cardArea=null
      return
    }
    const post=p.post
    const key=post.index+'/'+p.keyword
    if(key!==cardKey||!tip.classList.contains('yw-detail')){
      cardKey=key
      tip.classList.add('yw-detail')
      tip.style.setProperty('--card-size','232px')
      const head=tip.querySelector('strong'),sub=tip.querySelector('.yw-brief b'),body=tip.querySelector('.yw-brief p')
      if(post){
        const topic=topics[post.group]
        tip.style.setProperty('--planet',topic.color)
        head.innerHTML='<svg viewBox="0 0 26 26">'+icons[post.group]+'</svg>'
        head.append(topic.label)
        sub.textContent=''
        body.textContent=post.title
      }
      tip.querySelector('span').textContent=p.keyword
    }
    tip.hidden=false
  }
  function showTip(c,index){
    if(mini||coarse.matches||!sheet.hidden||preview>=0||drag||!c.visible)return
    if(hoverDot&&hoverDot.g===c&&(zoom>1.05)){
      detailCard(c,hoverDot)
      if(!tip.hidden)placeTip(c)
      return
    }
    tip.classList.remove('yw-detail')
    if(!c.node)return
    const g=topics[c.group],a=nodes[index<0?g.entries[0].index:index]
    tip.style.setProperty('--planet',g.color)
    tip.querySelector('strong').textContent=g.label+(index<0?' · '+g.entries.length+' '+labels.unit:'')
    tip.querySelector('img').src=a.src
    tip.querySelector('span').textContent=a.title
    tip.hidden=false
    placeTip(c)
  }
  function enter(c,index=c.index){
    if(preview>=0||!sheet.hidden||drag||press||performance.now()<blockUntil||!c.visible)return
    if(peekTarget===c&&hotSpot===index)return
    clearTimeout(peekTimer)
    peekTarget=c
    hover=c.group
    hotSpot=index
    tip.hidden=true
    paintActive()
    peekTimer=setTimeout(()=>{if(peekTarget===c)showTip(c,index)},145)
  }
  function closeList(focus=true){
    if(sheet.hidden)return
    dismissCover(false)
    sheet.hidden=true
    if(focus&&returnFromList?.isConnected)returnFromList.focus({preventScroll:true})
    layout()
  }
  function pick(i,save=true){
    if(i>=0&&closeup)setCloseup(false)
    dismissCover(false)
    closeList(false)
    selected=i
    clearHover()
    $('.yv-intro').hidden=i!==-1
    $('.yv-detail').hidden=i===-1
    if(i!==-1){
      const g=topics[i],list=$('.yv-reading')
      $('.yv-detail h2').textContent=g.label
      $('.yv-detail small').textContent=g.entries.length+' '+labels.unit
      list.replaceChildren()
      list.scrollTop=0
      g.entries.forEach((a,j)=>{
        const b=entry(list,a)
        b.classList.add('yv-enter')
        b.style.animationDelay=(j*45)+'ms'
      })
      featured(g.entries[0].index)
      if(save)say(g.label+'，'+g.entries.length+' '+labels.unit+labels.item)
    }else if(save)say('返回星系')
  }
  function setPause(value){
    paused=value
    speed=0
    refresh=true
    pause.dataset.paused=String(paused)
    pause.setAttribute('aria-label',paused?'播放动效':'暂停动效')
  }
  const itemIcons=[
    '<path d="m3 19 8-8h12M3 7l8 8h12M18 6l5 5-5 5M18 10l5 5-5 5"/>',
    '<rect x="2" y="6" width="22" height="16" rx="4"/><path d="m8 1 5 5 5-5M11 10l6 4-6 4Z"/>',
    '<path d="M12 2v17m2-15 7 12h-7M9 7 3 17h6M1 20q4 6 8 1 4 5 8 0 4 5 8-1"/>',
    '<path d="m13 2 10 6v11l-10 5-10-5V8Zm-10 6 10 6 10-6m-10 6v10m0-22v8"/>',
    '<path d="M2 23h22M4 23V10l5-3v16m0-16 7-5v21m0-11 6 3v8M12 10v1m0 4v1"/>',
    '<path d="M2 14Q11 15 20 3q5 5-3 14T2 14Zm2 2q12 1 17-11M20 3l3-1"/>',
    '<path d="M2 12h18q0 10-9 10T2 12Zm18 1h2q5 2-3 6M8 8c-4-3 2-3 0-6m6 6c-4-3 2-3 0-6M2 24h20"/>',
    '<path d="M1 14h2m3-6v10m4-15v20m5-16v12m5-14v16m4-10v5" stroke-width="3"/>',
    '<rect x="5" y="5" width="16" height="16" rx="3"/><path d="M9 1v4m8-4v4M9 21v4m8-4v4M1 9h4m-4 8h4m16-8h4m-4 8h4M9 9h8v8H9Z"/>',
    '<path d="M2 9 13 3l11 6-11 6Zm0 5 11 6 11-6M2 19l11 6 11-6"/>'
  ]
  const colors=['#222833','#079e7d','#363842','#3957f4','#232629','#e6a503','#16988d','#fa657c','#74ad1b','#6689b9']
  function attach(node,html,tone){
    node.style.setProperty('--planet',tone)
    node.innerHTML='<span class="yv-orb"><svg viewBox="0 0 26 26" aria-hidden="true">'+html+'</svg></span>'
    node.onfocus=()=>{if(node.matches(':focus-visible')&&node.group)enter(node.group)}
    node.onblur=()=>{if(peekTarget===node.group)clearHover()}
    node.onpointerenter=e=>{if(e.pointerType==='mouse'&&node.group)enter(node.group)}
  }
  topics.forEach((g,i)=>{
    g.entries=g.items.map(item=>{
      const a={...item,index:nodes.length,group:i}
      nodes.push(a)
      entry($('.yv-listing'),a)
      return a
    })
    const nav=button($('.yv-links'),'yv-topic',g.label,()=>pick(i))
    const label=document.createElement('span')
    label.textContent=g.nav
    nav.append(label)
    g.navBtn=nav
    nav.style.setProperty('--planet',g.color)
    nav.onpointerenter=()=>{clearHover();hover=i;paintActive()}
    nav.onpointerleave=clearHover
    g.node=button($('.yv-planets'),'yv-planet',g.label+'，'+g.entries.length+' '+labels.unit+labels.item,()=>pick(i===selected?-1:i))
    attach(g.node,icons[i],g.color)
    for(const a of g.entries){
      a.node=button($('.yv-planets'),'yv-dot-link',labels.item+'光点，'+a.title,()=>activate(a.index))
      attach(a.node,'<g stroke="currentColor" fill="none" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+itemIcons[a.index%itemIcons.length]+'</g>',colors[a.index%colors.length])
    }
  })
  function filterList(){
    const key=query.value.trim().toLowerCase()
    let count=0
    all('.yv-listing .yv-item').forEach((b,i)=>{
      const a=nodes[i]
      b.hidden=![a.title,a.detail,topics[a.group].label,...a.tags].join(' ').toLowerCase().includes(key)
      if(!b.hidden)count++
    })
    $('.yv-sheet small').textContent=count+' '+labels.unit
    $('.yv-empty').hidden=!!count
    say('共 '+count+' '+labels.unit+labels.item)
  }
  function openList(search){
    if(closeup)setCloseup(false)
    dismissCover(false)
    clearHover()
    if(sheet.hidden)returnFromList=document.activeElement
    sheet.hidden=false
    layout()
    query.value=''
    filterList()
    ;(search?query:$('.yv-sheet .yv-x')).focus({preventScroll:true})
  }
  query.oninput=filterList
  $('.yv-find').onclick=()=>openList(true)
  $('.yv-toc').onclick=$('.yv-index').onclick=()=>openList(false)
  $('.yv-dismiss').onclick=()=>{ribbon.hidden=true;layout()}
  $('.yv-sheet small').textContent=nodes.length+' '+labels.unit
  $('.yv-brand').onclick=()=>pick(-1)
  $('.yv-back').onclick=()=>{pick(-1);$('.yv-go').focus({preventScroll:true})}
  $('.yv-go').onclick=()=>{pick(nodes[active].group);$('.yv-back').focus({preventScroll:true})}
  $('.yv-sheet .yv-x').onclick=()=>closeList()
  $('.yv-picture .yv-x').onclick=()=>dismissCover()
  picture.onclick=e=>{if(e.target===picture)dismissCover()}
  $('.yv-current').onclick=()=>activate(active)
  pause.onclick=()=>{setPause(!paused)}
  root.addEventListener('keydown',e=>{
    if(!effectOnly&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openList(true);return}
    if(e.key==='Escape'){
      if(preview>=0)dismissCover()
      else if(!sheet.hidden)closeList()
      else if(closeup)setCloseup(false)
      else if(selected!==-1){pick(-1);$('.yv-go').focus({preventScroll:true})}
      else clearHover()
    }
  })
  const tau=2*Math.PI,cos=Math.cos,sin=Math.sin
  let seed=20261218
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
  for(let j=0;j<155;j++){
    const speck=document.createElement('i')
    speck.style.cssText='left:'+random()*100+'%;top:'+random()*100+'%;background:'+['#733dff','#43bfd8','#ff8696','#d6a121','#18e17f','#fe4cbc'][j%6]+';opacity:'+(random()*.65+.19)
    $('.yv-confetti').append(speck)
  }
  function surface(width,height){
    const c=document.createElement('canvas')
    c.width=width
    c.height=height
    return c
  }
  const mist=surface(1,1),fog=mist.getContext('2d'),haze=surface(1,1),sky=haze.getContext('2d')
  mist.setAttribute('aria-hidden','true')
  haze.setAttribute('aria-hidden','true')
  field.prepend(mist,haze)
  const noiseSeed=Array.from({length:4096},()=>random()-.5)
  const blend=(a,b,p)=>a+(b-a)*p
  function noise(x,y){
    const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y
    const u=a*a*(3-2*a),v=b*b*(3-2*b)
    const n=(i,j)=>noiseSeed[((X+i)&63)+64*((Y+j)&63)]
    return blend(blend(n(0,0),n(1,0),u),blend(n(0,1),n(1,1),u),v)
  }
  function atmosphere(){
    const W=mist.width=Math.round(Math.max(192,w*.33)),H=mist.height=Math.round(Math.max(118,h*.37))
    const pixels=fog.createImageData(W,H),p=pixels.data
    haze.width=W;haze.height=H
    const curl=sky.createImageData(W,H),q=curl.data
    for(let j=0,k=0;j<H;j++){
      for(let i=0;i<W;i++,k+=4){
        const x=i/W,y=j/H,u=x+(mini?.18:0)
        const a=u-.66,b=y-.51,r=Math.sqrt(a*a*6+b*b)
        const stir=noise(12*u,8*y)*.05+noise(4*u,3*y)*.07
        const warp=y+.086*cos(7*u+1.6)+stir
        const bands=noise(7*u,11*warp+4)*.81+.37*noise(14*u,20*warp)+.2*noise(17*u,10*y+stir)
        const mistLine=y-.25-.064*sin(x*6+2.1)-.032*cos(19*x)-stir
        const cloud=Math.exp(-Math.pow((warp-.312)/.225,2))*(.55+bands)+.44*Math.exp(-Math.pow(mistLine/.092,2))+.2*Math.exp(-Math.pow((mistLine+.136)/.071,2))
        const glow=clamp(1.5-2.9*r)
        const slope=clamp((u-.02)*2.55)
        const vapor=clamp(3.7+15.8*cloud*slope+5*noise(4*u,6*y)-5*glow+5*noise(u*26,y*2+stir),0,28)
        const l=vapor
        p[k]=253-l*1.06;p[k+1]=253-l*1.015;p[k+2]=255-l*.908;p[k+3]=255
        const trace=noise(19*u,18*y+2*stir)+.65*noise(28*u+warp*2,7*warp)+.33*noise(34*u+2*y,36*y)
        const edge=noise(5*u+1,15*warp)+.45*noise(39*u-y*4,3*y)+.3*noise(69*u,5*warp)
        const v=.64*trace+.68*edge
        q[k]=q[k+1]=q[k+2]=v>0?45:255
        q[k+3]=clamp(1.2-3*Math.abs(y-.26))*slope*clamp(Math.abs(v)*26,0,16)
      }
    }
    fog.putImageData(pixels,0,0)
    sky.putImageData(curl,0,0)
  }
  function dot(x,y,r,clr){
    ctx.fillStyle=clr
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
  }
  function halo(x,y,r,clr,strength){
    ctx.globalAlpha=clamp(strength)
    ctx.strokeStyle=clr
    ctx.lineWidth=clamp(unit*1.3,.75,1.3)
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke()
  }
  function smallGlyph(x,y,r,id,alpha){
    ctx.globalAlpha=alpha
    dot(x,y,r,'#fefeff')
    ctx.save()
    ctx.translate(x,y);ctx.scale(r/13,r/13)
    ctx.lineWidth=1.9;ctx.lineJoin='round';ctx.lineCap='round'
    ctx.strokeStyle=ctx.fillStyle=['#45525a','#678e86','#31393f','#56636f','#4e6266','#7d7d8f'][id%6]
    ctx.beginPath()
    switch(id%8){
      case 0:ctx.moveTo(-6,-4);ctx.lineTo(0,5.5);ctx.lineTo(6,-4);ctx.moveTo(-2,-4);ctx.lineTo(2,-4);break
      case 1:ctx.moveTo(-7,4);ctx.lineTo(-1,-5);ctx.lineTo(5,4);ctx.moveTo(-3,4);ctx.lineTo(1,-2);ctx.lineTo(6,4);break
      case 2:ctx.moveTo(-6,-3);ctx.bezierCurveTo(-3,-1,-5,7,0,0);ctx.bezierCurveTo(5,-7,3,1,6,3);break
      case 3:for(let j=-1;j<2;j++)ctx.fillRect(j*4-1,-j*3-1.6,3,3);break
      case 4:ctx.moveTo(-5,5);ctx.lineTo(-5,-5);ctx.lineTo(0,0);ctx.lineTo(5,-5);ctx.lineTo(5,5);break
      case 5:ctx.moveTo(-5,-5);ctx.lineTo(0,5);ctx.lineTo(5,-5);ctx.lineTo(-5,-5);break
      case 6:ctx.moveTo(-4,5);ctx.lineTo(-4,-5);ctx.lineTo(3,-5);ctx.quadraticCurveTo(8,-1,1,0);ctx.lineTo(-1,0);ctx.lineTo(5,5);break
      default:for(let j=-1;j<2;j++){ctx.moveTo(-5,j*4+1.8);ctx.lineTo(5,j*4-1.8)}
    }
    ctx.stroke()
    ctx.restore()
  }
  const drawCenter=createCenter(ctx,surface,clamp,orbitSite.center)
  const radii=[.32,.55,.75,.92,1.08,1.24,1.5,1.9]
  const population=[5,6,9,11,13,15]
  const dust=Array.from({length:1800},()=>{
    const theta=random()*tau,r=Math.sqrt(.09+random()*12.87)
    return [cos(theta)*r,sin(theta)*r*.8,.6+random()*1.1,.3+.7*random(),tau*random()]
  })
  // Place themes first. Every post stays searchable, even when all orbits are full.
  const mapped=Array(population.reduce((a,b)=>a+b,0)).fill(null)
  const anchors=[2,0,4,1,6,8]
  topics.forEach((_,i)=>{mapped[anchors[i]]=-1-i})
  const priority=[9,10,12,8,5,19,6,15,7,11]
  const slots=[...new Set([...priority,...mapped.keys()])].filter(i=>mapped[i]===null)
  nodes.forEach((a,i)=>{
    if(i<slots.length)mapped[slots[i]]=i
    else a.node.hidden=true
  })
  const groups=[],points=[]
  population.forEach((quantity,ring)=>{
    for(let j=0;j<quantity;j++){
      const id=groups.length,entry=mapped[id],key=entry<0?-1-entry:Number.isInteger(entry)?nodes[entry].group:-1
      const g={id,ring,begin:(j+(ring*.618)%1)/quantity,group:key,topic:entry<0,index:entry>=0&&entry!=null?entry:-1,
        node:key<0?null:entry<0?topics[key].node:nodes[entry].node,heat:0,visible:false,points:[],x:0,y:0}
      if(g.node)g.node.group=g
      // Seeded, independent pnodes. Decorative clusters grow sparser at the edge.
      const count=g.topic?70:g.node?24+Math.floor(random()*17):3+Math.floor(random()*(17-ring*2))
      const data=Array.from({length:count},()=>[95+random()**3*255,26+random()*68])
      const width=.016+.011*Math.sqrt(data.length)
      data.forEach(([sz,brightness],k)=>{
        const fraction=Math.sqrt((k+.5)/data.length)
        const a={g,theta:k*Math.PI*(3-Math.sqrt(5))+id,orbit:fraction*width,frequency:.072/(.4+fraction),size:sz/100,brightness:brightness/100,x:0,y:0}

        g.points.push(a)
        points.push(a)
      })
      g.ranked=g.points.slice().sort((a,b)=>b.size-a.size)
      if(g.node){
        const entries=g.topic?topics[g.group].entries:[nodes[g.index]]
        const cues=[]
        for(let i=0;i<8;i++)for(const post of entries){
          if(post.tags[i])cues.push({post,keyword:post.tags[i]})
        }
        g.ranked.forEach((p,i)=>Object.assign(p,cues[i%cues.length]))
      }
      groups.push(g)
    }
  })
  let base=1,unit=1,cx=0,cy=0,ox=0,oy=0,zoom=1,azimuth=1.27,markHeight=0,run=0,velocity=0
  let spinA=0,spinB=0,vA=0,vB=0,lookX=0,lookY=0,arcTilt=0,arcTables=[],last=0,visible=true
  let press=null,pointerOver=null,flashTime=0,pulses=[]
  const homeScale=()=>mini?1.9:1.66
  const camera={x:0,y:0,k:1,tx:0,ty:0,tk:1}
  const windowEdges=()=>{
    const span=wrap.clientWidth/aspect,left=closeup?clamp(1493-span/2,0,w-span):0
    return {left,right:span+left}
  }
  function parkCamera(){
    Object.assign(camera,{x:0,y:0,k:1,tx:0,ty:0,tk:1})
    press=null;zoom=1
    root.classList.remove('yw-focusing')
  }
  const inertialRate=orbitSite.speed*.007/Math.pow(.75,1.5)
  const stillPhase=.146874*tau
  const seedPose=-.14
  const ease=x=>1-(1-clamp(x))**3
  const nearestAngle=x=>x-Math.round(x/tau)*tau
  const fadeX=x=>mini?1:clamp(x/(w*.42))**.63
  const localXY=e=>{
    const bounds=field.getBoundingClientRect()
    return [(e.clientX-bounds.left)*w/bounds.width,(e.clientY-bounds.top)*h/bounds.height]
  }
  function arcTable(r){
    const t=new Float32Array(129)
    let x=r,y=0
    for(let k=1;k<t.length;k++){
      const a=k*tau/128
      const length=r/(1+r*sin(a)*sin(arcTilt)/2.6)
      const X=cos(a)*length,Y=sin(a)*length*cos(arcTilt)
      t[k]=t[k-1]+Math.hypot(X-x,Y-y)
      x=X;y=Y
    }
    return t
  }
  function phaseAngle(ring,distance){
    const table=arcTables[ring],s=distance-Math.floor(distance),wanted=s*table[128]
    let a=0,b=128
    while(b-a>1){
      const mid=(a+b)>>1
      if(table[mid]<wanted)a=mid
      else b=mid
    }
    return tau/128*(a+(wanted-table[a])/(table[b]-table[a]))
  }
  function layout(){
    const full=wrap.clientWidth
    if(!full)return
    framed=!effectOnly&&(closeup||(full>=1760&&sheet.hidden))
    root.classList.toggle('yw-framed',framed)
    root.classList.toggle('yw-enlarged',closeup)
    if(!framed){
      wrap.style.height=''
      inner.style.transform='none'
      aspect=1
    }else{
      const crop=closeup?Math.max(755,Math.min(1450,full*1.25)):2196
      const x=closeup?Math.min(2196-crop,1493-crop/2):0
      aspect=full/crop
      inner.style.transform='scale('+aspect+') translate('+(-x)+'px,'+(closeup?-100:0)+'px)'
      const top=ribbon.hidden?56:100
      wrap.style.height=Math.round(aspect*(676+(closeup?0:top)))+'px'
      root.style.setProperty('--tip-w',Math.round(206/aspect)+'px')
    }
    if(!sheet.hidden||!field.clientWidth)return
    w=field.clientWidth;h=field.clientHeight
    mini=!framed&&w<=620
    dpr=clamp((devicePixelRatio||1)*aspect,1,2)
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    ctx.setTransform(dpr,0,0,dpr,0,0)
    base=framed?1042.59:mini?Math.min(.56*w,.8*h)*1.9:Math.min(.34*w,.9*h)*1.66
    unit=base/1045.8
    atmosphere()
    draw(0)
  }
  const textBounds=[[478,153,919,302],[478,330,987,381],[478,400,829,450],[478,465,743,509]]
  function masking(x,y){
    if(mini||effectOnly)return 1
    if(framed){
      if(x>1040||x<418||y<90||y>575)return 1
      let dist=60
      for(const [a,b,c,d] of textBounds)dist=Math.min(dist,Math.hypot(Math.max(a-x,x-c,0),Math.max(b-y,y-d,0)))
      return clamp((dist-8)/42)
    }
    const L=Math.max(w*.072,w/2-616)
    const dx=Math.max(L-20-x,x-L-Math.min(485,w*.354),0)
    const dy=Math.max(Math.abs(y-h*.47)-Math.min(171,h*.265),0)
    return clamp(Math.hypot(dx,dy)/38)
  }
  function paths(){
    const lift=cos(azimuth),tilt=sin(azimuth),gain=base*zoom
    ctx.lineWidth=1
    ctx.strokeStyle='#070c11'
    radii.forEach((r,i)=>{
      const count=i<6?96:128
      ctx.beginPath()
      ctx.globalAlpha=i<6?.144:i===6?.08:.056
      for(let j=0;j<=count;j++){
        const a=tau*j/count,den=1+tilt*r*cos(a)/2.6
        const x=ox-gain*r*sin(a)/den,y=oy+gain*lift*r*cos(a)/den
        if(!j)ctx.moveTo(x,y)
        else ctx.lineTo(x,y)
      }
      ctx.stroke()
    })
    const rad=base*Math.sqrt(zoom)/(mini?1.9:1.66)
    ctx.fillStyle='#060b12'
    for(let j=0;j<dust.length;j++){
      const [a,b,size,lum,seed]=dust[j],x=ox+a*rad,y=oy+b*rad
      if(x<0||x>w||y<0||y>h)continue
      ctx.globalAlpha=.42*lum*(.8+.2*sin(.8*t+seed))*(.2+.8*masking(x,y))
      ctx.fillRect(x,y,size,size)
    }
  }
  function geodesics(dt){
    if(Math.abs(arcTilt-azimuth)>.004||!arcTables.length){
      arcTilt=azimuth
      arcTables=radii.map(arcTable)
    }
    const gain=zoom*base,tilt=sin(azimuth),lift=cos(azimuth)
    const maskPos=[]
    for(const g of groups){
      const r=radii[g.ring],theta=phaseAngle(g.ring,g.begin+(stillPhase+phase+.035*swayX)/tau)
      const depth=r*sin(theta),z=1/(1+depth*tilt/2.6)
      g.a=theta;g.d=depth
      g.x=ox+cos(theta)*r*gain*z;g.y=oy+depth*gain*lift*z
      const fade=g.textFade=masking(g.x,g.y)
      const radius=.016+.011*Math.sqrt(g.points.length)
      g.r=radius*gain*z
      g.ok=g.x+g.r+25>0&&g.x-g.r-25<w&&g.y+g.r>0&&g.y-g.r<h
      const back=depth<0&&Math.hypot(g.x-cx,g.y-cy)<markHeight*.8
      const fits=g.x>3&&g.y>4&&g.x<w-3&&g.y<h-4
      const clash=maskPos.some(b=>Math.abs(g.x-b.x)<36&&Math.abs(g.y-b.y)<22)
      g.alpha=fade*(back?.1:1)*(clash?0:1)
      if(!clash&&fits)maskPos.push(g)
      g.visible=fits&&g.alpha>.18
      if(g.node){
        const on=g.visible&&(!mini||g.topic)
        if(g.node.hidden===on)g.node.hidden=!on
        if(on){
          g.node.style.transform='translate3d('+g.x.toFixed(2)+'px,'+g.y.toFixed(2)+'px,0) translate(-50%,-50%)'
          g.node.style.opacity=(g.alpha*fadeX(g.x)).toFixed(2)
        }
      }
      if(!press&&!g.visible&&peekTarget===g)clearHover()
      const target=press?press.id===g.id:g===peekTarget||(g.group>=0&&((g.topic&&(g.group===selected||g.group===hover))||hotSpot>=0&&hotSpot===g.index))
      g.heat+=((target?1:0)-g.heat)*(reduced.matches?1:clamp(14*dt))
      if(!g.ok)continue
      const innerGap=Math.min(24,Math.max(9,unit*35))
      const ratio=innerGap/Math.max(g.r,innerGap+1)
      for(const p of g.points){
        const a=p.theta+(run+84.9)*p.frequency
        const u=cos(theta)*r+cos(a)*p.orbit,v=depth+sin(a)*p.orbit
        p.z=1/(1+v*tilt/2.6)
        let X=ox+u*gain*p.z-g.x,Y=oy+v*lift*gain*p.z-g.y
        const len=Math.max(.01,Math.hypot(X,Y))
        const scale=Math.sqrt(1-ratio*ratio+(innerGap/len)**2)
        p.x=g.x+X*scale;p.y=g.y+Y*scale
        if(pointerOver&&!drag&&zoom*homeScale()<2.2){
          const dx=p.x-pointerOver[0],dy=p.y-pointerOver[1]
          const dist=Math.hypot(dx,dy)||1,mag=3*clamp(1-dist/120)**2/dist
          p.x+=dx*mag;p.y+=dy*mag
        }
      }
    }
  }
  function burst(g){
    if(!g.ok)return
    const focused=g.heat,level=peekTarget&&peekTarget!==g?.75:1
    const tone=focused>.01?'rgb('+Math.round(28+94*focused)+','+Math.round(36+1*focused)+','+Math.round(52+196*focused)+')':g.id===6&&t<1.1?'#4e337c':'#1c2434'
    const z=clamp((1/(1+.367*g.d)-.7)/.6,.55,1)
    if(g.points.length>1){
      ctx.strokeStyle=focused>.01?tone:'#0d1013'
      ctx.lineWidth=.6
      ctx.globalAlpha=blend((g.points.length<=6?.39:.26)*z*level,.35,focused)*(.3+.7*g.textFade)
      ctx.beginPath()
      for(const p of g.points){
        ctx.moveTo(g.x,g.y);ctx.lineTo(p.x,p.y)
      }
      ctx.stroke()
    }
    const baseDot=clamp(unit*1.6+.18*(zoom-1),.6,1)
    for(const p of g.points){
      const size=p.radius=baseDot*Math.max(1.9,p.size*p.z*(1+.3*(homeScale()*zoom-1)))+.4*focused
      const mask=zoom>1.04?Math.max(.3,masking(p.x,p.y)):.24+.76*g.textFade
      ctx.globalAlpha=mask*blend((.38+.57*p.brightness)*clamp((p.z-.7)/.6,.55,1)*level,.9,focused)
      dot(p.x,p.y,size,tone)
    }
    if((!g.node||g.node.hidden)&&g.alpha>.02){
      const rad=clamp(unit*18,6,14)
      ctx.globalAlpha=g.alpha*(peekTarget&&peekTarget!==g?.74:1)
      smallGlyph(g.x,g.y,rad*.93,g.id,ctx.globalAlpha)
    }
  }
  function ringsOfLight(front){
    for(const wave of pulses){
      const p=wave.point
      if((p.g.d>0)!==front||!p.g.ok)continue
      const f=(t-wave.when)/1.1
      if(f<0||f>1)continue
      const sc=clamp(unit*1.2,.62,1)
      if(f<.3){ctx.globalAlpha=.76*(1-f/.3);dot(p.x,p.y,3*sc,'#7825fe')}
      halo(p.x,p.y,(2+13*ease(f))*sc,'#7926fb',.78*(1-f))
    }
  }
  function initialLight(){
    pulses=[]
    const spots=[[2,1320,375,.21],[2,1310,399,.115],[4,1762,390,.37],[0,1688,511,.62],[1,1284,540,.27],[6,1045,515,.12],[7,1210,282,.29],[15,1069,149,.6],[19,2140,553,.6],[31,1710,701,.82],[16,1478,156,.06]]
    for(const [id,X,Y,f] of spots){
      const g=groups[id],d=p=>Math.hypot(p.x-X+30,p.y-Y+105)
      if(!g.ok||!g.points.length)continue
      const p=g.points.reduce((a,b)=>d(a)<d(b)?a:b)
      pulses.push({point:p,when:t-f})
    }
    flashTime=t+.081
  }
  function nearPoint(g,x,y,limit=Infinity){
    let best=null
    for(const p of g.points){
      const d=(p.x-x)**2+(p.y-y)**2
      if(d<limit*limit){best=p;limit=Math.sqrt(d)}
    }
    return best
  }
  function labelPoints(){
    const g=press?groups[press.id]:peekTarget
    if(!g)return
    const p=hoverDot?.g===g?hoverDot:null
    if(p)halo(p.x,p.y,Math.max(6,p.size*p.z*2.65+2),'#7724f7',.95)
    const amount=clamp((zoom*homeScale()-2.6)/1.2)
    if(!amount||!g.node)return
    const occupied=[]
    const {left,right}=windowEdges()
    const em=mini?12:clamp(14/aspect,10,29)
    ctx.save()
    ctx.font='450 '+em+'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
    ctx.textBaseline='middle'
    ctx.fillStyle='#060a0d'
    const used=new Set()
    const candidates=p?[p,...g.ranked]:g.ranked
    const pad=em*.42,sep=em*1.12
    const icon=14
    const scale=1+.3*(zoom*homeScale()-1)
    for(const a of candidates.slice(0,press?25:1)){
      const title=a.keyword
      if(!title||used.has(title))continue
      const span=ctx.measureText(title).width,y=a.y
      if(y<em||y>h-em)continue
      const m=masking(a.x,y)
      if(m<.3)continue
      const offset=mini?a.radius+5:Math.max(6*scale,em*.72)
      for(const x of [a.x+offset,a.x-offset-span]){
        const end=x+span
        if(x<left+6||end>right-6||masking(x,y)<.45)continue
        if(!tip.hidden&&cardArea&&x<cardArea[2]+4&&end>cardArea[0]-4&&y<cardArea[3]+em*.58&&y>cardArea[1]-em*.58)continue
        if(Math.abs(y-g.y)<icon+em*.5&&x<g.x+icon&&end>g.x-icon)continue
        if(occupied.some(b=>Math.abs(b.y-y)<sep&&x<b.end+pad&&end>b.x-pad))continue
        if(g.points.some(b=>b!==a&&b.x>x-b.radius-1&&b.x<end+b.radius+1&&Math.abs(y-b.y)<em*.48+b.radius))continue
        ctx.globalAlpha=(a===p?1:.85)*amount*m
        ctx.fillText(title,x,y)
        occupied.push({x,y,end})
        used.add(title)
        break
      }
    }
    ctx.restore()
  }
  let fresh=true
  function draw(dt){
    if(!w||!h)return
    azimuth=(mini?1:1.269696)+.015*swayY
    const s=base*zoom,q=.32*sin(azimuth)/2.6
    ox=originX()+camera.x-swayX*2.16
    oy=originY()+camera.y-swayY*1.45
    cx=ox-.8*swayX
    cy=oy-.32*s*cos(azimuth)*q/(1-q*q)-s*.045
    markHeight=s*.165
    mist.style.transform='translate3d('+(sin(t*.078)*.65+swayX*.22)+'%,'+(sin(t*.11)*.72+swayY*.23)+'%,0) scale(1.02)'
    haze.style.transform='translate3d('+(-sin(t*.14)*2-swayX*.32)+'%,'+(sin(t*.21)*2-swayY*.64)+'%,0) scale(1.065)'
    const veil=clamp((zoom-1)*.33)
    mist.style.opacity=haze.style.opacity=String(1-veil*.68)
    ctx.clearRect(0,0,w,h)
    paths()
    geodesics(dt)
    if(press&&pointerOver&&zoom>1.25&&!press.up){
      const group=groups[press.id]
      const dot=nearPoint(group,...pointerOver,16)
      if(dot&&dot!==hoverDot){hoverDot=dot;detailCard(group,dot)}
    }
    if(peekTarget&&!tip.hidden)placeTip(peekTarget,dt)
    if(fresh){initialLight();fresh=false}
    if(t>=flashTime){
      flashTime=t+.0833
      pulses=pulses.filter(p=>p.when>t-1.1)
      pulses.push({point:points[Math.floor(random()*points.length)],when:t})
    }
    for(const g of groups)if(g.d<=0)burst(g)
    ringsOfLight(false)
    const motionPhase=seedPose+.5*t
    if(cx+markHeight>0&&cx-markHeight<w&&cy+markHeight>0&&cy-markHeight<h)
      drawCenter(cx,cy,markHeight,-.088+.3*lookY+spinA,-.06+.5*lookX+.14*cos(motionPhase)+spinB,-.08*sin(motionPhase))
    for(const g of groups)if(g.d>0)burst(g)
    ringsOfLight(true)
    labelPoints()
    if(!mini&&!effectOnly){
      const fade=ctx.createLinearGradient(0,0,w*.42,0)
      for(const [at,val] of [[0,1],[.2,.55],[.45,.30],[1,0]])fade.addColorStop(at,'rgba(0,0,0,'+val+')')
      ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-out';ctx.fillStyle=fade
      ctx.fillRect(0,0,w*.42,h);ctx.globalCompositeOperation='source-over'
    }
    ctx.globalAlpha=1
  }
  function nearest(x,y){
    let hit=null,score=1
    for(const g of groups){
      if(!g.node||!g.visible||!g.ok)continue
      const r=g.r+9
      const d=((x-g.x)/r)**2+((y-g.y)/Math.max(22,r*cos(azimuth)+12))**2
      if(d<score){hit=g;score=d}
    }
    return hit
  }
  function isMark(x,y){return Math.hypot(x-cx,y-cy)<markHeight*.82}
  function itemAt(g,x,y){
    if(!g.topic||Math.hypot(x-g.x,y-g.y)<18)return g.index
    return nearPoint(g,x,y)?.post?.index??g.index
  }
  function originX(){return framed?1494.06:w*((mini||effectOnly)?.5:.68)}
  function originY(){return framed?349.48:h*.5}
  function beginFocus(g,x,y,now){
    const goal=6.5/homeScale()
    const focus=nearPoint(g,x,y)||g.ranked[0]
    const dx=(ox-g.x)*goal/zoom,dy=(oy-g.y)*goal/zoom
    press={id:g.id,at:now,up:false,k:0,initial:zoom,dx,dy,fromX:camera.x,fromY:camera.y}
    clearTimeout(peekTimer)
    pointerOver=[x,y];peekTarget=g;hoverDot=focus
    hover=g.group;hotSpot=focus.post?.index??-1
    root.classList.add('yw-focusing')
    detailCard(g,focus)
    if(!tip.hidden)placeTip(g)
  }
  function finishFocus(){
    parkCamera()
    clearHover()
    refresh=true
  }
  function setScale(factor,x,y){
    if(press||drag)return
    const c=camera,k=clamp(c.tk*factor,.8,8/homeScale()),ratio=k/c.tk
    c.tx=(x-originX())*(1-ratio)+c.tx*ratio
    c.ty=(y-originY())*(1-ratio)+c.ty*ratio
    c.tk=k
    if(k<=1.02)c.tx=c.ty=0
    speed=0
    refresh=true
  }
  field.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return
    e.preventDefault()
    setScale(Math.exp(-.01*e.deltaY),...localXY(e))
  },{passive:false})
  field.addEventListener('dblclick',e=>{
    if(e.target.closest('button')||press||preview>=0)return
    e.preventDefault()
    setScale(camera.tk>=3?1/camera.tk:2,...localXY(e))
  })
  function cleanMotion(){
    pointerOver=null
    xWanted=yWanted=0
    field.style.cursor=''
    clearHover()
  }
  function resetPose(redraw=true){
    phase=spinA=spinB=t=run=vA=vB=speed=velocity=swayX=swayY=lookX=lookY=0
    press=drag=null
    parkCamera()
    fresh=true
    field.classList.remove('yv-drag')
    cleanMotion()
    if(redraw)draw(0)
  }
  function startPointer(e){
    if(e.button!==0||!e.isPrimary||drag)return
    const [x,y]=localXY(e),buttonGroup=e.target.closest('button')?.group
    const mark=!buttonGroup&&isMark(x,y),g=buttonGroup||(mark?null:nearest(x,y))
    const kind=mark?'mark':g?'zoom':camera.tk>1.02?'pan':'orbit',now=performance.now()
    if(g)beginFocus(g,x,y,now)
    else if(press)finishFocus()
    const index=g?(buttonGroup||e.pointerType!=='mouse'?g.index:itemAt(g,x,y)):-1
    drag={kind,id:e.pointerId,x,y,time:now,down:now,move:0,g,index}
    speed=vA=vB=0
    field.setPointerCapture(e.pointerId)
    field.classList.add('yv-drag')
    if(!g)clearHover()
    refresh=true
  }
  function roll(old,delta,dt,max){
    return dt>.12?0:clamp(blend(old,delta/Math.max(dt,1/240),.35),-max,max)
  }
  function follow(e){
    const [x,y]=localXY(e)
    if(drag&&drag.id===e.pointerId){
      const d=drag,now=performance.now(),dt=(now-d.time)/1000
      const dx=x-d.x,dy=y-d.y
      d.time=now;d.x=x;d.y=y;d.move+=(Math.abs(dx)+Math.abs(dy))*aspect
      if(d.kind==='zoom'&&d.move>6&&now-d.down<300){
        d.kind='orbit';finishFocus()
      }
      if(d.kind==='zoom'){
        pointerOver=[x,y]
        const dot=nearPoint(d.g,x,y,20)
        if(dot&&hoverDot!==dot){hoverDot=dot;detailCard(d.g,dot)}
      }else if(d.kind==='pan'){
        camera.tx+=dx;camera.ty+=dy
      }else if(d.kind==='mark'){
        spinA+=dy*.012;spinB+=dx*.012
        vA=roll(vA,dy*.012,dt,24);vB=roll(vB,dx*.012,dt,24)
      }else if(d.kind==='orbit'){
        const delta=-.006*dx
        phase+=delta
        speed=roll(speed,delta,dt,12)
      }
      refresh=true
      return
    }
    if(e.pointerType!=='mouse'||press)return
    pointerOver=[x,y]
    const direct=e.target.closest('button')?.group
    const hit=direct||(isMark(x,y)?null:nearest(x,y))
    if(!hit){
      xWanted=clamp(2*x/w-1,-1,1)
      yWanted=clamp(2*y/h-1,-1,1)
    }
    field.style.cursor=hit?'pointer':'grab'
    if(hit){
      let index=-1,near=16
      hit.points.forEach((p,i)=>{
        const d=Math.hypot(x-p.x,y-p.y)
        if(d<near){index=i;near=d}
      })
      hoverDot=hit.points[index]||null
      const a=direct?hit.index:itemAt(hit,x,y)
      enter(hit,a)
      if(zoom>1.05&&hoverDot&&!tip.hidden)detailCard(hit,hoverDot)
      refresh=true
    }else if(peekTarget)clearHover()
  }
  function endPointer(e){
    const d=drag
    if(!d||e.pointerId!==d.id)return
    const now=performance.now()
    const decay=paused||e.type==='pointercancel'?0:clamp(1-(now-d.time)/120)
    speed*=decay;vA*=decay;vB*=decay
    if(d.kind==='mark'){
      spinA=nearestAngle(spinA);spinB=nearestAngle(spinB)
    }
    const openItem=d.g?.node&&d.kind==='zoom'&&d.move<=6&&now-d.down<300&&e.type==='pointerup'
    if(press){
      if(openItem||press.k<.025||e.type==='pointercancel')finishFocus()
      else{press.up=true;press.at=now;press.start=press.k}
    }
    blockUntil=now+210
    drag=null
    field.classList.remove('yv-drag')
    if(openItem){
      if(d.index>=0)activate(d.index)
      else pick(d.g.group===selected?-1:d.g.group)
    }
    refresh=true
  }
  field.addEventListener('pointerdown',startPointer)
  field.addEventListener('pointermove',follow)
  field.addEventListener('pointerleave',()=>{if(!press)cleanMotion()})
  window.addEventListener('pointerup',endPointer)
  window.addEventListener('pointercancel',endPointer)
  field.addEventListener('lostpointercapture',e=>{if(e.target===field)endPointer(e)})
  field.addEventListener('click',e=>{
    if(e.detail&&performance.now()<blockUntil){e.stopImmediatePropagation();e.preventDefault()}
  },true)
  function advance(dt){
    if(!paused){
      t+=dt
      const aim=drag&&!press||zoom>1.05?0:peekTarget?.95:1
      velocity+=(aim-velocity)*clamp(dt*2)
      run+=dt*velocity
      phase+=dt*velocity*inertialRate
      if(!drag&&Math.abs(speed)>.004){
        const decay=Math.exp(-2.8*dt)
        phase+=speed*(1-decay)/2.8
        speed*=decay
      }
      swayX+=clamp(dt*2.6)*(xWanted-swayX)
      swayY+=clamp(dt*2.6)*(yWanted-swayY)
    }
    if(!drag){
      if(paused||reduced.matches){
        vA=vB=spinA=spinB=0
      }else{
        vA-=(45*spinA+7.5*vA)*dt;vB-=(45*spinB+7.5*vB)*dt
        spinA+=vA*dt;spinB+=vB*dt
      }
    }
    let mx=0,my=0
    if(!paused&&pointerOver&&!drag){
      const x=pointerOver[0]-cx,y=pointerOver[1]-cy,d=Math.hypot(x,y)||1
      const fall=clamp((d/w-.1)/.4)
      const power=Math.min(1,d/32)*(1-fall*fall*(3-2*fall))
      mx=x/d*power;my=y/d*power
    }
    lookX+=(mx-lookX)*clamp(4*dt)
    lookY+=(my-lookY)*clamp(4*dt)
    if(press){
      const elapsed=performance.now()-press.at
      const fraction=reduced.matches?Number(press.up||elapsed>=300):clamp(elapsed/(press.up?900:1100))
      const amount=fraction<.5?4*fraction**3:1-4*(1-fraction)**3
      press.k=press.up?press.start*(1-amount):amount
      zoom=blend(press.initial,6.5/homeScale(),press.k)
      camera.x=blend(press.fromX,press.dx,press.k)
      camera.y=blend(press.fromY,press.dy,press.k)
      if(press.up&&fraction>=1){
        camera.k=zoom=press.initial
        press=null
        root.classList.remove('yw-focusing')
        clearHover()
      }
    }else{
      const c=camera,m=reduced.matches?1:1-.001**dt
      const maxPan=base*c.tk
      c.tx=clamp(c.tx,-maxPan,maxPan)
      c.ty=clamp(c.ty,-.7*maxPan,.7*maxPan)
      c.k=zoom=blend(c.k,c.tk,m);c.x=blend(c.x,c.tx,m);c.y=blend(c.y,c.ty,m)
    }
  }
  function frame(now){
    if(!root.isConnected)return
    const dt=Math.min(.05,(now-last)*.001)
    const interactive=drag||press||pointerOver||Math.abs(speed)>.004||Math.abs(spinA)+Math.abs(spinB)>.01
    if(visible&&!document.hidden&&sheet.hidden&&preview<0&&dt>(interactive?.014:.030)){
      last=now
      if(!paused||refresh||press||drag||Math.abs(camera.k-camera.tk)>.0001||Math.abs(camera.x-camera.tx)+Math.abs(camera.y-camera.ty)>.05||groups.some(g=>g.heat>.004&&g.heat<.996)){
        advance(dt)
        draw(dt)
        refresh=false
      }
    }
    requestAnimationFrame(frame)
  }
  function setCloseup(value){
    dismissCover(false)
    closeList(false)
    clearHover()
    closeup=value
    $('.yw-closeup').setAttribute('aria-pressed',String(closeup))
    $('.yw-closeup').textContent=closeup?'查看全图':'放大星系'
    layout()
  }
  $('.yw-closeup').onclick=()=>{setCloseup(!closeup)}
  $('.yw-zero').onclick=()=>{pick(-1,false);resetPose()}
  if(effectOnly){
    $('.yw-tools').prepend(pause)
  }else featured(0)
  setPause(reduced.matches)
  paintActive()
  layout()
  reduced.addEventListener?.('change',()=>setPause(reduced.matches))
  new ResizeObserver(layout).observe(field)
  new ResizeObserver(layout).observe(root)
  if('IntersectionObserver' in window)new IntersectionObserver(([r])=>{visible=r.isIntersecting}).observe(root)
  requestAnimationFrame(frame)
})()
