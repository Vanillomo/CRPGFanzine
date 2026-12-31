function openJournalArt(dialog, originals) {
  const images = Array.from(originals, img=>img.cloneNode())
  dialog.innerHTML = `<header class="artTools" aria-label="图片操作">
    <button data-step="-1">缩小</button><button data-scale title="恢复原始大小">100%</button><button data-step="1">放大</button>
    <button data-fit>看全图</button><button data-close>关闭</button>
  </header><div class="artArea"></div>`
  const scaleButton=dialog.querySelector('[data-scale]')
  scaleButton.onclick=()=>resize(1)
  const area=dialog.querySelector('.artArea')
  area.append(...images)
  dialog.querySelector('[data-close]').onclick=()=>dialog.close()
  dialog.showModal()
  const controller=new AbortController()
  dialog.addEventListener('close',()=>controller.abort(),{once:true})
  let scale=1
  function fit(){
    return Math.min(area.clientWidth/images.reduce((sum,img)=>sum+img.naturalWidth,0),
      area.clientHeight/Math.max(...images.map(img=>img.naturalHeight)))
  }
  function resize(value,x=area.clientWidth/2,y=area.clientHeight/2){
    if(images.some(img=>!img.naturalWidth))return
    const rx=(area.scrollLeft+x)/area.scrollWidth
    const ry=(area.scrollTop+y)/area.scrollHeight
    const min=Math.min(.1,fit())
    scale=Math.min(4,Math.max(min,value))
    for(const img of images)img.style.width=img.naturalWidth*scale+'px'
    area.scrollTo(rx*area.scrollWidth-x,ry*area.scrollHeight-y)
    scaleButton.textContent=Math.round(scale*100)+'%'
    dialog.querySelector('[data-step="-1"]').disabled=scale<=min
    dialog.querySelector('[data-step="1"]').disabled=scale>=4
  }
  for(const button of dialog.querySelectorAll('[data-step]')){
    button.onclick=()=>resize(scale*1.25**Number(button.dataset.step))
  }
  dialog.querySelector('[data-fit]').onclick=()=>resize(fit())
  area.onwheel=e=>{
    e.preventDefault()
    const rect=area.getBoundingClientRect()
    resize(scale*1.15**(-Math.sign(e.deltaY)),e.clientX-rect.left,e.clientY-rect.top)
  }
  area.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    area.setPointerCapture(e.pointerId)
    const x=e.clientX+area.scrollLeft,y=e.clientY+area.scrollTop
    area.onpointermove=m=>area.scrollTo(x-m.clientX,y-m.clientY)
    area.onpointerup=u=>{
      if(Math.hypot(u.clientX-e.clientX,u.clientY-e.clientY)>4)return
      const rect=area.getBoundingClientRect()
      resize(Math.abs(scale-fit())<.001?Math.max(1,scale*2):fit(),u.clientX-rect.left,u.clientY-rect.top)
    }
  }
  area.onlostpointercapture=()=>{area.onpointermove=null;area.onpointerup=null}
  window.addEventListener('resize',()=>resize(fit()),{signal:controller.signal})
  Promise.all(images.map(img=>img.decode())).then(()=>{
    if(!controller.signal.aborted)resize(fit())
  }).catch(()=>{if(dialog.open)scaleButton.textContent='加载失败'})
}
