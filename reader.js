const games = [
  ['博德之门 III',5,1086940],
  ['神界：原罪 II',19,435150],
  ['行商浪人',31,2186680],
  ['拥王者',43,640820],
  ['正义之怒',52,1184370],
  ['龙腾世纪',66,null,67],
  ['质量效应',84,1328670],
  ['异域镇魂曲',91,null,92]
]
const $ = id => document.getElementById(id)
const stage = $('stage')
const frame = $('float')
const library = $('library')
const modal = document.querySelector('dialog')
const source = n => 'pages/'+n+'.webp'
let reader, single, current = 1
function update(index) {
  current = index+1
  const edge = current===1 || current===100
  frame.classList.toggle('edge',edge)
  frame.style.transform = single || !edge ? '' : 'translateX('+(current===1?-25:25)+'%)'
  $('counter').textContent = single || edge ? current+' / 100' : current+'–'+(current+1)+' / 100'
  $('prev').disabled = current===1
  $('next').disabled = current===100
  const section = games.find(([name,start])=>start===current || (!single && Math.floor(start/2)===Math.floor(current/2)))
  $('game').hidden = !section
  if(section) {
    $('game').textContent = section[0]+' ↗'
    $('game').onclick = ()=>openGame(section)
  }
  for(let i=Math.max(1,current-3);i<=Math.min(100,current+5);i++){
    document.querySelector('[data-number="'+i+'"]').firstElementChild.setAttribute('src',source(i))
  }
}
function layout(){
  const width = stage.clientWidth*.93
  const height = stage.clientHeight*.94
  single = false
  const w = Math.floor(Math.min(width/(single?1:2),height*.705))
  const h = Math.round(w/.705)
  frame.style.width = w*(single?1:2)+'px'
  frame.style.height = h+'px'
  if(reader) reader.destroy()
  const book = document.createElement('div')
  frame.replaceChildren(book)
  book.id='book'
  for(let n=1;n<=100;n++){
    const page=document.createElement('div')
    page.className='page'
    page.dataset.number=n
    const image = new Image()
    image.alt = '第 '+n+' 页'
    image.draggable = false
    image.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none'
    page.append(image)
    book.append(page)
  }
  reader=new St.PageFlip(book,{width:w,height:h,size:'stretch',minWidth:w,minHeight:1,maxWidth:w,maxHeight:h,
    showCover:true,usePortrait:single,autoSize:false,startPage:current-1,flippingTime:720,maxShadowOpacity:.38})
  reader.on('flip',e=>update(e.data))
  reader.loadFromHTML(Array.from(book.children))
  update(reader.getCurrentPageIndex())
}
function openGame(game){
  const [name,start,id]=game
  library.hidden=true
  // Register a journal renderer by Steam ID or section name.
  const journal=window.journals?.[id || name]
  if(journal) return journal({name,start,showLibrary,goToPage})
  goToPage(start)
}
function goToPage(n){
  library.hidden=true
  reader.turnToPage(n-1)
}
function showLibrary(){
  library.hidden=false
}
for(const game of games){
  const [name,start,id,art]=game
  const button=document.createElement('button')
  const img=new Image()
  img.src=id?'covers/'+id+'.jpg':source(art)
  img.alt=''
  button.append(img,name)
  button.onclick=()=>openGame(game)
  $('grid').append(button)
}
$('choose').onclick=showLibrary
$('back').onclick=()=>library.hidden=true
$('prev').onclick=()=>reader.flipPrev()
$('next').onclick=()=>reader.flipNext()
$('zoom').onclick=()=>{
  const count=single || current===1 || current===100?1:2
  $('detail').replaceChildren()
  $('detail').style.cssText='display:flex;width:'+count*1310+'px'
  for(let i=0;i<count;i++){
    const img=new Image()
    img.src=source(current+i)
    img.style.width=100/count+'%'
    $('detail').append(img)
  }
  modal.showModal()
  modal.scrollTo(0,0)
}
$('close').onclick=()=>modal.close()
document.onkeydown=e=>{
  if(modal.open)return
  if(e.key==='Escape')library.hidden=true
  if(!library.hidden)return
  if(e.key==='ArrowRight')$('next').click()
  if(e.key==='ArrowLeft')$('prev').click()
}
let timer
window.onresize=()=>{
  clearTimeout(timer)
  timer=setTimeout(layout,180)
}
layout()





