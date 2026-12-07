const $=id=>document.getElementById(id);
let db=null, currentBlob=null, currentName='', currentObjectUrl=null, deferredPrompt=null;
let games=[], selectedCover=null;
const DB='ds-studio-v3', STORE='roms';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'name'});};r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error);});}
function txRequest(mode,fn){return new Promise(async(resolve,reject)=>{try{await openDB();const t=db.transaction(STORE,mode),s=t.objectStore(STORE),r=fn(s);t.oncomplete=()=>resolve(r?.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)}catch(e){reject(e)}})}
async function loadGames(){try{games=await txRequest('readonly',s=>s.getAll())||[]}catch(e){games=[]}renderGames()}
function sizeText(n){return n>1048576?(n/1048576).toFixed(1)+' Mo':Math.round(n/1024)+' Ko'}
function renderGames(){
 $('count').textContent=String(games.length).padStart(2,'0');
 const root=$('library');root.innerHTML='';
 if(!games.length){root.className='empty';root.textContent='Votre bibliothèque est vide. Importez un jeu pour commencer.';return}
 root.className='';
 games.sort((a,b)=>(b.added||0)-(a.added||0));
 games.forEach(g=>{
  const row=document.createElement('div');row.className='game-row';
  const cover=document.createElement('div');cover.className='game-cover';
  if(g.cover){const img=document.createElement('img');img.src=g.cover;cover.append(img)}else cover.textContent=(g.name||'DS').slice(0,2).toUpperCase();
  const meta=document.createElement('div');meta.className='game-meta';
  const title=document.createElement('b');title.textContent=g.name;
  const sub=document.createElement('small');sub.textContent='NINTENDO DS · '+sizeText(g.size||0);meta.append(title,sub);
  const play=document.createElement('button');play.textContent='JOUER';play.onclick=()=>launch(g.blob,g.name);
  row.append(cover,meta,play);root.append(row);
 });
}
async function unzipIfNeeded(file){
 if(!file.name.toLowerCase().endsWith('.zip'))return file;
 if(!window.JSZip)throw new Error('Le module ZIP ne s’est pas chargé. Vérifiez Internet.');
 const zip=await JSZip.loadAsync(file);
 const candidate=Object.values(zip.files).find(x=>!x.dir&&x.name.toLowerCase().endsWith('.nds'));
 if(!candidate)throw new Error('Aucun fichier .nds trouvé dans cette archive ZIP.');
 const blob=await candidate.async('blob');
 return new File([blob],candidate.name.split('/').pop(),{type:'application/octet-stream'});
}
async function importGame(file){
 try{
  const rom=await unzipIfNeeded(file);
  if(!rom.name.toLowerCase().endsWith('.nds'))throw new Error('Choisissez un fichier .nds ou un ZIP qui contient un .nds.');
  const old=games.find(g=>g.name===rom.name);
  const item={name:rom.name,blob:rom,size:rom.size,added:Date.now(),cover:old?.cover||null};
  await txRequest('readwrite',s=>s.put(item));
  $('fileInfo').hidden=false;$('fileInfo').textContent='Fichier prêt : '+rom.name+' · '+sizeText(rom.size);
  await loadGames();launch(rom,rom.name);
 }catch(e){alert(e.message||'Import impossible.');}
}
function setButtons(enabled){['pause','restart','save','load'].forEach(id=>$(id).disabled=!enabled)}
function launch(blob,name){
 if(!blob)return;
 currentBlob=blob;currentName=name;
 if(currentObjectUrl)URL.revokeObjectURL(currentObjectUrl);
 currentObjectUrl=URL.createObjectURL(blob);
 $('playing').textContent=name;$('status').textContent='CHARGEMENT';setButtons(true);
 $('game').innerHTML='';
 const old=document.getElementById('ejs-loader');if(old)old.remove();
 window.EJS_player='#game';
 window.EJS_gameUrl=currentObjectUrl;
 window.EJS_core='nds';
 window.EJS_pathtodata='https://cdn.emulatorjs.org/stable/data/';
 window.EJS_gameName=name.replace(/\.nds$/i,'');
 window.EJS_startOnLoaded=true;
 window.EJS_language='fr-FR';
 window.EJS_color='#486b9a';
 window.EJS_backgroundColor='#1d2634';
 window.EJS_Buttons={playPause:true,restart:true,saveState:true,loadState:true,gamepad:true,volume:true,fullscreen:true,quickSave:true,quickLoad:true};
 const script=document.createElement('script');script.id='ejs-loader';script.src='https://cdn.emulatorjs.org/stable/data/loader.js';
 script.onload=()=>$('status').textContent='MOTEUR CHARGÉ';
 script.onerror=()=>{$('status').textContent='ERREUR';alert('Le moteur EmulatorJS ne s’est pas chargé. Vérifiez votre connexion.');};
 document.body.appendChild(script);
}
$('rom').addEventListener('change',e=>{const f=e.target.files[0];if(f)importGame(f);e.target.value=''});
$('pause').onclick=()=>{try{window.EJS_emulator?.togglePause?.()}catch(e){}};
$('restart').onclick=()=>{if(currentBlob)launch(currentBlob,currentName)};
$('save').onclick=()=>{alert('Utilisez le menu EmulatorJS → Save State / Quick Save. Le moteur gère le format de sauvegarde.');};
$('load').onclick=()=>{alert('Utilisez le menu EmulatorJS → Load State / Quick Load pour restaurer une sauvegarde.');};
$('layout').onchange=e=>{$('game').classList.toggle('landscape',e.target.value==='landscape');$('orientationLabel').textContent=e.target.value==='landscape'?'PAYSAGE':'PORTRAIT';};
$('controls').onclick=()=>{alert('Ouvrez le menu EmulatorJS puis Settings → Controls / Input pour remapper les commandes. Les commandes tactiles intégrées au moteur restent actives sur iPhone.');};
document.querySelectorAll('[data-speed]').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('[data-speed]').forEach(b=>b.classList.remove('chosen'));btn.classList.add('chosen');
 alert('La vitesse x2/x4 dépend du réglage Fast Forward du cœur dans le menu EmulatorJS. Ce bouton sélectionne le profil souhaité mais ne peut pas forcer une vitesse si le cœur ne l’expose pas.');
});
$('cover').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 if(!f.type.startsWith('image/'))return alert('Choisissez une image.');
 const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});
 $('coverPreview').hidden=false;$('coverPreview').innerHTML='';const img=document.createElement('img');img.src=data;$('coverPreview').append(img);
 const item=games.find(g=>g.name===currentName)||games[0];
 if(item){item.cover=data;await txRequest('readwrite',s=>s.put(item));await loadGames();}
};
$('airplay').onclick=()=>alert('AirPlay : ouvrez le Centre de contrôle de l’iPhone → Recopie de l’écran → choisissez votre Apple TV ou téléviseur compatible. Chromecast : Safari iOS ne propose pas de diffusion directe d’un canvas vers Chromecast ; utilisez la recopie d’écran via un appareil compatible ou un navigateur Chrome sur ordinateur.');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('install').hidden=false});
$('install').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;}else alert('Dans Safari sur iPhone : Partager → Sur l’écran d’accueil → Ajouter.');};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
loadGames();
