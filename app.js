const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const labels={primary_programme_read:'Изучена программа',adjacent:'Смежные занятия',legacy_needs_recheck:'Нужна перепроверка',primary_historical_programme_read_current_pending:'Архивная программа',primary_contact_read_programme_pending:'Проверен контакт'}
const link=(url,name)=>/^https?:\/\//i.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(name||url)+'</a>':''
const join=(...values)=>values.flat().filter(x=>x!=null&&x!=='').join(' · ')
let data=[],matches=[],shown=0
function search(){
 const terms=$('q').value.toLowerCase().trim().split(/\s+/)
 matches=data.filter(r=>(!$('country').value||r.country===$('country').value)&&(!$('statusFilter').value||r.research_status===$('statusFilter').value)&&terms.every(t=>r.search.includes(t)))
 $('count').textContent=matches.length?'Найдено '+matches.length+' из '+data.length:'Ничего не найдено. Измените запрос или сбросьте фильтры.'
 shown=0;$('cards').replaceChildren();moreCards()
}
function moreCards(){
 for(const r of matches.slice(shown,shown+24)){
 const el=document.createElement('article')
 el.innerHTML='<div class=line><b class=tag>'+esc(r.country)+'</b><small>'+esc(labels[r.research_status])+'</small></div><h2>'+esc(r.name)+'</h2><small>'+esc(join(r.cities.slice(0,2))||r.region)+'</small><p>'+esc(r.summary_ru||join(r.formats)||r.current_scope)+'</p><div class=line><button>Подробнее</button>'+link(r.website,'Сайт ↗')+'</div>'
 el.querySelector('button').onclick=()=>{location.hash=r.id};$('cards').append(el);shown++
 }
 $('more').hidden=shown>=matches.length
}
function show(){
 const r=data.find(r=>r.id===location.hash.slice(1)),d=$('detail')
 if(!r){d.close();return}
 $('code').textContent=r.country+' · '+r.id
 const section=(title,list,fmt)=>list?.length?'<details><summary>'+title+' ('+list.length+')</summary><ul>'+list.map(i=>'<li>'+fmt(i)+' '+link(i.source_url,'Источник')+'</li>').join('')+'</ul></details>':''
 const field=(name,value)=>value?'<p><b>'+name+'</b> '+esc(value)+'</p>':''
 $('body').innerHTML='<h2>'+esc(r.name)+'</h2><small>'+esc(join(labels[r.research_status],r.last_verified_at))+'</small><p>'+esc(r.summary_ru)+'</p>'+link(r.website,'Открыть сайт ↗')+
 field('География',join(r.cities,r.address))+field('Форматы',join(r.formats))+field('Условия заказа',join(r.booking_conditions))+field('Стоимость',r.pricing_status)+
 section('Программы',r.programmes,i=>'<b>'+esc(i.name)+'</b><br>'+esc(join(i.programme_type,i.duration_minutes?i.duration_minutes+' мин':'',i.age_min!=null?'от '+i.age_min+' лет':'',i.audience,i.notes)))+
 section('Цены и условия',r.pricing,i=>esc(join(i.programme_scope,i.amount,i.currency_code||i.published_symbol,i.unit,i.notes,i.observed_at)))+
 section('Площадки',r.venues,i=>esc(join(i.name,i.city,i.address)))+section('Контакты',r.public_contacts,i=>esc(join(i.value,i.role)))+
 section('Сведения',r.facts,i=>esc(i.value))+section('Карты',r.map_links,i=>link(i.url))+section('Соцсети',r.social_links,i=>link(i.url))+section('Медиа',r.media_links,i=>link(i.url))+section('Источники',r.source_urls,i=>link(i))
 d.showModal();d.scrollTop=0
}
$('detail').onclose=()=>history.replaceState(null,'',location.pathname+location.search)
$('closeBtn').onclick=()=>$('detail').close()
window.onhashchange=show
$('filters').onsubmit=e=>e.preventDefault()
$('filters').onreset=()=>setTimeout(search)
$('filters').oninput=search;$('more').onclick=moreCards
fetch('catalog.json').then(res=>res.json()).then(rows=>{
 data=rows
 for(const c of [...new Set(data.map(r=>r.country))].sort((a,b)=>a.localeCompare(b,'ru'))) $('country').add(new Option(c,c))
 for(const [k,v] of Object.entries(labels))$('statusFilter').add(new Option(v,k))
 for(const r of data)r.search=join(r.id,r.name,r.region,r.country,r.cities,r.city_aliases,r.formats,r.topics,r.address,r.summary_ru,r.programmes.map(i=>i.name)).toLowerCase()
 search();show()
}).catch(e=>{console.error(e);$('count').textContent='Не удалось загрузить каталог. Обновите страницу или скачайте Excel.'})
