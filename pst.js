(()=>{
  const works=[92,94]
  const panel=document.createElement('dialog')
  panel.id='pst'
  panel.setAttribute('aria-label','异域镇魂曲作品日志')
  document.body.append(panel)
  let selected=0
  window.journals[466300]=({showLibrary,goToPage,originalPage})=>{
    if(works.includes(originalPage))selected=works.indexOf(originalPage)
    panel.innerHTML=`<article>
      <nav aria-label="阅读方式">
        <button aria-current="page">作品</button><button class="original">原书</button><button class="library">游戏库</button>
      </nav>
      <button class="exit" aria-label="返回游戏库"></button>
      <aside aria-label="作品目录"></aside>
      <section aria-label="作品详情"><h2></h2><button class="preview" title="放大查看"></button></section>
      <button class="previous">上一幅</button><button class="following">下一幅</button>
      <button class="expand">放大</button>
    </article><dialog aria-label="插画大图"></dialog>`
    const get=s=>panel.querySelector(s)
    const buttons=works.map((_,i)=>{
      const button=document.createElement('button')
      button.textContent='哀鸽咏者 / 图'+(i+1)
      button.onclick=()=>select(i)
      get('aside').append(button)
      return button
    })
    function select(i){
      selected=i
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
      get('h2').textContent=buttons[i].textContent
      const img=new Image()
      img.alt=buttons[i].textContent
      img.src='pst-art/'+works[i]+'.jpg'
      get('.preview').replaceChildren(img)
      get('.previous').disabled=i===0
      get('.following').disabled=i===works.length-1
    }
    const back=()=>{panel.close();showLibrary()}
    panel.oncancel=()=>showLibrary()
    get('.exit').onclick=get('.library').onclick=back
    get('.original').onclick=()=>{panel.close();goToPage(works[selected])}
    get('.previous').onclick=()=>{select(selected-1)}
    get('.following').onclick=()=>{select(selected+1)}
    get('.expand').onclick=get('.preview').onclick=()=>openJournalArt(get('dialog'),get('.preview').children)
    select(selected)
    panel.showModal()
  }
})()
