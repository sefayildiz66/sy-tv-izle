const $=id=>document.getElementById(id), v=$('v'), add=$('add'), type=$('type'), group=$('group'), search=$('search'), save=$('save')
let items=[], favorite=false, controller
try{items=JSON.parse(localStorage.getItem('sy.channels')||'[]')}catch{}
function persist(){
 try{localStorage.setItem('sy.channels',JSON.stringify(items))}catch{$('status').textContent='Depolama alanı yetersiz. Değişiklikler geçici.'}
 render()
}
function play(src,title){
 $('hero').hidden=true;$('screen').hidden=false;$('now').textContent=title;$('status').textContent=''
 v.src=src;v.play().catch(e=>{if(e.name!=='AbortError')$('status').textContent='Oynatma başlamadı. Oynat düğmesini veya farklı bir yayın adresini dene.'})
 window.scrollTo(0,0)
}
v.onerror=()=>{$('status').textContent='Yayın açılamadı. Bağlantıyı ve Safari uyumluluğunu kontrol et.'}
function stopVideo(){v.pause();v.removeAttribute('src');v.load();$('screen').hidden=true;$('hero').hidden=false;$('status').textContent=''}
function filterFav(f){favorite=f;render()}
function render(){
 const old=group.value
 group.replaceChildren(new Option('Kategori',''))
 for(const g of new Set(items.map(x=>x.g)))group.add(new Option(g,g))
 group.value=old; if(group.selectedIndex<0)group.selectedIndex=0
 $('all').className=favorite?'':'active';$('fav').className=favorite?'active':''
 $('filters').hidden=!items.length;$('empty').hidden=!!items.length
 const rows=$('rows');rows.replaceChildren()
 const list=items.filter(x=>(!favorite||x.f)&&(!group.value||group.value===x.g)&&x.n.toLocaleLowerCase('tr').includes(search.value.toLocaleLowerCase('tr')))
 $('count').textContent=list.length+' kanal'
 if(!list.length&&items.length)rows.textContent='Bu seçimde kanal yok.'
 let limit=0
 function more(){
 for(const x of list.slice(limit,limit+80)){
 const row=document.createElement('div');row.className='row'
 function btn(t,label,fn){const b=document.createElement('button');b.textContent=t;b.ariaLabel=label;b.onclick=fn;row.append(b)}
 btn(x.n,x.n,()=>play(x.u,x.n))
 btn(x.f?'★':'☆',x.f?'Favorilerden çıkar':'Favoriye ekle',()=>{x.f=!x.f;persist()})
 btn('✕','Sil',()=>{if(confirm(x.n+' silinsin mi?')){if(v.src===x.u)stopVideo();items=items.filter(y=>y!==x);persist()}})
 rows.append(row)}
 limit+=80
 if(limit<list.length){const b=document.createElement('button');b.textContent='Daha fazla göster';b.onclick=()=>{b.remove();more()};rows.append(b)}
 }
 more()
}
search.oninput=group.onchange=render
function openAdd(kind='single'){type.value=kind;type.onchange();add.showModal()}
type.onchange=()=>{
 $('err').textContent='';$('nameField').hidden=type.value!=='single';$('urlField').hidden=type.value==='file';$('fileField').hidden=type.value!=='file'
 $('hint').textContent={single:'Safari uyumlu HLS (.m3u8) veya MP4 adresi gir.',file:'En fazla 5 MB boyutunda bir kanal listesi seç.',list:'Sunucu tarayıcıdan erişime izin vermiyorsa listeyi dosya olarak yükle.'}[type.value]
}
function secure(s){try{let u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
function parse(text){
 if(text.includes('#EXT-X-'))throw Error('Bu bir HLS yayını. Tek kanal seçeneğini kullan.')
 let n='',g='',out=[]
 for(let line of text.split(/\r?\n/)){
 line=line.trim()
 if(line.startsWith('#EXTINF:')){n=line.slice(line.indexOf(',')+1);g=line.match(/group-title="([^"]+)"/i)?.[1]}
 else if(line&&!line.startsWith('#')){let u=secure(line);if(u)out.push({n:n.trim()||'Kanal '+(out.length+1),g:g||'Diğer',u});n=g=''}
 }
 return out
}
add.onclose=()=>controller?.abort()
save.onclick=async()=>{
 const kind=type.value,u=secure($('urlField').value.trim()),file=$('fileField').files[0]
 save.disabled=type.disabled=true;save.textContent='Ekleniyor…';$('err').textContent=''
 const abort=new AbortController();controller=abort;const timer=setTimeout(()=>abort.abort(),18000)
 try{
 if(kind!=='file'&&!u)throw Error('Geçerli bir HTTPS adresi gir.')
 let batch
 if(kind==='single')batch=[{n:$('nameField').value.trim()||new URL(u).hostname,g:'Kişisel',u}]
 else{
 let blob=file
 if(kind==='list'){
 try{let res=await fetch(u,{credentials:'omit',signal:abort.signal,cache:'no-store'});if(!res.ok)throw Error();blob=await res.blob()}catch{throw Error('Liste indirilemedi. M3U dosyası olarak yüklemeyi dene.')}
 }
 if(!blob||blob.size>5000000)throw Error('En fazla 5 MB boyutunda bir dosya seç.')
 batch=parse(await blob.text())
 }
 if(!add.open||abort.signal.aborted)return
 if(!batch.length)throw Error('Listede uygun HTTPS yayını bulunamadı.')
 const seen=new Set(items.map(x=>x.u)),fresh=batch.filter(x=>!seen.has(x.u)&&seen.add(x.u))
 if(!fresh.length)throw Error('Bu yayınlar zaten kayıtlı.')
 items=items.concat(fresh);group.value=search.value='';favorite=false;$('status').textContent=fresh.length+' kanal eklendi.';persist();add.close()
 for(const id of ['nameField','urlField','fileField'])$(id).value=''
 }catch(e){$('err').textContent=e.message}
 finally{clearTimeout(timer);save.disabled=type.disabled=false;save.textContent='Ekle'}
}
render()

$('turkey').onclick=()=>{
 openAdd('list')
 $('urlField').value='https://iptv-org.github.io/iptv/countries/tr.m3u'
 save.click()
}
