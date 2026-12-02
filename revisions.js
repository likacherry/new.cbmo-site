// Локальные дополнения к исходному сайту. Демо-сведения помечены в HTML.
(()=>{const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function search(input,update){let clear=input.parentElement.querySelector('.revision-clear');input.addEventListener('input',()=>{clear.hidden=!input.value;update(input.value)});clear.onclick=()=>{input.value='';clear.hidden=true;update('');input.focus()};update('')}
const items=all('.map_item_map');let map=null,markers=[];
if(items.length){
 items.forEach(item=>{if(item.querySelector('.baloon_content').textContent.includes('Коккинаки'))item.dataset.map='[55.804719,37.54692]'});
 const host=document.querySelector('#map'),frame=document.createElement('iframe');frame.title='Управления ЦБ МО на Яндекс Картах';frame.loading='lazy';frame.referrerPolicy='no-referrer-when-downgrade';frame.allowFullscreen=true;frame.className='yandex-office-map';
 const points=[...new Set(items.map(x=>{const point=JSON.parse(x.dataset.map);return point[1]+','+point[0]+',pm2blm'}))].join('~');
 const mapUrl=(point,zoom)=>'https://yandex.ru/map-widget/v1/?ll='+encodeURIComponent(point[1]+','+point[0])+'&z='+zoom+'&pt='+encodeURIComponent(points);
 frame.src=mapUrl([55.65,37.7],8);host.replaceChildren(frame);map={setView(point,zoom){frame.src=mapUrl(point,zoom)}};markers=items.map((x,i)=>({ids:[i],m:{openPopup(){}}}));

 items.forEach((x,i)=>{let title=x.querySelector(':scope>span'),button=document.createElement('button');button.type='button';button.className='revision-map-focus';button.setAttribute('aria-label',title.textContent+' — показать на карте');title.before(button);button.append(title);button.onclick=()=>{if(map){map.setView(JSON.parse(x.dataset.map),13);markers.find(m=>m.ids.includes(i))?.m.openPopup()}else window.open('https://yandex.ru/maps/?pt='+JSON.parse(x.dataset.map).reverse().join(',')+'&z=15','_blank','noopener')}})}
window.addEventListener('office-map-select',e=>{const item=items.find(x=>x.querySelector('.baloon_h3').textContent.match(/№\s*(\d+)/)?.[1]===String(e.detail.id));if(item&&map)map.setView(JSON.parse(item.dataset.map),13)});
all('a[target="_blank"]').forEach(a=>a.rel='noopener');})();
// Подменю «О нас»: наведение мышью, клавиатура и нажатие на сенсорном экране.
document.querySelectorAll('.about-nav-dropdown').forEach(menu=>{
 const trigger=menu.querySelector('button');
 const setOpen=open=>{menu.classList.toggle('is-open',open);trigger.setAttribute('aria-expanded',String(open))};
 menu.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&window.matchMedia('(min-width: 992px)').matches)setOpen(true)});
 menu.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&window.matchMedia('(min-width: 992px)').matches&&!menu.contains(document.activeElement))setOpen(false)});
 trigger.addEventListener('click',()=>setOpen(!menu.classList.contains('is-open')));
 menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))setOpen(false)});
 menu.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setOpen(false);trigger.focus()}if(e.key==='ArrowDown'&&e.target===trigger){e.preventDefault();setOpen(true);menu.querySelector('a').focus()}});
 document.addEventListener('click',e=>{if(!menu.contains(e.target))setOpen(false)});
});
// Mobile fixed header reserves its actual height before any scrolling.
(()=>{const header=document.querySelector('header');if(!header)return;const sync=()=>document.documentElement.style.setProperty('--site-header-height',header.getBoundingClientRect().height+'px');new ResizeObserver(sync).observe(header);window.addEventListener('resize',sync);sync()})();
// Keep disclosure interaction at the current viewport position.
document.querySelectorAll('.leadership-directions').forEach(details=>{const summary=details.querySelector('summary');summary.addEventListener('click',e=>{e.preventDefault();const top=window.scrollY;summary.focus({preventScroll:true});details.open=!details.open;requestAnimationFrame(()=>window.scrollTo({top,behavior:'instant'}))})});
// Mobile navigation stays open while scrolling; only explicit dismissal closes it.
(()=>{const header=document.querySelector('header'),button=document.querySelector('button.m_menu_btn');if(!button)return;const close=()=>{header.classList.remove('mobile-menu-open');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Открыть меню')};button.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();const open=header.classList.toggle('mobile-menu-open');button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')},true);document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});document.addEventListener('click',e=>{if(!header.contains(e.target))close()});header.querySelectorAll('.m_menu a').forEach(a=>a.addEventListener('click',close))})();
// Карусель направлений: кнопки, клавиатура и нативное перелистывание пальцем.
(()=>{
 const viewport=document.querySelector('.activity-viewport');if(!viewport)return;
 const cards=Array.from(viewport.querySelectorAll('.activity-card')),prev=document.querySelector('.activity-prev'),next=document.querySelector('.activity-next'),dots=Array.from(document.querySelectorAll('[data-activity-index]')),status=document.querySelector('.activity-status');
 let index=0,activityTimer=null;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resetActivityTimer(){clearInterval(activityTimer);if(!reduced&&!document.hidden)activityTimer=setInterval(()=>go(index>=maximum()?0:index+1),7000)}
 const step=()=>cards[1].offsetLeft-cards[0].offsetLeft;
 const visible=()=>Math.max(1,Math.round((viewport.clientWidth+(step()-cards[0].offsetWidth))/step()));
 const maximum=()=>Math.max(0,cards.length-visible());
 function sync(){index=Math.min(maximum(),Math.max(0,Math.round(viewport.scrollLeft/step())));prev.disabled=index===0;next.disabled=index===maximum();dots.forEach((b,i)=>{b.hidden=i>maximum();b.setAttribute('aria-current',String(i===index));b.setAttribute('aria-label',visible()===1?`Показать направление ${i+1}`:`Показать направления ${i+1}–${Math.min(cards.length,i+visible())}`)})}
 function go(i){const target=Math.max(0,Math.min(maximum(),i));viewport.scrollTo({left:target*step(),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 prev.onclick=()=>{go(index-1);resetActivityTimer()};next.onclick=()=>{go(index+1);resetActivityTimer()};dots.forEach(b=>b.onclick=()=>{go(+b.dataset.activityIndex);resetActivityTimer()});
 viewport.addEventListener('focusin',()=>clearInterval(activityTimer));
 viewport.addEventListener('focusout',e=>{if(!viewport.contains(e.relatedTarget))resetActivityTimer()});
 viewport.addEventListener('pointerdown',()=>clearInterval(activityTimer));
 viewport.addEventListener('pointerup',resetActivityTimer);
 viewport.addEventListener('pointercancel',resetActivityTimer);
 document.addEventListener('visibilitychange',resetActivityTimer);
 viewport.addEventListener('scroll',sync,{passive:true});viewport.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))}});
 new ResizeObserver(sync).observe(viewport);sync();resetActivityTimer();
})();
