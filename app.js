const $=id=>document.getElementById(id), v=$('v'), add=$('add'), type=$('type'), group=$('group'), search=$('search'), save=$('save')
let items=[], favorite=false, controller
try{items=JSON.parse(localStorage.getItem('sy.channels')||'[]')}catch{}
function keep(){try{localStorage.setItem('sy.channels',JSON.stringify(items))}catch{$('status').textContent='Depolama alanı yetersiz. Değişiklikler geçici.'}}
let hideDead=true,current=null,cancelProbe=null
try{hideDead=localStorage.getItem('sy.hide')!=='0'}catch{}
function persist(redraw=true){
 keep()
 if(redraw)render()
}
function play(src,title,item=null){
 current=item||{};cancelProbe?.()
 $('hero').hidden=true;$('screen').hidden=false;$('now').textContent=title;$('status').textContent=''
 v.src=src;v.play().catch(e=>{if(e.name!=='AbortError')$('status').textContent='Oynatma başlamadı. Oynat düğmesini veya farklı bir yayın adresini dene.'})
 window.scrollTo(0,0)
}
v.onerror=()=>{
 if(!v.getAttribute('src'))return
 $('status').textContent='Yayın açılamadı. Başka bir kanal dene.'
 if(current?.u&&navigator.onLine){current.s=0;keep()}
}
v.onplaying=()=>{if(current?.u&&current.s!==1){current.s=1;keep()}}
function stopVideo(){const seen=current;current=null;v.pause();v.removeAttribute('src');v.load();$('screen').hidden=true;$('hero').hidden=false;$('status').textContent='';if(seen)render()}
const countries=["AW","AF","AO","AI","AX","AL","AD","AE","AR","AM","AS","AQ","TF","AG","AU","AT","AZ","BI","BE","BJ","BQ","BF","BD","BG","BH","BS","BA","BL","BY","BZ","BM","BO","BR","BB","BN","BT","BV","BW","CF","CA","CC","CH","CL","CN","CI","CM","CD","CG","CK","CO","KM","CV","CR","CU","CW","CX","KY","CY","CZ","DE","DJ","DM","DK","DO","DZ","EC","EG","ER","EH","ES","EE","ET","FI","FJ","FK","FR","FO","FM","GA","GB","GE","GG","GH","GI","GN","GP","GM","GW","GQ","GR","GD","GL","GT","GF","GU","GY","HK","HM","HN","HR","HT","HU","ID","IM","IN","IO","IE","IR","IQ","IS","IL","IT","JM","JE","JO","JP","KZ","KE","KG","KH","KI","KN","KR","KW","LA","LB","LR","LY","LC","LI","LK","LS","LT","LU","LV","MO","MF","MA","MC","MD","MG","MV","MX","MH","MK","ML","MT","MM","ME","MN","MP","MZ","MR","MS","MQ","MU","MW","MY","YT","NA","NC","NE","NF","NG","NI","NU","NL","NO","NP","NR","NZ","OM","PK","PA","PN","PE","PH","PW","PG","PL","PR","KP","PT","PY","PS","PF","QA","RE","RO","RU","RW","SA","SD","SN","SG","GS","SH","SJ","SB","SL","SV","SM","SO","PM","RS","SS","ST","SR","SK","SI","SE","SZ","SX","SC","SY","TC","TD","TG","TH","TJ","TK","TM","TL","TO","TT","TN","TR","TV","TW","TZ","UG","UA","UM","UY","US","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","ZA","ZM","ZW","XK"]
const known={"8qzt4c":"TR","1xo7kon":"TR","1up0mun":"TR","il202r":"TR","157o8dl":"TR","1f2saxc":"TR","1dzlely":"TR","p9rqgl":"TR","1142sfv":"TR","henwem":"TR","1nrolsf":"TR","7sjufv":"TR","uu81ah":"TR","wk383h":"TR","qakre5":"TR","1mo5845":"TR","k5nt8o":"TR","710fls":"TR","1c789yc":"TR","1pbjsq7":"TR","ovmjhs":"TR","bdco3d":"TR","1qmki2j":"TR","10ygj7a":"TR","esj0nl":"TR","8fskdf":"TR","1agzljw":"TR","1wcao9q":"TR","mo96gn":"TR","rue28n":"TR","42tzfd":"TR","1v53f0v":"TR","l76p7h":"TR","3w5gmk":"TR","qt1bqa":"TR","1a4t6he":"TR","1oeuywv":"TR","1494vp6":"TR","o4ruj2":"TR","q313vu":"TR","wzbp6i":"TR","18jtrfp":"TR","euue8m":"TR","1hh4ctn":"TR","1dhe465":"TR","1qr82kh":"TR","1wvfyzl":"TR","1g5b424":"TR","7k4o2m":"TR","lm994f":"TR","hs4cy":"TR","1vcimcd":"TR","4fvx94":"TR","j34qju":"TR","1wiagbi":"TR","27l1z8":"TR","1f6sxu":"TR","1ce6a46":"TR","1t2nks0":"TR","1b26roq":"TR","1l8uyk2":"TR","t737vb":"TR","1unxou6":"TR","1yi8lcu":"TR","1mucprq":"TR","n5g40c":"TR","zl4c1e":"TR","1lr67ky":"TR","1oyob9d":"TR","2a03ty":"TR","13dtmd0":"TR","hkzh68":"TR","l3h1xc":"TR","632xp4":"TR","1tvqazm":"TR","btq37r":"TR","1e7nmg6":"TR","w9jnko":"TR","1ylhjq7":"TR","ninnhj":"TR","1eo6aze":"TR","17v7p3o":"TR","17g291u":"TR","ha7wgg":"TR","1phaz5m":"TR","1s36dd9":"TR","1m6uco1":"TR","pw6wat":"TR","11g1mvi":"TR","zf53ql":"TR","10vuhym":"TR","19r601k":"TR","1brc234":"TR","67j6z2":"TR","1yorzx6":"TR","1kni2uy":"TR","v52gh4":"TR","mzia9y":"TR","vuculy":"TR","20soqe":"TR","111yslu":"TR","dm8c6e":"TR","12zgvzk":"TR","1w1c2mh":"TR","1f6kqim":"TR","1j9ieox":"TR","16xe4ic":"TR","1vc4egy":"TR","16sybpu":"TR","8muwoe":"TR","1v7161i":"TR","1g8q0la":"TR","fd0dni":"TR","wzgp30":"TR","9kkpsm":"TR","1wl1ewj":"TR","1r6exdv":"TR","xhvglk":"TR","145t933":"TR","aznukw":"TR","1aw6rp7":"TR","1pwkf33":"TR","1j676f9":"TR","rrp06e":"TR","n6m2mp":"TR","1grkleu":"TR","14cogs5":"TR","1nbkzkq":"TR","1s0rbvt":"TR","716har":"TR","1a8ejyw":"TR","sis7wk":"TR","az2btw":"TR","107ttil":"TR","1ckoroj":"TR","1yjfxpi":"TR","1rdkxr2":"TR","2jver3":"TR","qnfebw":"TR","1nscec6":"TR","i3uhl9":"TR","9k0luo":"TR","1bfk4jq":"TR","1gtmw06":"TR","1j24iuk":"TR","1oerc1w":"TR","7wka10":"TR","1ca4epp":"TR","3hezug":"TR","f901zx":"TR","11e8woh":"TR","yf00bn":"TR","1iegy0g":"TR","vea3h1":"TR","1a7p0jj":"TR","1fzze39":"TR","g96mpc":"TR","4lqz21":"TR","1reoq1m":"TR","ohvqwy":"TR","ye0g09":"TR","p2x19c":"TR","13ihdm8":"TR","1onqolf":"TR","4x7euj":"TR","7tgrvj":"TR","119yz85":"DE","muzi3y":"DE","vaygfl":"DE","13dd9ij":"DE","hb9p66":"DE","1ihibxo":"DE","1ksp9ct":"DE","1bwrkve":"DE","1d92fbp":"DE","4wf3x6":"DE","rspaks":"DE","1jl9eqn":"DE","14dkdcy":"DE","1c3ev7v":"DE","symmie":"DE","1eg52jp":"DE","1jl0yhe":"DE","1pb6zjb":"DE","6800bk":"DE","2577hn":"DE","1txv76o":"DE","pagqdr":"DE","1apa5cx":"DE","s80q7m":"DE","1j4yme7":"DE","1vejkno":"DE","2dvm5r":"DE","183us4i":"DE","1gsgy6y":"DE","c13adu":"DE","tumkou":"DE","1gx5bo0":"DE","xontw3":"DE","1d93oxr":"DE","dqpp1m":"DE","qzhb1w":"DE","hi20fo":"DE","1vl3xxc":"DE","dd6fnt":"DE","i8tnha":"DE","qnqbqi":"DE","49q0vq":"DE","3gkrc6":"DE","l05i2d":"DE","1m6fdjj":"DE","alf62w":"DE","tbwbr":"DE","1cvc03n":"DE","1ks4bgg":"DE","1b4qni3":"DE","bfmgqj":"DE","48dchn":"DE","17anm8p":"DE","dn0e91":"DE","1nwstw5":"DE","z9oh8s":"DE","lzu05d":"DE","10pec88":"DE","tyv3cm":"DE","11qxyr3":"DE","u7785b":"DE","udbuae":"DE","grd8bh":"DE","lxkyn3":"DE","1gmgey5":"DE","jn9cvi":"DE","o7b67t":"DE","14w79ef":"DE","dun07l":"DE","zgvv43":"DE","j6lbuc":"DE","1sm97tj":"DE","3n1tue":"DE","1enyzzx":"DE","i7kgbg":"DE","11z4mns":"DE","ivoroy":"DE","n7f392":"DE","t1crm2":"DE","11j4408":"DE","a9wnkp":"DE","1mtj6x1":"DE","kyitih":"DE","1lh947i":"DE","l3id4i":"DE","w3x9yu":"DE","1vvoijc":"DE","1eacfjn":"DE","1r5u5hf":"DE","yzmyi2":"DE","xi67gs":"DE","288i0e":"DE","13ithd2":"DE","13qa4p":"DE","1o8x7rv":"DE","ldrjdp":"DE","gjjozy":"DE","1uy30rj":"DE","1nqiol":"DE","wv7acu":"DE","1bkvk7o":"DE","j1k8wa":"DE","16vqpqd":"DE","442bt4":"DE","fcp2b1":"DE","lh84y0":"DE","1ku364q":"DE","16xy1nk":"DE","113mpis":"DE","mjltud":"DE","wjnyut":"DE","pxka1x":"DE","g5ecyz":"DE","1xqpmp5":"DE","1bvx8vv":"DE","c97v75":"DE","fbyi8y":"DE","b60wr2":"DE","18iwzsw":"DE","911wkc":"DE","1w0q6u4":"DE","7ebab8":"DE","1c32g97":"DE","76p9sn":"DE","10tz33j":"DE","1pb4483":"DE","1pwbvgm":"DE","1e0g9hk":"DE","rh7gns":"DE","gtvqnz":"DE","8rnp38":"DE","1trmzvn":"DE","rdto2k":"DE","1t2x1nx":"DE","1jwsl9":"DE","10ne9fj":"DE","pwv9nt":"DE","volgbb":"DE","1ltujpc":"DE","pf1vur":"DE","asr72a":"DE","u1wets":"DE","e5hbpu":"DE","l2ut2x":"DE","sx4xl7":"DE","3nwud8":"DE","1izbngm":"DE","1yvmq4g":"DE","1d9rr9b":"DE","16k4sdy":"DE","1mhayfd":"DE","1fokgcr":"DE","83ohnr":"DE","168ya12":"DE","178l2vl":"DE","hfguvc":"DE","1sq8qhv":"DE","10tetjv":"DE","xxnapi":"DE","xgxjm1":"DE","wxp458":"DE","r49cus":"DE","13383e6":"DE","1k0rog8":"DE","1occ8uz":"DE","1deyyxe":"DE","htn71w":"DE","1ku0kpb":"DE","vyqaol":"DE","1qdwpaf":"DE","1xc5shu":"DE","160wurs":"DE","9tv8pm":"DE","1409er2":"DE","1udng2e":"DE","o7gn80":"DE","jrs0p8":"DE","q8qrr4":"DE","3ccmao":"DE","teew8i":"DE","1m0dira":"DE","1pggrbw":"DE","1owyldl":"DE","18aqwul":"DE","134km5l":"DE","1tqqjy9":"DE","12hl5wt":"DE","124bjus":"DE","11d3kr6":"DE","ej8vb9":"DE","c2a2ca":"DE","1djrj9g":"DE","170qxwi":"DE","kmtlv":"DE","1reszl":"DE","15t1ab1":"DE","1cv8ubx":"DE","9aeh8j":"DE","ruezeu":"DE","12y92ky":"DE","8bfu2m":"DE","1pofbp8":"DE","r7q8lk":"DE","11ajrze":"DE","13aqoe8":"DE","1m0w2k8":"DE","1tfhv0d":"DE","1j8eijp":"DE","12zslb1":"DE","xk95se":"DE","1vk0dea":"DE","4tnvgs":"DE","16by7ku":"DE","hs0x6c":"DE","fkco4q":"DE","5xll90":"DE","6ptrpl":"DE","14uzklt":"DE","dg9s0z":"DE","1jix2lh":"DE","1pw53bp":"DE","a5oh7g":"DE","1mmm5nd":"DE","1xfz99t":"DE","1a3ujqg":"DE","1bype9p":"DE","1flh7lk":"DE","1rnslg1":"DE","a3p4oc":"DE","19o7c5k":"DE","34v27q":"AT","9lekj7":"AT","1y65sdj":"AT","1uhdeel":"AT","1vy4460":"AT","1qmkxvx":"AT","1nj7cdt":"AT","xcq7h2":"AT","1uq1nii":"AT","6csia8":"AT","o7eunp":"AT","dc1al3":"AT","1x4hmq9":"AT","16yjn61":"AT","aaobfh":"AT","1wce8tn":"AT","1ho6ecv":"AT","1kaplkp":"AT","c2dhnv":"AT","1djycob":"AT","1idurc":"AT","cny2pk":"AT","19vagyt":"AT","17m3mam":"AT","xo8re5":"AT","1tmky33":"AT","37t5fy":"AT","r3285b":"AT","lepss2":"AT","cgtjy2":"AT","bozrxi":"AT","1f3h14v":"AT","yarbtj":"AT","1v8rain":"AT","1btx69v":"AT","q1mge7":"AT","14jthet":"AT","1lxlsq7":"AT","1lozzkg":"AT","eegj3s":"AT","ufd4km":"AT"}
function fp(s){let h=2166136261;for(let ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0).toString(36)}
const country=$('country'), assign=$('assign'), names=new Map(), codes=new Map()
const collator=new Intl.Collator('tr',{numeric:true,sensitivity:'base'})
const fold=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
const flag=c=>c?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):''
for(const lang of ['en','de','tr']){
 const display=new Intl.DisplayNames(lang,{type:'region'})
 for(const c of countries){
  const n=display.of(c)
  names.set(c,n);codes.set(fold(n),c);codes.set(c.toLowerCase(),c);codes.set(flag(c),c)
 }
}
for(const [k,v] of Object.entries({tur:'TR',turkey:'TR',turkiye:'TR',deu:'DE',aut:'AT',uk:'GB',usa:'US'}))codes.set(k,v)
const title=c=>c?flag(c)+' '+names.get(c):'Ülkesi bilinmeyen'
const order=(a,b)=>a===b?0:!a?1:!b?-1:a==='TR'?-1:b==='TR'?1:collator.compare(names.get(a),names.get(b))
for(const c of countries.sort(order))assign.add(new Option(title(c),c))
const lookup=s=>codes.get(fold(s||''))||''
function infer(x){
 if(x.c&&names.has(x.c))return x.c
 const match=known[fp(x.u)]
 if(match)return match
 const tag=s=>/^(TV|HD|SD|FM|RADIO|MUSIC|NEWS)$/i.test(s.trim())?'':lookup(s.split(/\s*[|:»•/]\s*|\s+-\s+/)[0].replace(/^\[|\]$/g,''))||lookup(s.match(/^\[([A-Za-z]{2})\]/)?.[1])||lookup(s.match(/[\u{1F1E6}-\u{1F1FF}]{2}/u)?.[0])
 return tag(x.g)||tag(x.n)||''
}
function sourceCountry(s){
 const cc=s.match(/(?:^|\/countries\/)([a-z]{2})(?:\.m3u8?)(?:[?#]|$)/i)?.[1]
 return lookup(cc)||lookup(s.replace(/\.m3u8?$/i,''))
}
let limit=80
function logo(x){
 const box=document.createElement('span'),short=x.n.replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,3).toLocaleUpperCase('tr')||'TV'
 box.className='logo';box.setAttribute('aria-hidden','true')
 if(!x.l){box.textContent=short;return box}
 const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.referrerPolicy='no-referrer'
 img.onerror=()=>{box.textContent=short};img.src=x.l;box.append(img)
 return box
}
function resetList(){limit=80;render()}
function filterFav(f){favorite=f;resetList()}
function render(){
 const old=group.value,previous=country.value
 group.replaceChildren(new Option('Kategori',''))
 for(const g of new Set(items.map(x=>x.g)))group.add(new Option(g,g))
 group.value=old;if(group.selectedIndex<0)group.selectedIndex=0
 const buckets=new Map()
 for(const x of items){
  const c=infer(x)
  if(!buckets.has(c))buckets.set(c,[])
  buckets.get(c).push(x)
 }
 country.replaceChildren(new Option('Tüm ülkeler',''))
 const ordered=[...buckets.keys()].sort(order)
 for(const c of ordered)country.add(new Option(title(c)+' ('+buckets.get(c).length+')',c||'?'))
 country.value=previous;if(country.selectedIndex<0)country.selectedIndex=0
 $('all').className=favorite?'':'active';$('fav').className=favorite?'active':''
 $('filters').hidden=!items.length;$('empty').hidden=!!items.length
 const rows=$('rows'),list=[],q=search.value.toLocaleLowerCase('tr')
 for(const c of ordered){
  if(country.value&&country.value!==(c||'?'))continue
  const filtered=buckets.get(c).filter(x=>(!hideDead||x.s!==0||x.f)&&(!favorite||x.f)&&(!group.value||group.value===x.g)&&x.n.toLocaleLowerCase('tr').includes(q))
  for(const [i,x] of filtered.entries())list.push({x,c,heading:i===0?filtered.length:0})
 }
 $('count').textContent=list.length+' kanal'
 const dead=items.filter(x=>x.s===0&&!x.f).length
 $('hide').hidden=!dead
 $('hide').textContent=hideDead?'Açılmayanları göster ('+dead+')':'Açılmayanları gizle ('+dead+')'
 rows.replaceChildren()
 if(!list.length&&items.length)rows.textContent='Bu seçimde kanal yok.'
 let start=0
 function more(){
 for(const {x,c,heading} of list.slice(start,limit)){
 if(heading){
  const h=document.createElement('h3');h.textContent=title(c)+' · '+heading;rows.append(h)
 }
 const row=document.createElement('div');row.className=x.s===0?'row dead':'row'
 function btn(t,label,fn){const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-label',label);b.onclick=fn;row.append(b);return b}
 const open=btn('',x.n,()=>play(x.u,x.n,x)),name=document.createElement('span')
 open.className='ch';name.textContent=x.n;open.append(logo(x),name)
 const star=btn('','',()=>{
  x.f=!x.f
  updateStar()
  persist(favorite)
 })
 function updateStar(){
  star.textContent=x.f?'★':'☆'
  star.setAttribute('aria-pressed',String(!!x.f))
  star.setAttribute('aria-label',x.f?'Favorilerden çıkar':'Favoriye ekle')
 }
 updateStar()
 if(!c)btn('Ülke','Ülke seç',()=>{
  const dialog=$('editCountry'),select=$('editSelect')
  select.replaceChildren(...Array.from(assign.options).slice(1).map(o=>new Option(o.text,o.value)))
  $('editTitle').textContent=x.n
  $('editSave').onclick=()=>{x.c=select.value;dialog.close();persist()}
  dialog.showModal()
 })
 btn('✕','Sil',()=>{if(confirm(x.n+' silinsin mi?')){if(v.src===x.u)stopVideo();items=items.filter(y=>y!==x);persist()}})
 rows.append(row)}
 start=limit
 if(limit<list.length){const b=document.createElement('button');b.textContent='Daha fazla göster';b.onclick=()=>{b.remove();limit+=80;more()};rows.append(b)}
 }
 more()
}
search.oninput=group.onchange=country.onchange=resetList
function openAdd(kind='single'){assign.value='';type.value=kind;type.onchange();add.showModal()}
type.onchange=()=>{
 $('err').textContent='';$('readyField').hidden=type.value!=='ready';$('assign').hidden=type.value==='ready';$('nameField').hidden=type.value!=='single';$('urlField').hidden=type.value==='file'||type.value==='ready';$('fileField').hidden=type.value!=='file'
 $('hint').textContent={ready:'Herkese açık yayınların IPTV-Org listeleri. Birkaçını arka arkaya ekleyebilirsin, aynı kanal iki kez eklenmez.',single:'Safari uyumlu HLS (.m3u8) veya MP4 adresi gir.',file:'En fazla 5 MB boyutunda bir kanal listesi seç.',list:'Sunucu tarayıcıdan erişime izin vermiyorsa listeyi dosya olarak yükle.'}[type.value]
}
const source=p=>'https://iptv-org.github.io/iptv/'+p+'.m3u'
function secure(s){try{let u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
function parse(text,source='',manual=''){
 if(text.includes('#EXT-X-'))throw Error('Bu bir HLS yayını. Tek kanal seçeneğini kullan.')
 let n='',g='',cc='',l='',out=[]
 const fallback=sourceCountry(source)
 for(let line of text.split(/\r?\n/)){
  line=line.trim()
  if(/^#EXTINF:/i.test(line)){
   const attr=k=>line.match(new RegExp('\\b'+k+'\\s*=\\s*(?:"([^"]*)"|([^\\s,]+))','i'))?.slice(1).find(Boolean)||''
   n=line.replace(/^#EXTINF:(?:"[^"]*"|[^",])*,/i,'').trim()
   g=attr('group-title')
   l=secure(attr('tvg-logo'))
   const id=attr('tvg-id').match(/\.([a-z]{2})(?:@.*)?$/i)?.[1]
   cc=lookup(attr('tvg-country'))||lookup(id)
  }else if(line.startsWith('#EXTGRP:'))g=line.slice(8).trim()
  else if(line&&!line.startsWith('#')){
   const u=secure(line)
   if(u)out.push({n:n||'Kanal '+(out.length+1),g:g||'Diğer',u,c:manual||cc||fallback,...(l?{l}:{})})
   n=g=cc=l=''
  }
 }
 return out
}
add.onclose=()=>controller?.abort()
save.onclick=async()=>{
 const kind=type.value,u=kind==='ready'?source($('readyField').value):secure($('urlField').value.trim()),file=$('fileField').files[0]
 save.disabled=type.disabled=true;save.textContent='Ekleniyor…';$('err').textContent=''
 const abort=new AbortController();controller=abort;const timer=setTimeout(()=>abort.abort(),18000)
 try{
 if(kind!=='file'&&!u)throw Error('Geçerli bir HTTPS adresi gir.')
 let batch
 if(kind==='single')batch=[{n:$('nameField').value.trim()||new URL(u).hostname,g:'Kişisel',u,c:assign.value}]
 else{
 let blob=file
 if(kind==='list'||kind==='ready'){
 try{let res=await fetch(u,{credentials:'omit',signal:abort.signal,cache:'no-store'});if(!res.ok)throw Error();blob=await res.blob()}catch{throw Error(kind==='ready'?'Liste indirilemedi. İnternetini kontrol edip tekrar dene.':'Liste indirilemedi. M3U dosyası olarak yüklemeyi dene.')}
 }
 if(!blob||blob.size>5000000)throw Error('En fazla 5 MB boyutunda bir dosya seç.')
 batch=parse(await blob.text(),kind==='file'?file.name:u,kind==='ready'?'':assign.value)
 }
 if(!add.open||abort.signal.aborted)return
 if(!batch.length)throw Error('Listede uygun HTTPS yayını bulunamadı.')
 const byURL=new Map(items.map(x=>[x.u,x]))
 let added=0,updated=0,logos=0
 for(const x of batch){
  const current=byURL.get(x.u)
  if(!current){byURL.set(x.u,x);added++;continue}
  if(x.l&&x.l!==current.l){current.l=x.l;logos++}
  if(x.c&&(!current.c||(kind!=='ready'&&assign.value))&&x.c!==current.c){current.c=x.c;updated++}
 }
 if(!added&&!updated&&!logos)throw Error('Bu yayınlar zaten kayıtlı.')
 items=[...byURL.values()];limit=80;country.value=group.value=search.value='';favorite=false
 $('status').textContent=[added&&added+' kanal eklendi.',updated&&updated+' kanalın ülkesi güncellendi.',logos&&logos+' logo güncellendi.'].filter(Boolean).join(' ')
 persist();add.close()
 for(const id of ['nameField','urlField','fileField'])$(id).value=''
 }catch(e){$('err').textContent=e.message}
 finally{clearTimeout(timer);save.disabled=type.disabled=false;save.textContent='Ekle'}
}
render()

$('turkey').onclick=()=>{
 openAdd('ready')
 $('readyField').value='countries/tr'
 save.click()
}
$('hide').onclick=()=>{hideDead=!hideDead;try{localStorage.setItem('sy.hide',hideDead?'1':'0')}catch{};resetList()}

// Kanal kontrolü: 1 açılıyor, 0 açılmıyor, null belirsiz
const nativeHLS=!!v.canPlayType('application/vnd.apple.mpegurl'),pause=ms=>new Promise(r=>setTimeout(r,ms))
// Tarayıcının kendi oynatıcısıyla dene: aynı anda tek deneme, hata olursa bir kez daha
let probing=Promise.resolve()
function attempt(u,signal){
 return new Promise(done=>{
  if(signal.aborted||current)return done(null)
  const t=document.createElement('video')
  t.muted=true;t.playsInline=true;t.preload='metadata'
  t.style.cssText='position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;bottom:0;aspect-ratio:auto;border-radius:0'
  const finish=r=>{clearTimeout(timer);cancelProbe=null;t.onerror=t.onloadedmetadata=null;t.pause();t.removeAttribute('src');t.load();t.remove();done(r)}
  const timer=setTimeout(()=>finish(null),9000)
  cancelProbe=()=>finish(null);signal.addEventListener('abort',()=>cancelProbe?.(),{once:true})
  t.onloadedmetadata=()=>finish(1);t.onerror=()=>finish(0)
  document.body.append(t);t.src=u;t.play().catch(()=>{})
 })
}
function probe(u,signal){
 if(!nativeHLS&&!/\.mp4(\?|$)/i.test(u))return null
 const job=probing.then(async()=>{
  const first=await attempt(u,signal)
  if(first!==0)return first
  await pause(400)
  return attempt(u,signal)
 })
 probing=job.catch(()=>null)
 return job
}
async function check(u,signal){
 const abort=new AbortController(),stop=()=>abort.abort(),timer=setTimeout(stop,10000)
 let late=false;const lateTimer=setTimeout(()=>{late=true},9900)
 signal.addEventListener('abort',stop,{once:true})
 const get=a=>fetch(a,{signal:abort.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
 try{
  let r=await get(u)
  if(r.status===404||r.status===410||r.status>=500)return 0
  if(!r.ok)return await probe(u,signal)
  if(!/mpegurl/i.test(r.headers.get('content-type')||'')&&!/m3u8/i.test(u)){stop();return await probe(u,signal)}
  let text=await r.text()
  if(!text.includes('#EXTM3U'))return 0
  if(text.includes('#EXT-X-STREAM-INF')){
   const next=text.slice(text.indexOf('#EXT-X-STREAM-INF')).split(/\r?\n/).slice(1).find(x=>x.trim()&&!x.startsWith('#'))
   if(!next)return 0
   r=await get(new URL(next.trim(),r.url||u))
   if(r.status===404||r.status===410||r.status>=500)return 0
   if(!r.ok)return await probe(u,signal)
   text=await r.text()
  }
  return /#EXTINF|#EXT-X-PART/.test(text)?1:0
 }catch{
  if(signal.aborted)return null
  const seen=await probe(u,signal)
  return late&&seen===null&&!current&&!signal.aborted?0:seen
 }finally{clearTimeout(timer);clearTimeout(lateTimer)}
}
let scanning=null
async function online(){try{return (await fetch('app.webmanifest?t='+Date.now(),{cache:'no-store'})).ok}catch{return false}}
async function scan(){
 if(scanning){scanning.abort();return}
 const q=search.value.toLocaleLowerCase('tr')
 const todo=items.filter(x=>(!country.value||country.value===(infer(x)||'?'))&&(!favorite||x.f)&&(!group.value||group.value===x.g)&&x.n.toLocaleLowerCase('tr').includes(q))
 if(!todo.length)return
 const run=scanning=new AbortController(),say=t=>$('scanState').textContent=t
 let at=0,done=0,good=0,bad=0,streak=0,lost=false
 $('scan').textContent='Durdur'
 say('Kontrol başlıyor…')
 async function worker(){
  while(at<todo.length&&!run.signal.aborted){
   if(current||document.hidden){await pause(700);continue}
   const x=todo[at++],result=await check(x.u,run.signal)
   if(run.signal.aborted)return
   if(result===0&&++streak>7){if(!await online()){lost=true;run.abort();return}streak=0}
   if(result!==0)streak=0
   if(result===null){if(x.s===0)delete x.s}else x.s=result
   done++;if(result===1)good++;if(result===0)bad++
   if(done%15===0)keep()
   say(done+' / '+todo.length+' · '+good+' açılıyor, '+bad+' açılmıyor')
  }
 }
 if(await online())await Promise.all(Array.from({length:5},worker));else lost=true
 const stopped=run.signal.aborted
 scanning=null;keep();$('scan').textContent='Kanalları kontrol et';render()
 say(lost?'İnternet bağlantısı kesildi. Tekrar dene.':(stopped?'Durduruldu: ':'Bitti: ')+good+' açılıyor, '+bad+' açılmıyor'+(done-good-bad?', '+(done-good-bad)+' belirsiz':'')+'.')
}
$('scan').onclick=scan

// Önceden eklenmiş kanalların logolarını haftada bir tamamla
async function fillLogos(){
 let last=0
 try{last=+localStorage.getItem('sy.logos')||0}catch{}
 if(!items.some(x=>!x.l)||Date.now()-last<6048e5)return
 const need=new Map()
 for(const x of items)if(!x.l){const c=infer(x);if(c)need.set(c,(need.get(c)||0)+1)}
 const top=[...need].sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]==='GB'?'uk':x[0].toLowerCase())
 const found=new Map();let ok=false
 await Promise.all(top.map(async c=>{
  try{const r=await fetch(source('countries/'+c),{credentials:'omit'});if(r.ok){for(const x of parse(await r.text()))if(x.l)found.set(x.u,x.l);ok=true}}catch{}
 }))
 let n=0
 for(const x of items)if(!x.l&&found.has(x.u)){x.l=found.get(x.u);n++}
 if(ok)try{localStorage.setItem('sy.logos',Date.now())}catch{}
 if(n){keep();render()}
}
fillLogos()
