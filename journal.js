const logPanel=document.createElement('section')
logPanel.id='rt'
logPanel.hidden=true
document.body.append(logPanel)
window.journals=window.journals||{}
window.journals[2186680]=({showLibrary,goToPage})=>{
  const works=[
    ['菠萝',null,32],['Paradeisos',null,33],
    ['元龍',null,34],['元龍',null,35],
    ['宿莽','克拉克之星',36],['宿莽','决斗十诫',40]
  ]
  // Page order sets the numbering for each illustrator.
  const imagesByAuthor=new Map()
  for(const work of works){
    if(work[1]!==null)continue
    const group=imagesByAuthor.get(work[0]) || []
    group.push(work)
    imagesByAuthor.set(work[0],group)
  }
  for(const group of imagesByAuthor.values()){
    group.forEach((work,i)=>{work[1]=group.length===1?'图':'图'+(i+1)})
  }
  logPanel.hidden=false
  logPanel.innerHTML=`
    <button id="exitJournal" title="返回游戏库" aria-label="关闭日志，返回游戏库"></button>
    <div class="serviceStrip" aria-hidden="true">
      ${Array.from({length:8},(_,i)=>`<span><img alt="" src="rt-art/journal/icon${i}.png"></span>`).join('')}
    </div>
    <article>
      <nav aria-label="阅读方式">
        <button aria-current="page">作品</button>
        <button id="returnBook">原书</button>
        <button id="returnShelf">游戏库</button>
      </nav><aside><div id="entries"></div></aside>
      <section class="monitor"><header><div class="caption"><small id="workType"></small><span id="byline"></span></div><div class="emblem"><span id="folio"></span></div></header><div id="display"></div><input id="pageScroll" type="range" aria-label="正文阅读位置" min="0" max="1000" value="0"><button class="jump" aria-label="向上阅读"></button><button class="jump" aria-label="向下阅读"></button></section>
    </article>
    <dialog id="artZoom" aria-label="查看原图">
      <div class="zoomControls">
        <button data-action="out" aria-label="缩小">缩小</button>
        <button data-action="scale" title="恢复原始大小">100%</button>
        <button data-action="in" aria-label="放大">放大</button>
        <button data-action="fit">看全图</button>
        <button data-action="close">关闭</button>
      </div>
      <div class="panArea"><img draggable="false" alt="插画"></div>
    </dialog>`
  const find=selector=>logPanel.querySelector(selector)
  const zoom=find('#artZoom')
  const display=find('#display')
  
  const slider=find("#pageScroll")
  const arrows=find('.monitor').querySelectorAll('.jump')
  arrows.forEach((arrow,i)=>{
    arrow.onclick=()=>display.scrollBy(0,(i?1:-1)*display.clientHeight*.7)
  })
  function syncPosition(){
    const extent=display.scrollHeight-display.clientHeight
    slider.disabled=extent<=0
    for(const button of arrows)button.disabled=slider.disabled
    slider.value=extent>0 ? 1000*display.scrollTop/extent : 0
  }
  slider.oninput=()=>display.scrollTop=(display.scrollHeight-display.clientHeight)*slider.value/1000
  display.onscroll=syncPosition
  const resize=new ResizeObserver(syncPosition)
  let page=32
  find('#exitJournal').onclick=()=>find('#returnShelf').click()
  function leave(){
    arm.destroy()
    resize.disconnect()
    zoomResize.disconnect()
    if(zoom.open)zoom.close()
    logPanel.hidden=true
    document.removeEventListener('keydown',handle,true)
  }
  function handle(e){
    if(zoom.open)return
    e.stopPropagation()
    if(e.key==='Escape')find('#returnShelf').click()
  }
  document.addEventListener('keydown',handle,true)
  find('#returnShelf').onclick=()=>{leave();showLibrary()}
  find('#returnBook').onclick=()=>{leave();goToPage(page)}
  const viewport=find('.panArea')
  const enlarged=zoom.querySelector('img')
  let pan=null
  let scale=1
  function fitScale(){
    return Math.min(viewport.clientWidth/enlarged.naturalWidth,viewport.clientHeight/enlarged.naturalHeight,1)
  }
  function setScale(value,x,y){
    if(!zoom.open || !enlarged.naturalWidth)return
    const area=viewport.getBoundingClientRect()
    const rect=enlarged.getBoundingClientRect()
    x??=area.left+area.width/2
    y??=area.top+area.height/2
    const u=Math.max(0,Math.min(1,(x-rect.left)/rect.width))
    const v=Math.max(0,Math.min(1,(y-rect.top)/rect.height))
    scale=Math.max(fitScale(),Math.min(4,value))
    enlarged.style.width=enlarged.naturalWidth*scale+'px'
    const next=enlarged.getBoundingClientRect()
    viewport.scrollBy(next.left+u*next.width-x,next.top+v*next.height-y)
    find('[data-action=scale]').textContent=Math.round(scale*100)+'%'
    find('[data-action=out]').disabled=scale<=fitScale()
    find('[data-action=in]').disabled=scale>=4
    if(pan) pan={...pan,left:viewport.scrollLeft,top:viewport.scrollTop,x:pan.lastX,y:pan.lastY}
  }
  function resetArt(){
    if(!zoom.open || !enlarged.naturalWidth)return
    setScale(1)
    viewport.scrollTo((viewport.scrollWidth-viewport.clientWidth)/2,0)
  }
  enlarged.onload=resetArt
  find('[data-action=close]').onclick=()=>zoom.close()
  find('[data-action=in]').onclick=()=>setScale(scale*1.25)
  find('[data-action=out]').onclick=()=>setScale(scale/1.25)
  find('[data-action=scale]').onclick=()=>setScale(1)
  find('[data-action=fit]').onclick=()=>setScale(fitScale())
  viewport.onwheel=e=>{
    e.preventDefault()
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?viewport.clientHeight:1)
    setScale(scale*Math.exp(-Math.max(-180,Math.min(180,delta))*.002),e.clientX,e.clientY)
  }
  zoom.onkeydown=e=>{
    if(e.key==='+' || e.key==='=' || e.key==='-' || e.key==='0'){
      e.preventDefault()
      if(e.key==='0')setScale(1)
      else setScale(scale*(e.key==='-' ? 0.8 : 1.25))
    }
  }
  enlarged.ondblclick=e=>setScale(scale>fitScale()+.001 ? fitScale():1,e.clientX,e.clientY)
  enlarged.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary)return
    e.preventDefault()
    enlarged.setPointerCapture(e.pointerId)
    pan={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}
  }
  enlarged.onpointermove=e=>{
    if(pan?.id!==e.pointerId)return
    pan.lastX=e.clientX
    pan.lastY=e.clientY
    viewport.scrollTo(pan.left+pan.x-e.clientX,pan.top+pan.y-e.clientY)
  }
  enlarged.onlostpointercapture=()=>{pan=null}
  const zoomResize=new ResizeObserver(()=>{
    if(zoom.open && enlarged.naturalWidth)setScale(scale)
  })
  zoom.onclose=()=>{pan=null;zoomResize.disconnect()}
  const readKey=n=>'rt:read:folio:'+n
  function alreadyRead(n){
    try{return localStorage.getItem(readKey(n))==='1'}catch{return false}
  }
  function select(index){
    const [author,title,n]=works[index]
    page=n
    requestAnimationFrame(syncPosition)
    find('#workType').textContent=index<4 ? title : '文　 /　'+author
    find('#byline').textContent=index<4 ? author : title
    const lastPage=works[index+1]?.[2]-1 || 42
    find('#folio').textContent='P. '+n+(index<4?'':'–'+lastPage)
    resize.disconnect()
    resize.observe(display)
    display.replaceChildren()
    display.scrollTop=0
    const buttons=find('#entries').querySelectorAll('button[data-index]')
    for(const b of buttons){
      const active=Number(b.dataset.index)===index
      b.setAttribute('aria-pressed',String(active))
      if(active){
        arm.follow(b)
        b.querySelector('img').hidden=true
        b.removeAttribute('aria-description')
        try{
          localStorage.setItem(readKey(n),'1')
          localStorage.setItem('rt:lastWork',String(index))
        }catch{}
      }
    }
    if(index<4){
      const view=document.createElement('button')
      view.className='portrait'
      view.title='放大查看'
      const img=new Image()
      img.src=source(n)
      img.alt=author+' '+title
      view.append(img)
      view.onclick=()=>{
        enlarged.src=img.src
        enlarged.alt=img.alt
        zoom.showModal()
        zoomResize.observe(viewport)
        if(enlarged.complete)resetArt()
      }
      display.append(view)
    }else{
      const story=document.createElement('section')
      story.className='story'
      for(const line of window.rtStories[index-4].slice(1)){
        const paragraph=document.createElement('p')
        if(line.startsWith('【诫律')){
          const heading=document.createElement('strong')
          heading.textContent=line
          paragraph.append(heading)
        }else{
          paragraph.textContent=line
        }
        story.append(paragraph)
      }
      display.append(story)
      resize.observe(story)
    }
  }
  const nav=find('nav')
  const tabs=Array.from(nav.children)
  const lens=document.createElement('span')
  lens.className='lens'
  for(let i=0;i<=tabs.length;i++){
    const joint=document.createElement('i')
    joint.className='tabJoint'
    joint.setAttribute('aria-hidden','true')
    nav.append(joint)
  }
  nav.prepend(lens)
  let position=0
  function slide(index){
    position=Math.max(0,Math.min(tabs.length-1,index))
    lens.style.transform='translateX('+position*100+'%)'
  }
  nav.onpointerleave=()=>slide(0)
  nav.onwheel=e=>{
    e.preventDefault()
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    if(Math.abs(delta)>1)slide(position+Math.sign(delta))
  }
  tabs.forEach((tab,i)=>{
    tab.onpointerenter=()=>slide(i)
    tab.onfocus=()=>slide(i)
    tab.onblur=()=>slide(0)
    tab.onkeydown=e=>{
      if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
        e.preventDefault()
        tabs[(i+(e.key==='ArrowRight'?1:2))%3].focus()
      }
    }
  })
  const list=find('#entries')
  const arm=attachPantograph(list)
  for(const [start,end,heading] of [[0,4,'图'],[4,works.length,'文']]){
    const headingRow=document.createElement('h2')
    const fold=document.createElement('button')
    fold.textContent='-// '+heading
    fold.setAttribute('aria-expanded','true')
    headingRow.append(fold)
    list.append(headingRow)
    const members=[]
    fold.onclick=()=>{
      const expanded=fold.getAttribute('aria-expanded')==='true'
      fold.setAttribute('aria-expanded',String(!expanded))
      for(const row of members)row.hidden=expanded
      arm.update()
    }
    for(let i=start;i<end;i++){
      const [author,title,n]=works[i]
      const row=document.createElement('button')
      row.dataset.index=i
      const label=document.createElement('span')
      label.textContent='-- '+author+' / '+title
      const unread=new Image()
      unread.src='rt-art/journal/unread.png'
      unread.alt=''
      unread.hidden=alreadyRead(n)
      if(!unread.hidden)row.setAttribute('aria-description','未读')
      row.append(label,unread)
      row.onclick=()=>select(i)
      members.push(row)
      list.append(row)
    }
  }
  let initial=0
  try{
    const saved=Number(localStorage.getItem('rt:lastWork'))
    if(Number.isInteger(saved) && works[saved] && alreadyRead(works[saved][2]))initial=saved
  }catch{}
  select(initial)
}

// PC JournalView/PantographView: three links, in Rod_AtlasVariant pixels (25 px per Unity unit).
function attachPantograph(list){
  const stage=document.createElement('div')
  stage.className='pantograph'
  stage.setAttribute('aria-hidden','true')
  const sprites={}
  for(const name of ['Bottom','Middle','Top','Joint','Monitor','SkullGear']){
    const image=new Image()
    image.alt=''
    image.draggable=false
    image.src='rt-art/pantograph/'+name+'.png'
    stage.append(image)
    sprites[name]=image
  }
  const text=document.createElement('span')
  stage.append(text)
  list.append(stage)

  const lengths=[6.6357,21.0476,15.7].map(v=>v*25)
  const stops=[[-704,-927],[-635,-840],[-338,-789],[-490,-709],[-625,-588]]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const mix=(x,y,t)=>x+(y-x)*t
  // Five TailPath control points. Unity Y points up; browser Y points down.
  function tailPoint(t){
    const offset=t*(stops.length-1)
    const j=Math.min(stops.length-2,Math.floor(offset))
    return [0,1].map(k=>mix(stops[j][k],stops[j+1][k],offset-j))
  }
  // Alternate between the moving grip and the bottom mount. Each pass keeps the rods rigid.
  const limits=[0,44,74]
  function solve(x,y){
    const chain=[[0,0],[31,163],[57,688],[x,y]]
    function align(i,j,length){
      const dx=chain[i][0]-chain[j][0],dy=chain[i][1]-chain[j][1]
      const scale=length/(Math.hypot(dx,dy)||1)
      chain[i]=[chain[j][0]+dx*scale,chain[j][1]+dy*scale]
    }
    for(let pass=0;pass<40;pass++){
      chain[3]=[x,y]
      for(let i=2;i>=0;i--)align(i,i+1,lengths[i])
      chain[0]=[0,0]
      for(let i=1;i<=3;i++)align(i,i-1,lengths[i-1])
      // Reserve the label column. Let the cable-bearing link bend along the gutter.
      for(let i=1;i<3;i++){
        const limit=limits[i]
        if(chain[i][0]>limit){
          const dx=limit-chain[i-1][0]
          chain[i]=[limit,chain[i-1][1]+Math.sqrt(lengths[i-1]**2-dx*dx)]
          for(let j=i+1;j<=3;j++)align(j,j-1,lengths[j-1])
        }
      }
      if(Math.hypot(chain[3][0]-x,chain[3][1]-y)<2.17)break
    }
    return chain
  }
  // Pin each PNG at the joint axle, not at the geometric center of the sprite.
  function place(name,point,angle,px,py){
    const img=sprites[name]
    img.style.transform='translate('+point[0]+'px,'+point[1]+'px) rotate('+angle+'rad) translate('+(-px)+'px,'+(-py)+'px)'
  }
  let active,head,tail,frame=0,last=0
  let width,height,ratio,origin,goal,progress,pixelScale
  function render(){
    const [x,y]=tailPoint(tail)
    const points=solve((960+x-origin)/ratio,(540-y-head)*height/1080/pixelScale)
    const angle=i=>Math.atan2(points[i+1][1]-points[i][1],points[i+1][0]-points[i][0])
    place('Bottom',points[2],angle(2)-.57,49,38)
    place('Middle',points[1],angle(1)-1.55,33,5.4)
    place('Top',points[0],angle(0)-1.81,67.5,41.5)
    place('Joint',points[1],angle(0)-1.81,32.5,28.5)
    place('SkullGear',points[0],0,26.5,27)
    sprites.Monitor.style.transform='translate(-7.1%,-50%)'
    stage.style.transform='translate('+origin*width/1920+'px,'+head*height/1080+'px) scale('+pixelScale+')'
  }
  function tick(now){
    frame=0
    const dt=Math.max(0,Math.min((now-last)/1000,.05))
    last=now
    const advance=(n,to,speed)=>n+Math.sign(to-n)*Math.min(Math.abs(to-n),speed*dt)
    head=advance(head,goal,400)
    tail=advance(tail,progress,700/620)
    render()
    if(head!==goal || tail!==progress)frame=requestAnimationFrame(tick)
  }
  function update(instant=false){
    cancelAnimationFrame(frame)
    frame=0
    if(!active || !active.offsetHeight || !list.offsetWidth){
      stage.hidden=true
      head=undefined
      return
    }
    const rect=list.getBoundingClientRect()
    const row=active.getBoundingClientRect()
    width=window.innerWidth
    height=window.innerHeight
    const unit=1920/window.innerWidth
    const scaleY=1080/window.innerHeight
    ratio=rect.width*1.19*unit/527
    origin=-.067*rect.width*unit
    goal=(row.top+row.height/2-rect.top)*1080/height
    progress=Math.min(1,Math.max(0,((row.top+row.height/2)*scaleY-300)/620))
    pixelScale=rect.width*1.19/527
    stage.hidden=false
    sprites.Monitor.style.height=(row.height*1.21/pixelScale)+'px'
    text.style.fontSize=parseFloat(getComputedStyle(active).fontSize)/pixelScale+'px'
    if(instant || reduced.matches || head===undefined){
      head=goal
      tail=progress
      render()
    }else{
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }
  }
  const observer=new ResizeObserver(()=>update(true))
  observer.observe(list)
  observer.observe(list.closest('article'))
  return {
    follow(button){
      active=button
      text.textContent=button.querySelector('span').textContent
      update()
    },
    update,
    destroy(){
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }
}
