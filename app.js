const romInput=document.getElementById('romInput');
const emptyImport=document.getElementById('emptyImport');
const gameTitle=document.getElementById('gameTitle');
const statusPill=document.getElementById('statusPill');
const library=document.getElementById('library');
const libraryCount=document.getElementById('libraryCount');
const pauseBtn=document.getElementById('pauseBtn');
const resetBtn=document.getElementById('resetBtn');
const installBtn=document.getElementById('installBtn');
const selectedFile=document.getElementById('selectedFile');
const selectedName=document.getElementById('selectedName');
const selectedSize=document.getElementById('selectedSize');
const dropZone=document.getElementById('dropZone');
let deferredPrompt=null, currentName='', currentBlob=null, db=null;
let games=[];
const DB_NAME='DSStudioLibrary', STORE='roms';
function openDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB_NAME,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'name'});};
    req.onsuccess=()=>{db=req.result;resolve(db)};
    req.onerror=()=>reject(req.error);
  });
}
async function loadLibrary(){
  try{
    await openDB();
    const tx=db.transaction(STORE,'readonly'), req=tx.objectStore(STORE).getAll();
    req.onsuccess=()=>{games=req.result||[];renderLibrary()};
    req.onerror=()=>renderLibrary();
  }catch(e){games=[];renderLibrary()}
}
async function storeRom(file){
  await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    tx.objectStore(STORE).put({name:file.name,blob:file,size:file.size,added:Date.now()});
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
}
function formatSize(bytes){
  if(bytes<1024*1024)return (bytes/1024).toFixed(0)+' Ko';
  return (bytes/1024/1024).toFixed(1)+' Mo';
}
function renderLibrary(){
  libraryCount.textContent=String(games.length).padStart(2,'0');
  if(!games.length){
    library.className='library-empty';
    library.innerHTML='<span class="library-icon">▤</span><div><b>Votre bibliothèque est vide</b><p>Les jeux importés restent sur cet iPhone.</p></div>';
    return;
  }
  library.className='';library.innerHTML='';
  games.sort((a,b)=>(b.added||0)-(a.added||0));
  games.forEach(g=>{
    const row=document.createElement('div');row.className='game-item';
    const info=document.createElement('div');const b=document.createElement('b');b.textContent=g.name;
    const small=document.createElement('small');small.textContent='NINTENDO DS · '+formatSize(g.size||0);
    info.append(b,small);
    const btn=document.createElement('button');btn.textContent='LANCER';
    btn.addEventListener('click',()=>launchRom(g.blob,g.name));
    row.append(info,btn);library.append(row);
  });
}
async function importFile(file){
  if(!file)return;
  if(!file.name.toLowerCase().endsWith('.nds')){alert('Sélectionnez un fichier au format .nds.');return;}
  try{await storeRom(file);const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).getAll();req.onsuccess=()=>{games=req.result||[];renderLibrary()};}
  catch(e){alert('Impossible d’enregistrer ce fichier dans le stockage de Safari. Vérifiez l’espace disponible.');}
  launchRom(file,file.name);
}
function launchRom(file,name){
  currentBlob=file;currentName=name;
  gameTitle.textContent=name;statusPill.textContent='CHARGEMENT';
  selectedFile.hidden=false;selectedName.textContent=name;selectedSize.textContent=formatSize(file.size)+' · fichier sur cet iPhone';
  pauseBtn.disabled=false;resetBtn.disabled=false;
  document.getElementById('game').innerHTML='';
  window.EJS_player='#game';
  window.EJS_gameUrl=URL.createObjectURL(file);
  window.EJS_core='nds';
  window.EJS_pathtodata='https://www.emulatorjs.com/data/';
  window.EJS_startOnLoaded=true;
  window.EJS_gameName=name.replace(/\.nds$/i,'');
  window.EJS_color='#b9ff6a';
  window.EJS_backgroundColor='#05070c';
  const previous=document.getElementById('emulator-loader');if(previous)previous.remove();
  const script=document.createElement('script');script.id='emulator-loader';
  script.src='https://www.emulatorjs.com/loader.js';
  script.onload=()=>{statusPill.textContent='MOTEUR CHARGÉ'};
  script.onerror=()=>{statusPill.textContent='ERREUR';alert('Le moteur DS n’a pas pu être téléchargé. Vérifiez votre connexion Internet.');};
  document.body.appendChild(script);
}
romInput.addEventListener('change',e=>{importFile(e.target.files[0]);e.target.value='';});
emptyImport.addEventListener('click',()=>romInput.click());
dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.style.borderColor='var(--accent)'});
dropZone.addEventListener('dragleave',()=>{dropZone.style.borderColor=''});
dropZone.addEventListener('drop',e=>{e.preventDefault();dropZone.style.borderColor='';importFile(e.dataTransfer.files[0]);});
pauseBtn.addEventListener('click',()=>{if(window.EJS_emulator){try{window.EJS_emulator.togglePause()}catch(e){}}});
resetBtn.addEventListener('click',()=>{if(currentBlob)launchRom(currentBlob,currentName)});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;installBtn.hidden=false});
installBtn.addEventListener('click',async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn.hidden=true}else{alert('Sur iPhone : ouvrez le menu Partager de Safari, puis choisissez « Sur l’écran d’accueil ».')}});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
loadLibrary();
