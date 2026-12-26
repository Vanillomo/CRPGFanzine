const logPanel=document.createElement('section')
logPanel.id='rt'
logPanel.hidden=true
document.body.append(logPanel)
window.journals=window.journals||{}
window.journals[2186680]=({showLibrary,goToPage})=>{
  const works=[
    ['菠萝','插画',32],['Paradeisos','插画',33],
    ['元龍','插画 Ⅰ',34],['元龍','插画 Ⅱ',35],
    ['宿莽','克拉克之星',36],['宿莽','决斗十诫',40]
  ]
  logPanel.hidden=false
  logPanel.innerHTML=`
    <article>
      <nav aria-label="阅读方式">
        <button aria-current="page">作品</button>
        <button id="returnBook">原书</button>
        <button id="returnShelf">游戏库</button>
      </nav><aside><h2>作品清单</h2><div id="entries"></div></aside>
      <section class="monitor"><header><span id="byline"></span><span id="folio"></span></header><div id="display"></div><input id="pageScroll" type="range" aria-label="正文阅读位置" min="0" max="1000" value="0"></section>
    </article>
    <dialog id="artZoom" aria-label="查看插画">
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
  function syncPosition(){
    const extent=display.scrollHeight-display.clientHeight
    slider.disabled=extent<=0
    slider.value=extent>0 ? 1000*display.scrollTop/extent : 0
  }
  slider.oninput=()=>display.scrollTop=(display.scrollHeight-display.clientHeight)*slider.value/1000
  display.onscroll=syncPosition
  const resize=new ResizeObserver(syncPosition)
  let page=32
  function leave(){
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
  function select(index){
    const [author,title,n]=works[index]
    page=n
    requestAnimationFrame(syncPosition)
    find('#byline').textContent=index<4 ? author+'　 /　'+title : title
    find('#folio').textContent=index<4 ? 'P. '+n : author+'　 /　P. '+n+'–'+(works[index+1]?.[2]-1 || 42)
    resize.disconnect()
    resize.observe(display)
    display.replaceChildren()
    display.scrollTop=0
    find('#entries').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.index==index)))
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
  works.forEach(([author,title,n],i)=>{
    const item=document.createElement('button')
    item.dataset.index=i
    item.innerHTML=`<img alt="" src="${i<4?"covers/thumb"+n+".webp":"rt-art/JournalIcon_NewQuest_Paper.png"}"><span>${author} / ${title}</span>`
    item.onclick=()=>select(i)
    find('#entries').append(item)
  })
  select(0)
}
