const avatars = [
  ['Default','default','Sheer black top, shorts and thigh-high boots'],
  ['9k','9k','Off-the-shoulder dress with a lace hem',['black','blue','purple','red','wine']],
  ['Casual','casual','Cropped sweater and short skirt'],
  ['Christmas Bikini','christmas_bikini','Santa hat, fur-trimmed bikini and red stockings',['red','alt']],
  ['Chudzilla','chudzilla','Mint green monster with blue fins'],
  ['Cozy Comfort','cozycomfort','Oversized sweater and stockings',['black','white']],
  ['Gemini','gemini','Pointed ears, harness straps and platform boots'],
  ['Jessie','jessie','Magenta hair and a heart cutout dress',['white','dark']],
  ['KDA','kda','Jacket with a red tie and dark trousers'],
  ['Kelvyn','kelvyn','Short dark hair and black two-piece'],
  ['Knitmas','knitmas','Reindeer antlers, knit sweater and white stockings'],
  ['Latex Suit','latex_suit','Glossy black catsuit'],
  ['Minecraft','minecraft','Blocky character in green and black'],
  ['Minion','minion','Yellow character in blue overalls'],
  ['Penguin','penguin','Black and white penguin costume'],
  ['Seal','seal','Brown seal standing on flippers'],
  ['Wulf','wulf','Dark wolf ears and a fluffy tail']
]
const artworks = [
  ['Arara Vilano','arara','Relaxing on a beach chair','https://x.com/AraraVilano/status/2073993468154679568'],
  ['JenniferRDarts','Requests_July','Figure study on a white background','https://x.com/jenniferrdarts'],
  ['JenniferRDarts','Belle_Render','Portrait among fireflies','https://x.com/jenniferrdarts'],
  ['SiwonVR','chudzilla_side_eye','Chudzilla giving a sideways glance','https://siwonart.carrd.co/'],
  ['RazorTheDoll','IMG_9108','Group of animal characters','https://www.instagram.com/p/DgIBb5OI_Hn/'],
  ['RazorTheDoll','IMG_9353','Taco Belle illustration','https://www.instagram.com/p/DgzwEWgowfy/'],
  ['Moona','kelvynbelle','Two friends by a bridge','https://x.com/moonaVR'],
  ['WolfMagic9','Belle_11-15-26-11-17-26','Portrait against turquoise','https://x.com/wolfmagic9_/status/2123187000845255040'],
  ['Vectorito','vectoritoART','Cat ears and green swimwear by the sea','https://x.com/_vectorito_/status/2066927006399303891']
]
const paths = {
  person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
  palette:'M12 3a9 9 0 1 0 0 18c4 0-2-6 4-6 8 0 6-12-4-12ZM7 12h.3M10 8h.3M15 8h.3M17 11h.3',
  external:'M6 18 18 6M7 6h11v11',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  expand:'M14 5h5v5m0-5-6 6M5 14v5h5m-5 0 6-6',
  close:'M6 6l12 12M6 18 18 6',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'
}
function icon(key) {
  const n = key==='large'?2:3
  const size = 21/n
  const grid = () => Array.from({length:n*n},(_,i)=>
    `<rect x="${3+i%n*size}" y="${3+Math.floor(i/n)*size}" width="${size-3}" height="${size-3}" rx="1.2" fill="currentColor"/>`).join('')
  return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24">${paths[key]?
    `<path d="${paths[key]}" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>`:grid()}</svg>`
}
const $ = s => document.querySelector(s)
const art = document.body.dataset.gallery==='art'
const gallery = $('#gallery')
const dialog = $('dialog')
const cycle = $('.cycle')
const search = $('input')
const colors = {black:'#23212b',blue:'#4269be',purple:'#9660ab',red:'#cc3743',wine:'#831b44',alt:'#f3d6c6',white:'#fff',dark:'#384155'}
const entries = (art?artworks:avatars).map(([name,file,description,extra])=>({
  name,file,description,url:art?extra:null,variants:art?[]:extra||[],index:0
}))
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
$(art?'nav a:last-child':'nav a:first-child').setAttribute('aria-current','page')
search.placeholder = art?'Search artists...':'Search avatars...'
search.setAttribute('aria-label',search.placeholder.slice(0,-3))
document.querySelectorAll('.layouts button').forEach((button,i)=>{
  button.onclick=()=>{
    gallery.classList.toggle('compact',!!i)
    for(const b of button.parentElement.children) b.setAttribute('aria-pressed',b===button)
  }
})

let active
function fileName(item){
  return item.file+(item.index?'_'+item.variants[item.index]:'')+'.webp'
}
function swatches(item,container){
  container.replaceChildren()
  item.variants.forEach((color,i)=>{
    const button=document.createElement('button')
    button.title=item.name+' — '+(color==='alt'?'alternate':color)
    button.setAttribute('aria-label',button.title)
    button.style.setProperty('--color',colors[color])
    button.onclick=()=>{
      item.index=i
      refresh(item)
      if(dialog.open) showPreview()
    }
    container.append(button)
  })
}
function mark(item,container){
  Array.from(container.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===item.index))
}
function refresh(item){
  const img=item.card.querySelector('img')
  img.src=(art?'art/':'thumbs/')+fileName(item)
  img.alt=item.description+(item.variants.length?', '+item.variants[item.index]+' variant':'')
  mark(item,item.card.querySelector('.swatches'))
}
function showPreview(){
  const img=$('.preview img')
  img.src=(art?'art/':'full/')+fileName(active)
  img.alt=active.card.querySelector('img').alt+(art?'':' — front, back and side views')
  $('.source').href=img.src
  mark(active,$('#options'))
}
function openItem(item){
  active=item
  $('#name').textContent=item.name
  swatches(item,$('#options'))
  showPreview()
  if(!dialog.open) dialog.showModal()
}
entries.forEach((item,i)=>{
  const card=item.card=document.createElement('article')
  const title=art?`<a href="${item.url}" target="_blank" rel="noopener">${item.name} ${icon('external')}</a>`:item.name
  card.innerHTML=`<button class="picture"><img ${i>=8?'loading="lazy"':''} alt=""><span>${icon('expand')}</span></button>
    <div class="caption"><h2>${title}</h2><div class="swatches"></div></div>`
  const button=card.querySelector('.picture')
  button.setAttribute('aria-label','Expand '+item.name+' — '+item.description)
  button.onclick=()=>openItem(item)
  swatches(item,card.querySelector('.swatches'))
  refresh(item)
  gallery.append(card)
})
function step(direction){
  const list=entries.filter(item=>!item.card.hidden)
  openItem(list[(list.indexOf(active)+direction+list.length)%list.length])
}
$('[data-icon="prev"]').onclick=()=>step(-1)
$('[data-icon="next"]').onclick=()=>step(1)
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog) dialog.close()}
dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft') step(-1)
  if(e.key==='ArrowRight') step(1)
}
search.oninput=()=>{
  const query=search.value.trim().toLowerCase()
  for(const item of entries) item.card.hidden=!item.name.toLowerCase().includes(query)
  const count=entries.filter(item=>!item.card.hidden).length
  const status=$('[role="status"]')
  status.className=count?'sr':''
  status.textContent=count?count+' results':'No matches. Try a different name.'
}
if(art) cycle.remove()
else {
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function setCycle(on){cycle.setAttribute('aria-checked',on)}
  setCycle(!motion.matches)
  motion.onchange=()=>setCycle(!motion.matches)
  cycle.onclick=()=>setCycle(cycle.getAttribute('aria-checked')!=='true')
  setInterval(()=>{
    if(document.hidden||dialog.open||cycle.getAttribute('aria-checked')!=='true') return
    for(const item of entries){
      if(!item.variants.length||item.card.hidden||item.card.matches(':hover,:focus-within')) continue
      item.index=(item.index+1)%item.variants.length
      refresh(item)
    }
  },5000)
}
