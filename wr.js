(()=>{
 const works=[
  ['菠萝',53],['醉钰',54],['Paradeisos',56],['欧阳桂花',57],
  ['莫凉',58],['莫凉',59],['棕木狸',60],['宿莽',61],['宿莽',63]
 ]
 const panel=document.createElement('dialog')
 panel.id='wr'
 document.body.append(panel)
 let current=0
 window.journals[1184370]=({showLibrary,goToPage})=>{
  panel.innerHTML=`<article>
   <nav><button aria-current="page">作品</button><button>原书</button><button>游戏库</button></nav>
   <button class="exit" aria-label="返回游戏库"></button>
   <aside></aside><section><h2></h2><div class="body"></div>
   <div class="rail" hidden><button aria-label="上滚"></button><div class="track"><button aria-label="拖动阅读" class="thumb"></button></div><button aria-label="下滚"></button></div></section>
   <dialog><button aria-label="关闭大图"></button><div></div></dialog>
  </article>`
  const find=s=>panel.querySelector(s)
  const zoom=find('dialog')
  const content=find('.body')
  const rail=find('.rail')
  const track=find('.track')
  const thumb=find('.thumb')
  const extent=()=>content.scrollHeight-content.clientHeight
  const travel=()=>track.clientHeight-thumb.offsetHeight
  function sync(){
   rail.hidden=current<7 || extent()<=0
   if(!rail.hidden) thumb.style.top=travel()*content.scrollTop/extent()+'px'
  }
  content.onscroll=sync
  const observer=new ResizeObserver(sync)
  observer.observe(content)
  panel.onclose=()=>observer.disconnect()
  document.fonts.ready.then(sync)
  find('.rail button').onclick=()=>content.scrollBy(0,-content.clientHeight/4)
  find('.rail > button:last-child').onclick=()=>content.scrollBy(0,content.clientHeight/4)
  track.onclick=e=>{
   if(e.target===track)content.scrollBy(0,Math.sign(e.clientY-thumb.getBoundingClientRect().top)*content.clientHeight*.85)
  }
  thumb.onpointerdown=e=>{
   thumb.setPointerCapture(e.pointerId)
   const start=content.scrollTop
   thumb.onpointermove=m=>content.scrollTop=start+(m.clientY-e.clientY)*extent()/travel()
   thumb.onlostpointercapture=()=>thumb.onpointermove=null
  }
  const back=()=>{panel.close();showLibrary()}
  panel.oncancel=()=>showLibrary()
  find('.exit').onclick=find('nav button:last-child').onclick=back
  find('nav button:nth-child(2)').onclick=()=>{panel.close();goToPage(works[current][1])}
  zoom.querySelector('button').onclick=()=>zoom.close()
  function select(i){
   current=i
   const [author,page]=works[i]
   panel.querySelectorAll('aside button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
   const title=i<7?author:wrStories[i-7][0]
   find('h2').textContent=title
   rail.hidden=true
   content.replaceChildren()
   content.scrollTop=0
   if(i>=7){
    for(const line of wrStories[i-7][1]){
     const p=document.createElement('p')
     p.textContent=line
     content.append(p)
    }
    requestAnimationFrame(sync)
    return
   }
   const view=document.createElement('button')
   view.className='picture'
   for(const n of page===54?[54,55]:[page]){
    const img=new Image()
    img.src='pages/'+n+'.webp'
    img.alt=author+' 第'+n+'页'
    view.append(img)
   }
   view.onclick=()=>{
    const area=zoom.querySelector('div')
    area.replaceChildren(...Array.from(view.children,img=>img.cloneNode()))
    zoom.showModal()
    area.dataset.fit='false'
    area.scrollTo(0,0)
    area.onpointerdown=e=>{
     e.preventDefault()
     area.setPointerCapture(e.pointerId)
     const x=e.clientX+area.scrollLeft,y=e.clientY+area.scrollTop
     area.onpointermove=m=>area.scrollTo(x-m.clientX,y-m.clientY)
     area.onpointerup=up=>{
      if(Math.hypot(up.clientX-e.clientX,up.clientY-e.clientY)>4)return
      const xRatio=x/area.scrollWidth,yRatio=y/area.scrollHeight
      area.dataset.fit=String(area.dataset.fit!=='true')
      area.scrollTo(xRatio*area.scrollWidth-up.clientX,yRatio*area.scrollHeight-up.clientY)
     }
    }
    area.onlostpointercapture=()=>{area.onpointermove=null;area.onpointerup=null}
   }
   content.append(view)
  }
  works.forEach(([author,page],i)=>{
   if(i===0||i===7){
    const h=document.createElement('h3')
    h.textContent=i?'文':'图'
    find('aside').append(h)
   }
   const b=document.createElement('button')
   b.textContent=author+' / '+(i<7?'图'+(i===4||i===5?i-3:''):wrStories[i-7][0])
   b.onclick=()=>select(i)
   find('aside').append(b)
  })
  select(current)
  panel.showModal()
  sync()
 }
})()
