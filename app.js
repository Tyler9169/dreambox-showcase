'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const items = [
  {id:1,type:'lace',title:'深棕系带鞋',sub:'黑色廓形 · 自然皮纹',en:'Dark brown lace-up',deck:'深棕色系带皮鞋，搭配黑色针织衫与长裤。',style:'黑色针织与宽裤',wear:'黑色宽松针织衫与长裤。鞋履为深棕色，圆头，系带，沿边有浅色缝线。',culture:'系带鞋，日常里的经典轮廓。',history:'到 19 世纪后期，开放式鞋襟的 Derby 与封闭式鞋襟的 Oxford 已成为延续至今的经典鞋型。系带结构让皮鞋在穿着中可以调节松紧。',observe:'看这双鞋，可以从圆头、深棕色皮面与浅色沿边线入手。细节带来的旧感，比整身复古造型更轻。',page:18,hot:[27,5]},
  {id:2,type:'boot',title:'黑色短靴',sub:'短外套与白裙 · 利落对比',en:'Black ankle boots',deck:'黑色短靴，搭配黑色短外套与白色短裙。',style:'黑色外套与白裙',wear:'黑色短外套、白色短裙与黑色短靴。裙摆在膝盖以上，靴筒在脚踝附近。',culture:'短靴，从实用走入衣橱。',history:'19 世纪 40 年代，短靴已在男女装中流行，侧系带、弹力侧片与纽扣等结构随之出现。它逐渐成为裤装与裙装之间，都能成立的一种鞋履。',observe:'这套搭配的重点在比例。白裙的轻与黑靴的重，构成照片里最清晰的一组关系。',page:19,hot:[28,5]},
  {id:3,type:'lace',title:'黑色系带鞋',sub:'条纹针织与棕裤 · 日常松弛',en:'Black everyday lace-up',deck:'黑色系带皮鞋，搭配条纹针织衫与棕色长裤。',style:'条纹针织与棕裤',wear:'深色条纹针织衫与棕色长裤，裤脚露出脚踝。黑色系带鞋的鞋头圆润，鞋底带跟。',culture:'系带结构，一直在变化的日常。',history:'Derby 与 Oxford 这两类经典系带鞋，在 19 世纪后期已经形成。鞋襟、鞋头与鞋底的变化，让同样的系带方式拥有不同的正式程度。',observe:'照片里的搭配，把皮鞋放进针织衫和休闲裤的组合。可以先看裤脚长度，再看鞋面露出的面积。',page:20,hot:[20,4]},
  {id:4,type:'boot',title:'酒红跟靴',sub:'黑色长针织 · 一点酒红',en:'Burgundy heeled boots',deck:'酒红色跟靴，搭配黑色长款针织。',style:'黑色针织与酒红跟靴',wear:'黑色长款针织搭配酒红色短靴。靴侧有拉链，鞋跟为棕色，皮面带有光泽。',culture:'靴履，也有柔和的一面。',history:'短靴在 19 世纪已广泛进入男女装。后来，鞋跟与鞋头不断随服装变化，让原本实用的靴履，也成为表达姿态和比例的方式。',observe:'这套穿搭从材质和颜色建立层次。重点是针织与皮面的对照，以及酒红在黑色之间的分量。',page:21},
  {id:5,type:'boot',title:'暖棕短靴',sub:'黑色裙装 · 暖色皮革',en:'Warm brown ankle boots',deck:'暖棕色短靴，搭配黑色裙装。',style:'黑色裙装与暖棕短靴',wear:'黑色裙装与暖棕色短靴。靴面有明显褶皱，皮革呈现深浅变化。',culture:'旧感，是一种穿着语言。',history:'从 19 世纪的日常短靴，到今天的多种鞋跟和皮面处理，靴履一直在改变。DREAMBOX 对时间感的关注，落在皮革本身的纹理和色泽里。',observe:'看这套搭配时，先把目光放在暖棕皮面。颜色的深浅并不完全均匀，光线会让褶皱显得更清楚。',page:22}
];
let currentView='runway', activeIndex=0, filter='all', moving=false, playing=false, timer;
let detailId=1, detailSection='style', imageMode='shoe', manualPage=1;
let saved=[];try{saved=JSON.parse(localStorage.getItem('dreambox-selection')||'[]').filter(n=>items.some(i=>i.id===n));}catch{}
const stageItems=()=>items.filter(i=>i.id<=3 && (filter==='all'||i.type===filter));
const activeItem=()=>stageItems()[activeIndex]||items[0];
function iconPlay(){return playing?'<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>':'<svg viewBox="0 0 24 24"><path d="m9 6 9 6-9 6z"/></svg>';}
function setPlaying(value){playing=value;$('#autoplay').innerHTML=iconPlay();$('#autoplay').setAttribute('aria-pressed',String(playing));$('#autoplay').setAttribute('aria-label',playing?'暂停自动播放':'自动播放穿搭');resetTimer();}
function resetTimer(){clearTimeout(timer);if(playing&&currentView==='runway'&&!document.querySelector('dialog[open]')&&!document.hidden)timer=setTimeout(()=>changeLook(1),5500);}
function coordinates(position,item){const w=$('#stage').clientWidth,h=$('#stage').clientHeight,mobile=innerWidth<=760;let scale,x,y=0;
 if(mobile){scale=[.98,.66,.43][position]||.3;x=w*[.43,.77,.98][position];y=0;}
 else{scale=[1,.69,.47][position]||.3;x=w*[.38,.63,.81][position];y=0;}
 if(!mobile && w<innerHeight)x=w*[.5,.77,.96][position];
 // Seated figure retains its photographed chair and natural seated proportions.
 if(item.id===3)scale*=.76;
 return {x,y,scale};}
function layoutModels(animate=false){const visible=stageItems();$$('.model').forEach(el=>{let item=items.find(i=>i.id===+el.dataset.id);let index=visible.indexOf(item);if(index<0){gsap.set(el,{autoAlpha:0});el.inert=true;return;}let pos=(index-activeIndex+visible.length)%visible.length;let p=coordinates(pos,item);const baseW=el.offsetWidth;el.classList.toggle('current',pos===0);el.style.zIndex=String(5-pos);el.setAttribute('aria-label',pos===0?`查看${item.title}细节`:`切换至${item.title}穿搭`);el.inert=false;el.tabIndex=pos===0?0:-1;
 const target={x:p.x-baseW/2,y:p.y,scale:p.scale,autoAlpha:[1,.82,.55][pos],duration:animate&&!reduced.matches?1:0,ease:'power3.inOut',overwrite:true};gsap.to(el,target);});updateCaption();}
function updateCaption(){let item=activeItem();$('#look-number').textContent=String(item.id).padStart(2,'0');$('#look-title').textContent=item.title;$('#look-subtitle').textContent=item.sub;$('#look-progress').textContent=`${String(activeIndex+1).padStart(2,'0')} / ${String(stageItems().length).padStart(2,'0')}`;$('#previous').disabled=$('#next').disabled=stageItems().length<2;}
function changeLook(dir){if(moving||stageItems().length<2){resetTimer();return;}moving=true;const old=$(`.model[data-id="${activeItem().id}"]`);let next=(activeIndex+dir+stageItems().length)%stageItems().length;
 if(reduced.matches){activeIndex=next;layoutModels();moving=false;resetTimer();return;}
 gsap.to(old,{x:dir>0?-old.offsetWidth:innerWidth+old.offsetWidth,autoAlpha:0,duration:.55,ease:'power2.in',onComplete:()=>{activeIndex=next;const pos=stageItems().length-1;const p=coordinates(pos,items.find(i=>i.id===+old.dataset.id));gsap.set(old,{x:innerWidth+old.offsetWidth,scale:p.scale});layoutModels(true);setTimeout(()=>{moving=false;resetTimer();},1050);}});
 gsap.to('.look-caption',{opacity:0,y:6,duration:.2,onComplete:()=>gsap.to('.look-caption',{opacity:1,y:0,duration:.6,delay:.45})});}
function setupStage(){items.filter(i=>i.id<=3).forEach(item=>{const el=document.createElement('button');el.className='model';el.dataset.id=item.id;el.innerHTML=`<img src="assets/look-${item.id}.webp" alt="${item.sub}" draggable="false"><span class="shoe-hotspot" aria-hidden="true" style="left:${item.hot[0]}%;bottom:${item.hot[1]}%">＋</span>`;$('#stage').append(el);el.addEventListener('click',()=>{if(moving)return;if(item.id===activeItem().id)openDetail(item.id,el.querySelector('.shoe-hotspot'));else{activeIndex=stageItems().indexOf(item);layoutModels(true);resetTimer();}});});Promise.all($$('.model img').map(img=>img.decode().catch(()=>{}))).then(()=>{layoutModels();if(!reduced.matches)gsap.fromTo('.model.current',{opacity:0},{opacity:1,duration:.7,ease:'power3.out'});});}
function movePill(){let active=$('.t-tab[aria-pressed="true"]');let pill=$('.t-tabs-pill');pill.style.transform=`translateX(${active.offsetLeft}px)`;pill.style.width=`${active.offsetWidth}px`;}
function showView(id){currentView=id;$$('.view').forEach(v=>v.hidden=v.id!==id);$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===id));window.scrollTo(0,0);if(id==='runway'){layoutModels();movePill();}else if(!reduced.matches)gsap.fromTo(`#${id} .section-heading`,{y:8,opacity:0},{y:0,opacity:1,duration:.35,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'});resetTimer();history.replaceState(null,'',`#${id}`);}
function openDialog(id){clearTimeout(timer);const dlg=document.getElementById(id);if(!dlg.open)dlg.showModal();if(!reduced.matches && id!=='detail-dialog')gsap.fromTo(dlg,{opacity:0,y:8},{opacity:1,y:0,duration:.28,ease:'power3.out'});}
function closeDialog(id){document.getElementById(id).close();resetTimer();}
function openDetail(id,origin){history.replaceState(null,'',`#shoe-${id}`);detailId=id;detailSection='style';imageMode='shoe';renderDetail();openDialog('detail-dialog');$('#detail-dialog').scrollTop=0;let img=$('#detail-image');if(!reduced.matches){const box=img.getBoundingClientRect();const start=origin?.getBoundingClientRect();if(start){gsap.fromTo(img,{x:start.x+start.width/2-box.x-box.width/2,y:start.y+start.height/2-box.y-box.height/2,scale:.08,opacity:.2},{x:0,y:0,scale:1,opacity:1,duration:.85,ease:'power3.inOut'});}else gsap.fromTo(img,{scale:.94,opacity:0},{scale:1,opacity:1,duration:.6});gsap.fromTo('.detail-content',{opacity:0,y:12},{opacity:1,y:0,duration:.6,delay:.2});}}
function renderDetail(){const item=items.find(i=>i.id===detailId);$('#detail-kicker').textContent=`LOOK ${String(item.id).padStart(2,'0')} / ${item.en}`;$('#detail-title').textContent=item.title;$('#detail-deck').textContent=item.deck;$('#detail-image').src=imageMode==='shoe'?`assets/product-${item.id}.png`:`assets/outfit-${item.id}.webp`;$('.detail-media').dataset.mode=imageMode;$('#detail-image').alt=imageMode==='shoe'?`${item.title}鞋履细节`:`${item.sub}完整穿搭`;$$('[data-image]').forEach(b=>b.classList.toggle('selected',b.dataset.image===imageMode));renderSection();updateSaveButton();}
function renderSection(){const item=items.find(i=>i.id===detailId);$$('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===detailSection)));let html='';
 if(detailSection==='style')html=`<h2>${item.style}</h2><p>${item.wear}</p>`;
 if(detailSection==='story')html=`<h2>${item.culture}</h2><p>${item.history}</p>`;
 if(detailSection==='craft')html='<h2>DREAMBOX 工艺</h2><p>水洗、石洗、手工沿条缝线与布莱克缝线，是 DREAMBOX 运用的制鞋工艺。</p><p>水洗会随皮料、染料用量、间隔和机械作用产生不同的色泽与肌理。</p>';
 if(detailSection==='price')html='<h2>DREAMBOX 系列价格</h2><div class="price-row"><span>甄选进口皮料</span><b>¥4,000—6,000</b></div><div class="price-row"><span>马臀水洗系列</span><b>¥1,500—2,500</b></div><div class="price-row"><span>入门休闲线</span><b>¥1,000—1,500</b></div>';
 $('#detail-section').innerHTML=html;$$('[data-detail-manual]').forEach(b=>b.onclick=()=>openManual(+b.dataset.detailManual));}
function updateSaveButton(){$('#save-look').textContent=saved.includes(detailId)?'已加入选款 · 移除':'加入选款';$('#collection-count').textContent=saved.length;}
function persistSaved(){try{localStorage.setItem('dreambox-selection',JSON.stringify(saved));}catch{}updateSaveButton();renderCollection();}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2000);}
function renderCollection(){const list=$('#collection-list');list.innerHTML=saved.length?saved.map(id=>{let i=items.find(i=>i.id===id);return `<div class="collection-item"><button data-saved-open="${id}" aria-label="查看${i.title}"><img src="assets/product-${id}.png" alt="${i.title}"></button><div><h3>${i.title}</h3><button class="text-link" data-saved-open="${id}">查看鞋履</button></div><button class="remove" data-remove="${id}" aria-label="移除${i.title}">×</button></div>`}).join(''):'<div class="collection-empty">还没有选中的鞋。<br>在鞋履详情里，留下你喜欢的那双。</div>';$$('[data-remove]').forEach(b=>b.onclick=()=>{saved=saved.filter(i=>i!==+b.dataset.remove);persistSaved();});$$('[data-saved-open]').forEach(b=>b.onclick=()=>{closeDialog('collection-dialog');openDetail(+b.dataset.savedOpen);});}
function openManual(page=1){manualPage=page;updateManual();openDialog('manual-dialog');$('[data-close="manual-dialog"]').focus();}
function updateManual(){manualPage=Math.max(1,Math.min(50,Number(manualPage)||1));$('#manual-page').value=manualPage;$('#manual-image').src=`assets/manual/${String(manualPage).padStart(2,'0')}.webp`;$('#manual-image').alt=`DREAMBOX 品牌图册第 ${manualPage} 页`;$('#manual-prev').disabled=manualPage===1;$('#manual-next').disabled=manualPage===50;}
function changePage(n){manualPage+=n;updateManual();}
$('#lookbook-grid').innerHTML=items.map(i=>`<button class="look-card" data-look="${i.id}"><div class="photo"><img src="assets/outfit-${i.id}.webp" alt="${i.sub}" loading="lazy"></div><div class="card-meta"><div><h2>${i.title}</h2><p>${i.sub}</p></div><span>${String(i.id).padStart(2,'0')}</span></div></button>`).join('');
$$('[data-look]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.look,b.querySelector('img')));
$$('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
$('#next').onclick=()=>changeLook(1);$('#previous').onclick=()=>changeLook(-1);$('#autoplay').onclick=()=>setPlaying(!playing);
$$('.t-tab').forEach(b=>b.onclick=()=>{if(moving)return;filter=b.dataset.filter;activeIndex=0;$$('.t-tab').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));movePill();layoutModels(true);resetTimer();});
$('#shoe-open').onclick=()=>openDetail(activeItem().id,$('.model.current .shoe-hotspot'));
$('#detail-close').onclick=$('#detail-close-x').onclick=()=>closeDialog('detail-dialog');
$$('[data-section]').forEach(b=>b.onclick=()=>{detailSection=b.dataset.section;renderSection();if(!reduced.matches)gsap.fromTo('#detail-section',{y:8,opacity:0},{y:0,opacity:1,duration:.25});});
$$('[data-image]').forEach(b=>b.onclick=()=>{imageMode=b.dataset.image;renderDetail();});
$('#zoom-image').onclick=()=>{$('#zoom-photo').src=$('#detail-image').src;$('#zoom-photo').alt=$('#detail-image').alt;openDialog('zoom-dialog');};
$('#next-shoe').onclick=()=>{detailId=detailId%items.length+1;history.replaceState(null,'',`#shoe-${detailId}`);imageMode='shoe';renderDetail();$('#detail-dialog').scrollTop=0;};
$('#save-look').onclick=()=>{let exists=saved.includes(detailId);saved=exists?saved.filter(i=>i!==detailId):[...saved,detailId];persistSaved();};
$('#collection-open').onclick=()=>{renderCollection();openDialog('collection-dialog');};
$$('[data-close]').forEach(b=>b.onclick=()=>closeDialog(b.dataset.close));
$('#manual-open').onclick=$('#manual-open-bottom').onclick=()=>openManual();
$$('[data-manual-page]').forEach(b=>b.onclick=()=>openManual(+b.dataset.manualPage));
$('#manual-next').onclick=()=>changePage(1);$('#manual-prev').onclick=()=>changePage(-1);$('#manual-page').onchange=e=>{manualPage=e.target.value;updateManual();};
$('#film-open').onclick=()=>openDialog('film-dialog');$('#film-dialog').addEventListener('close',()=>$('#film-dialog video').pause());$('#film-dialog').addEventListener('cancel',()=>$('#film-dialog video').pause());
$$('dialog').forEach(d=>d.addEventListener('close',resetTimer));
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;const dialogs=$$('dialog[open]');if(dialogs.length){if(dialogs.at(-1).id==='manual-dialog'){if(e.key==='ArrowRight'){e.preventDefault();changePage(1);}if(e.key==='ArrowLeft'){e.preventDefault();changePage(-1);}}return;}if(currentView==='runway'){if(e.key==='ArrowRight'){e.preventDefault();changeLook(1);}if(e.key==='ArrowLeft'){e.preventDefault();changeLook(-1);}}});
function swipe(el,cb){let start;el.addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});el.addEventListener('touchend',e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)cb(dx<0?1:-1);start=null;},{passive:true});}
swipe($('#stage'),changeLook);swipe($('.manual-canvas'),changePage);
document.addEventListener('visibilitychange',resetTimer);window.addEventListener('resize',()=>{layoutModels();movePill();});
reduced.addEventListener('change',()=>{if(reduced.matches)setPlaying(false);layoutModels();});
setupStage();movePill();persistSaved();setPlaying(!reduced.matches);let requested=location.hash.slice(1);if(['lookbook','brand','proposal'].includes(requested))showView(requested);

document.fonts.ready.then(()=>{layoutModels();movePill();});

$('#detail-dialog').addEventListener('close',()=>history.replaceState(null,'',`#${currentView}`));
const shoeHash=location.hash.match(/^#shoe-([1-5])$/);if(shoeHash)openDetail(Number(shoeHash[1]));
