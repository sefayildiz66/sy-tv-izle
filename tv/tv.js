(function(){
'use strict'
var $=function(id){return document.getElementById(id)},v=$('video'),app=window.tizen&&window.tizen.application,api=window.webapis&&window.webapis.avplay
var channels=[],list=[],menu=[],section='all',column=0,index=0,mi=0,playing=false,serial=0,hls=null,hide,timeout,toastTimer,dialog=false,generation=0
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
 var nav=$('nav'),rows=$('rows'),counts={},favorites=0
 nav.textContent='';rows.textContent=''
 channels.forEach(function(x){var c=country(x);counts[c]=(counts[c]||0)+1;if(x.f)favorites++})
 menu=[['all','Tüm kanallar'],['fav','★  Favoriler ('+favorites+')']]
 if(remote)menu.push(['refresh','Listeyi yenile'])
 else menu.push(['tr','Türkiye listesini ekle'],['url','M3U bağlantısı ekle'])
 menu.push(['demo','Görüntü testi'])
 Object.keys(counts).sort(function(a,b){return a===b?0:a==='TR'||b==='?'?-1:b==='TR'||a==='?'?1:label(a).localeCompare(label(b),'tr')}).forEach(function(c){menu.push([c,label(c)+' ('+counts[c]+')'])})
 if(!menu.some(function(m){return m[0]===section}))section='all'
 mi=Math.max(0,Math.min(mi,menu.length-1))
 var first=Math.max(0,Math.min(mi-3,menu.length-8)),target
 menu.slice(first,first+8).forEach(function(m,i){
 var b=button(nav,m[1],function(){mi=first+i;choose()},section===m[0]?'current':'');if(!column&&mi===first+i)target=b
 })
 list=channels.filter(function(x){return section==='all'||(section==='fav'&&x.f)||country(x)===section})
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
 var row=document.createElement('div');row.className='line';rows.appendChild(row)
 var b=button(row,'',function(){index=off+i;column=1;play(x)},'channel')
 var num=document.createElement('span');num.textContent=String(off+i+1);b.appendChild(num);b.appendChild(document.createTextNode(x.n+'  ·  '+label(country(x))))
 var star=button(row,x.f?'★':'☆',function(){index=off+i;column=2;favorite(x)},'star')
 if(column&&off+i===index)target=column===2?star:b
 })
 }
 focus(target)
}
function choose(){
 var id=menu[mi][0]
 if(id==='tr')return turkey()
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
 return cc?cc.toUpperCase():''
}
function addText(text,url){
 var old={},fresh=[],name='',cc='',base=(url.match(/\/countries\/([a-z]{2})\.m3u/i)||[])[1]||''
 channels.forEach(function(x){old[x.u]=true})
 if(text.indexOf('#EXT-X-')!==-1)throw Error('M3U kanal listesi gerekli.')
 text.split(/\r?\n/).forEach(function(line){
 line=line.trim()
 if(line.indexOf('#EXTINF:')===0){name=line.slice(line.indexOf(',')+1).trim();cc=countryCode(line)}
 else if(line&&line[0]!=='#'){
 if(/^https:\/\//i.test(line)&&!old[line]){old[line]=true;fresh.push({u:line,n:name||'Kanal '+(fresh.length+1),c:cc||base.toUpperCase(),f:false})}
 name='';cc=''
 }
 })
 if(!fresh.length){toast('Yeni HTTPS kanalı bulunamadı.');return}
 channels=channels.concat(fresh);store();section='all';mi=0;column=1;index=0;render();toast(fresh.length+' kanal eklendi')
}
function download(u){
 if(!/^https:\/\//i.test(u))return toast('HTTPS adresi gerekli.')
 toast('Kanal listesi yükleniyor…')
 var xhr=new XMLHttpRequest();xhr.open('GET',u);xhr.timeout=18000
 xhr.onload=function(){try{if(xhr.status!==200||xhr.responseText.length>5000000)throw Error();addText(xhr.responseText,u)}catch(e){toast('Liste okunamadı. M3U adresini kontrol et.')}}
 xhr.onerror=xhr.ontimeout=function(){toast('Listeye erişilemedi. İnternet bağlantısını veya adresi kontrol et.')};xhr.send()
}
function turkey(){download('https://iptv-org.github.io/iptv/countries/tr.m3u')}
function closeDialog(){dialog=false;$('overlay').hidden=true;render()}
function addURL(){
 dialog=true;$('overlay').hidden=false;$('modalTitle').textContent='M3U bağlantısı'
 $('tip').textContent='İzleme iznin olan bir HTTPS kanal listesi gir.';$('entry').value='';$('entry').placeholder='https://…';$('actions').textContent=''
 button($('actions'),'Ekle',function(){var u=$('entry').value.trim();closeDialog();download(u)})
 button($('actions'),'Vazgeç',closeDialog);focus($('entry'))
}
function banner(text,stay){
 clearTimeout(hide);$('info').textContent=text;$('info').hidden=$('leave').hidden=false
 if(!stay)hide=setTimeout(function(){$('info').hidden=$('leave').hidden=true},3800)
}
function release(){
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
 function ok(){if(serial===id){clearTimeout(timeout);banner(x.n+'  ·  ↑ ↓ Kanal değiştir    Geri  Liste')}}
 function error(){if(serial===id){clearTimeout(timeout);banner('Yayın açılamadı. ↑ ↓ Başka kanal seç veya Geri tuşuna bas.',true)}}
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
 var arr=Array.prototype.slice.call($('overlay').querySelectorAll('input,button')),i=arr.indexOf(document.activeElement)
 if(k===13){if(i===0)focus(arr[1]);else if(i>0)arr[i].click()}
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
if(remote){render();refresh()}else{channels=read();render()}
})()
