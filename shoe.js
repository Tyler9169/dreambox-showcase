'use strict';
const shoeZoom=document.getElementById('shoe-zoom');
document.querySelectorAll('.shoe-enlarge').forEach(button=>button.addEventListener('click',()=>{shoeZoom.showModal();const area=shoeZoom.querySelector('.zoom-scroll');area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;}));
document.querySelector('.zoom-close').addEventListener('click',()=>shoeZoom.close());
