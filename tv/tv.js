(function(){
'use strict'
var $=function(id){return document.getElementById(id)},v=$('video'),app=window.tizen&&window.tizen.application,api=window.webapis&&window.webapis.avplay
var channels=[],list=[],menu=[],section='all',column=0,index=0,mi=0,playing=false,serial=0,hls=null,hide,timeout,toastTimer,dialog=false,generation=0
var hideDead=true,scanning=null,cancelProbe=null,queue=[],ready=[["countries/tr","Türkiye"],["countries/at","Avusturya"],["countries/de","Almanya"],["countries/ch","İsviçre"],["countries/az","Azerbaycan"],["countries/ba","Bosna-Hersek"],["countries/rs","Sırbistan"],["countries/uk","İngiltere"],["countries/us","ABD"],["countries/fr","Fransa"],["countries/it","İtalya"],["countries/nl","Hollanda"],["languages/tur","Türkçe yayınlar"],["languages/deu","Almanca yayınlar"],["languages/kur","Kürtçe"],["languages/ara","Arapça"],["categories/news","Haber (dünya)"],["categories/sports","Spor (dünya)"],["categories/music","Müzik (dünya)"],["categories/movies","Film (dünya)"],["categories/kids","Çocuk (dünya)"],["categories/documentary","Belgesel (dünya)"]]
try{hideDead=localStorage.getItem('sytv.hide')!=='0'}catch(e){}
var storage='sytv.screen.v1',remote=!!window.SY_PRIVATE,rev=0,locked=false
function read(){try{return JSON.parse(localStorage.getItem(storage)||'[]')}catch(e){return []}}
function store(){try{localStorage.setItem(storage,JSON.stringify(channels))}catch(e){toast('TV belleği dolu. Değişiklikler geçici.')}}
function toast(s){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;toastTimer=setTimeout(function(){$('toast').hidden=true},4800)}
function clock(){$('clock').textContent=new Date().toTimeString().slice(0,5)}
clock();setInterval(clock,30000)
function button(el,label,action,style){
 var b=document.createElement('button');b.textContent=label;b.className=style||'';b.onclick=action;el.appendChild(b);return b
}
function country(x){return (labels[x.c]&&x.c)||known[fp(x.u)]||'?'}
function label(c){return labels[c]||'Ülkesi bilinmeyen'}
function focus(b){if(b)b.focus()}
function render(){
 if(playing||dialog)return
 var nav=$('nav'),rows=$('rows'),counts={},favorites=0,dead=0
 nav.textContent='';rows.textContent=''
 channels.forEach(function(x){if(x.s===0&&!x.f){dead++;if(hideDead)return}var c=country(x);counts[c]=(counts[c]||0)+1;if(x.f)favorites++})
 menu=[['all','Tüm kanallar'],['fav','★  Favoriler ('+favorites+')']]
 if(remote)menu.push(['refresh','Listeyi yenile'])
 else menu.push(['add','＋ Kanal listesi ekle'],['url','M3U bağlantısı ekle'])
 if(channels.length)menu.push(['scan',scanning?'Kontrolü durdur':'Kanalları kontrol et'])
 if(dead)menu.push(['hide',(hideDead?'Açılmayanları göster (':'Açılmayanları gizle (')+dead+')'])
 menu.push(['demo','Görüntü testi'])
 Object.keys(counts).sort(function(a,b){return a===b?0:a==='TR'||b==='?'?-1:b==='TR'||a==='?'?1:label(a).localeCompare(label(b),'tr')}).forEach(function(c){menu.push([c,label(c)+' ('+counts[c]+')'])})
 if(!menu.some(function(m){return m[0]===section}))section='all'
 mi=Math.max(0,Math.min(mi,menu.length-1))
 var first=Math.max(0,Math.min(mi-3,menu.length-8)),target
 menu.slice(first,first+8).forEach(function(m,i){
 var b=button(nav,m[1],function(){mi=first+i;choose()},section===m[0]?'current':'');if(!column&&mi===first+i)target=b
 })
 list=channels.filter(function(x){return (!hideDead||x.s!==0||x.f)&&(section==='all'||(section==='fav'&&x.f)||country(x)===section)})
 if(section==='all'||section==='fav')list.sort(function(a,b){var x=country(a),y=country(b);return x===y?0:x==='TR'||y==='?'?-1:y==='TR'||x==='?'?1:label(x).localeCompare(label(y),'tr')})
 $('heading').textContent=section==='all'?'Kanallar':section==='fav'?'Favoriler':label(section)
 index=Math.max(0,Math.min(index,list.length-1))
 $('count').textContent=list.length?(index+1)+' / '+list.length:''
 if(!list.length){
 var box=document.createElement('div');box.className='empty';rows.appendChild(box)
 var title=document.createElement('h2');title.textContent=section==='fav'?'Henüz favorin yok':'SY TV’ye hoş geldin';box.appendChild(title)
 var p=document.createElement('p');p.textContent=section==='fav'?'Kanalın yanındaki yıldızı seç.':remote?'Telefondaki SY TV kanal listen bu ekranda görünür.':'Kumandadaki oklarla gez. Bir kanalı tam ekran izlemek için OK tuşuna bas.';box.appendChild(p)
 var start=button(box,section==='fav'?'Kanallara dön':remote?'Listeyi yenile':'Türkiye listesini ekle',function(){if(section==='fav'){mi=0;choose()}else if(remote)refresh();else turkey()})
 if(column)target=start
 }else{
 var off=Math.max(0,Math.min(index-3,list.length-7))
 list.slice(off,off+7).forEach(function(x,i){
 var row=document.createElement('div');row.className=x.s===0?'line dead':'line';rows.appendChild(row)
 var b=button(row,'',function(){index=off+i;column=1;play(x)},'channel')
 var num=document.createElement('span');num.textContent=String(off+i+1);b.appendChild(num);b.appendChild(logo(x));b.appendChild(document.createTextNode(x.n+'  ·  '+(x.s===0?'açılmadı':label(country(x)))))
 var star=button(row,x.f?'★':'☆',function(){index=off+i;column=2;favorite(x)},'star')
 if(column&&off+i===index)target=column===2?star:b
 })
 }
 focus(target)
}
function logo(x){
 var box=document.createElement('i'),short=x.n.replace(/[()\[\]]/g,'').slice(0,3).toUpperCase();box.className='logo'
 if(!x.l){box.textContent=short;return box}
 var img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.onerror=function(){box.textContent=short};img.src=x.l;box.appendChild(img)
 return box
}
function choose(){
 var id=menu[mi][0]
 if(id==='add')return addReady()
 if(id==='scan')return scan()
 if(id==='hide'){hideDead=!hideDead;try{localStorage.setItem('sytv.hide',hideDead?'1':'0')}catch(e){}return render()}
 if(id==='url')return addURL()
 if(id==='demo')return play({u:'test.mp4',n:'SY TV görüntü testi',demo:true})
 if(id==='refresh')return refresh()
 section=id;column=1;index=0;render()
}
function favorite(x){
 if(locked)return
 if(remote)return saveFav(x)
 x.f=!x.f;store();render()
}
function countryCode(line){
 var cc=(line.match(/tvg-country="([a-z]{2})"/i)||line.match(/tvg-id="[^"]*\.([a-z]{2})(?:@[^"]*)?"/i)||[])[1]
 cc=cc?cc.toUpperCase():''
 return cc==='UK'?'GB':cc
}
function addText(text,url,only){
 var old={},fresh=[],logos=0,name='',cc='',art='',base=((url.match(/\/countries\/([a-z]{2})\.m3u/i)||[])[1]||'').toUpperCase();if(base==='UK')base='GB'
 channels.forEach(function(x){old[x.u]=x})
 if(text.indexOf('#EXT-X-')!==-1)throw Error('M3U kanal listesi gerekli.')
 text.split(/\r?\n/).forEach(function(line){
 line=line.trim()
 if(line.indexOf('#EXTINF:')===0){name=line.replace(/^#EXTINF:(?:"[^"]*"|[^",])*,/,'').trim();cc=countryCode(line);art=(line.match(/tvg-logo="(https:\/\/[^"]+)"/i)||[])[1]||''}
 else if(line&&line[0]!=='#'){
 if(old[line]){if(art&&old[line].l!==art){old[line].l=art;logos++}}
 else if(!only&&/^https:\/\//i.test(line)){old[line]={u:line,n:name||'Kanal '+(fresh.length+1),c:cc||base,f:false};if(art)old[line].l=art;fresh.push(old[line])}
 name='';cc='';art=''
 }
 })
 if(only){if(logos){store();render()}return}
 if(!fresh.length){if(logos)store();render();toast(logos?logos+' logo güncellendi':'Bu listedeki kanallar zaten kayıtlı.');return}
 channels=channels.concat(fresh);store();section='all';mi=0;column=1;index=0;render();toast(fresh.length+' kanal eklendi')
}
function download(u){
 if(!/^https:\/\//i.test(u))return toast('HTTPS adresi gerekli.')
 toast('Kanal listesi yükleniyor…')
 var xhr=new XMLHttpRequest();xhr.open('GET',u);xhr.timeout=18000
 xhr.onload=function(){try{if(xhr.status!==200||xhr.responseText.length>5000000)throw Error();addText(xhr.responseText,u)}catch(e){toast('Liste okunamadı. M3U adresini kontrol et.')}}
 xhr.onerror=xhr.ontimeout=function(){toast('Listeye erişilemedi. İnternet bağlantısını veya adresi kontrol et.')};xhr.send()
}
function source(p){return 'https://iptv-org.github.io/iptv/'+p+'.m3u'}
function turkey(){download(source('countries/tr'))}
function closeDialog(){dialog=false;$('overlay').hidden=true;render()}
function addReady(){
 dialog='grid';$('overlay').hidden=false;$('entry').hidden=true;$('modalTitle').textContent='Kanal listesi ekle'
 $('tip').textContent='Bir liste seç. Aynı kanal iki kez eklenmez.';$('actions').textContent='';$('keys').textContent=''
 ready.forEach(function(r){button($('keys'),r[1],function(){closeDialog();download(source(r[0]))})})
 button($('actions'),'Vazgeç',closeDialog);focus($('keys').firstChild)
}
// Televizyonun kendi oynatıcısıyla dene: aynı anda tek deneme, hata olursa bir kez daha
function probe(u,done){queue.push([u,done,0]);if(queue.length===1)attempt()}
function attempt(){
 var job=queue[0],t,timer
 if(!job)return
 function finish(r){
 clearTimeout(timer);cancelProbe=null
 if(t){t.onerror=t.onloadedmetadata=null;t.pause();t.removeAttribute('src');t.load();document.body.removeChild(t)}
 if(r===0&&!job[2]++)return setTimeout(attempt,500)
 queue.shift();job[1](r);setTimeout(attempt,50)
 }
 if(playing||!scanning||scanning.stop)return finish(null)
 t=document.createElement('video');t.muted=true;t.preload='metadata'
 t.style.cssText='width:2px;height:2px;left:0;top:auto;bottom:0;opacity:.01'
 cancelProbe=function(){finish(null)};timer=setTimeout(cancelProbe,9000)
 t.onloadedmetadata=function(){finish(1)};t.onerror=function(){finish(0)}
 document.body.appendChild(t);t.src=u(job);var p=t.play();if(p&&p.catch)p.catch(function(){})
 function u(j){return j[0]}
}
// 1 açılıyor, 0 açılmıyor, null belirsiz
function check(u,done,deep){
 var xhr=new XMLHttpRequest(),over=false,native=!!api||!!v.canPlayType('application/vnd.apple.mpegurl')
 function end(r){if(over)return;over=true;try{xhr.abort()}catch(e){}done(r)}
 function unsure(){if(!native)return end(0);if(api)return end(null);if(over)return;over=true;try{xhr.abort()}catch(e){}probe(u,done)}
 try{xhr.open('GET',u)}catch(e){return done(0)}
 xhr.timeout=10000
 xhr.onreadystatechange=function(){
 if(over||xhr.readyState<2||!xhr.status)return
 if(xhr.status===404||xhr.status===410||xhr.status>=500)return end(0)
 if(xhr.status>=400)return unsure()
 if(!/m3u8/i.test(u)&&!/mpegurl/i.test(xhr.getResponseHeader('Content-Type')||''))return end(1)
 }
 xhr.onload=function(){
 if(over)return
 var text=xhr.responseText,at=text.indexOf('#EXT-X-STREAM-INF')
 if(text.indexOf('#EXTM3U')<0)return end(0)
 if(at>=0){
 if(deep)return end(null)
 var next=text.slice(at).split(/\r?\n/).slice(1).filter(function(l){return l.trim()&&l[0]!=='#'})[0]
 if(!next)return end(0)
 over=true;return check(new URL(next.trim(),xhr.responseURL||u).href,done,true)
 }
 end(/#EXTINF|#EXT-X-PART/.test(text)?1:0)
 }
 xhr.ontimeout=function(){end(0)};xhr.onerror=unsure;xhr.send()
}
function scan(){
 if(scanning){scanning.stop=true;if(cancelProbe)cancelProbe();return}
 var run=scanning={stop:false},todo=channels.slice(),at=0,done=0,good=0,bad=0,active=0,streak=0
 function finish(text){if(scanning!==run)return;scanning=null;store();$('status').textContent=text;render()}
 function next(){
 if(scanning!==run)return
 if(run.stop||at>=todo.length){if(!active)finish((run.stop?'Durduruldu: ':'Kontrol bitti: ')+good+' açılıyor, '+bad+' açılmıyor'+(done-good-bad?', '+(done-good-bad)+' belirsiz':''));return}
 if(playing||document.hidden){setTimeout(next,900);return}
 var x=todo[at++];active++
 check(x.u,function(r){
 active--;if(scanning!==run)return
 streak=r===1?0:streak+1
 if(navigator.onLine===false||(streak>24&&!good))return finish('Kontrol yapılamadı. İnternet bağlantısını kontrol et.')
 if(r===null){if(x.s===0)delete x.s}else x.s=r
 done++;if(r===1)good++;if(r===0)bad++
 if(!run.stop)$('status').textContent='Kontrol '+done+' / '+todo.length+' · '+bad+' açılmıyor'
 if(done%20===0)store()
 next()
 })
 }
 $('status').textContent='Kontrol başlıyor…';render()
 for(var i=0;i<4;i++)next()
}
function fillLogos(){
 var need={},last=0
 try{last=+localStorage.getItem('sytv.logos')||0}catch(e){}
 if(remote||Date.now()-last<6048e5)return
 channels.forEach(function(x){if(!x.l){var c=country(x);if(c!=='?')need[c]=(need[c]||0)+1}})
 Object.keys(need).sort(function(a,b){return need[b]-need[a]}).slice(0,6).forEach(function(c){
 var u=source('countries/'+(c==='GB'?'uk':c.toLowerCase())),xhr=new XMLHttpRequest();xhr.open('GET',u);xhr.timeout=18000
 xhr.onload=function(){if(xhr.status===200)try{addText(xhr.responseText,u,true);localStorage.setItem('sytv.logos',Date.now())}catch(e){}}
 xhr.send()
 })
}
function addURL(){
 dialog=true;$('entry').hidden=false;$('keys').textContent='';$('overlay').hidden=false;$('modalTitle').textContent='M3U bağlantısı'
 $('tip').textContent='İzleme iznin olan bir HTTPS kanal listesi gir.';$('entry').value='';$('entry').placeholder='https://…';$('actions').textContent=''
 button($('actions'),'Ekle',function(){var u=$('entry').value.trim();closeDialog();download(u)})
 button($('actions'),'Vazgeç',closeDialog);focus($('entry'))
}
function banner(text,stay){
 clearTimeout(hide);$('info').textContent=text;$('info').hidden=$('leave').hidden=false
 if(!stay)hide=setTimeout(function(){$('info').hidden=$('leave').hidden=true},3800)
}
function release(){
 if(cancelProbe)cancelProbe()
 serial++;clearTimeout(timeout);clearTimeout(hide)
 if(hls){hls.destroy();hls=null}
 v.onplaying=v.onerror=v.onended=null;v.pause();v.removeAttribute('src');v.load()
 if(api){try{api.stop()}catch(e){}try{api.close()}catch(e){}}
 if($('av'))$('av').hidden=true
}
function stop(){
 release();playing=false;$('player').hidden=true;$('home').hidden=false
 try{if(document.fullscreenElement)document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch(e){}
 render()
}
function play(x){
 release();playing=true;$('home').hidden=true;$('player').hidden=false;v.hidden=false
 var id=serial,source=x.u,failed=false
 banner(x.n+'  ·  Açılıyor…',true)
 function ok(){if(serial===id){mark(1);clearTimeout(timeout);banner(x.n+'  ·  ↑ ↓ Kanal değiştir    Geri  Liste')}}
 function mark(s){if(x.demo||x.s===s||(!s&&navigator.onLine===false))return;x.s=s;store()}
 function error(){if(serial===id){mark(0);clearTimeout(timeout);banner('Yayın açılamadı. ↑ ↓ Başka kanal seç veya Geri tuşuna bas.',true)}}
 timeout=setTimeout(error,22000)
 if(!app)try{var el=$('player');var f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){var result=f.call(el);if(result&&result.catch)result.catch(function(){})}}catch(e){}
 function html(){
 if(id!==serial||failed)return;failed=true
 if($('av'))$('av').hidden=true
 if(api)try{api.close()}catch(e){}
 v.hidden=false;v.onplaying=ok;v.onerror=error;v.onended=stop
 function begin(){if(id!==serial)return;var p=v.play();if(p&&p.catch)p.catch(error)}
 if(!x.demo&&!/\.mp4(\?|$)/i.test(source)&&!v.canPlayType('application/vnd.apple.mpegurl')&&window.Hls&&Hls.isSupported()){
 hls=new Hls({enableWorker:false,lowLatencyMode:false,maxBufferLength:18});hls.on(Hls.Events.ERROR,function(_,e){if(e.fatal)error()})
 hls.on(Hls.Events.MANIFEST_PARSED,begin);hls.loadSource(source);hls.attachMedia(v)
 }else{v.src=source;begin()}
 }
 if(api&&!x.demo){
 try{
 v.hidden=true;$('av').hidden=false
 api.open(source);api.setDisplayRect(0,0,1920,1080)
 api.setListener({onerror:html,onstreamcompleted:function(){if(serial===id&&!failed)stop()}})
 api.prepareAsync(function(){if(serial!==id||failed)return;try{api.play();ok()}catch(e){html()}},html)
 }catch(e){html()}
 }else html()
}
$('leave').onclick=stop
$('player').onclick=function(e){if(e.target!==$('leave'))banner('↑ ↓ Kanal değiştir    Geri  Liste')}
function tune(n){if(list.length){index=(index+n+list.length)%list.length;column=1;play(list[index])}}
function back(){
 if(playing)return stop()
 if(dialog)return closeDialog()
 if(column){column=0;render();return}
 if(app)app.getCurrentApplication().exit()
 else history.back()
}
document.addEventListener('keydown',function(e){
 var k=e.keyCode
 if([37,38,39,40,13,27,8,10009,427,428,403,413,415,19,10252].indexOf(k)<0)return
 if(dialog&&e.target===$('entry')&&(k===8||k===37||k===39))return
 e.preventDefault()
 if(k===27||k===8||k===10009||k===413)return back()
 if(dialog){
 var arr=Array.prototype.slice.call($('overlay').querySelectorAll('input,button')).filter(function(b){return !b.hidden}),i=arr.indexOf(document.activeElement)
 if(k===13){if(arr[i]===$('entry'))focus(arr[i+1]);else if(i>=0)arr[i].click()}
 else if(dialog==='grid'){if([37,38,39,40].indexOf(k)>=0)focus(arr[Math.max(0,Math.min(arr.length-1,i+(k===38?-3:k===40?3:k===37?-1:1)))])}
 else focus(arr[(i+(k===38||k===37?-1:1)+arr.length)%arr.length])
 return
 }
 if(k===427||k===428)return tune(k===427?1:-1)
 if(playing){
 if(k===38||k===39)tune(1)
 else if(k===40||k===37)tune(-1)
 else if(k===13)banner('↑ ↓ Kanal değiştir    Geri  Liste')
 else if(k===10252||k===415||k===19)try{if(api&&v.hidden){if(api.getState()==='PLAYING')api.pause();else api.play()}else if(v.paused)v.play();else v.pause()}catch(e){}
 return
 }
 if(k===13){if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.click();return}
 if(k===403&&list[index])return favorite(list[index])
 if(k===37)column=Math.max(0,column-1)
 if(k===39)column=Math.min(list.length?2:1,column+1)
 if(k===38||k===40){var d=k===38?-1:1;if(!column)mi+=d;else index+=d}
 render()
})
if(window.tizen&&tizen.tvinputdevice)['ChannelUp','ChannelDown','ColorF0Red','MediaPlayPause','MediaStop','MediaPlay','MediaPause'].forEach(function(k){try{tizen.tvinputdevice.registerKey(k)}catch(e){}})
document.addEventListener('visibilitychange',function(){if(document.hidden&&playing)stop();else if(!document.hidden&&remote)refresh()})
function refresh(){
 if(locked)return
 var seq=++generation
 $('status').textContent='Eşitleniyor…'
 fetch('/api/list',{cache:'no-store'}).then(function(r){if(!r.ok)throw Error();return r.json()}).then(function(data){
 if(seq!==generation||!Array.isArray(data.channels))return
 channels=data.channels;rev=data.rev;$('status').textContent='Eşitlendi';render()
 }).catch(function(){$('status').textContent='Eşitleme yapılamadı';toast('Oturumu veya interneti kontrol et.')})
}
function saveFav(x){
 locked=true;generation++
 var changed=channels.map(function(ch){return ch===x?Object.assign({},ch,{f:!ch.f}):ch})
 fetch('/api/list',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({channels:changed,rev:rev})}).then(function(r){
 if(!r.ok)throw Error();return r.json()
 }).then(function(data){locked=false;rev=data.rev;channels=changed;render();toast('Favoriler eşitlendi')}).catch(function(){locked=false;toast('Liste yenilendi. Tekrar dene.');refresh()})
}
if(remote){render();refresh()}else{channels=read();render();fillLogos()}
})()
