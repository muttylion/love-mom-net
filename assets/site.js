(function(){
 const nav=document.getElementById('nav-list');const toggle=document.querySelector('.menu-toggle');
 if(nav&&toggle){toggle.addEventListener('click',()=>{const v=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(v));toggle.textContent=v?'✕ Close':'☰ Menu';});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')))}
 const images=window.LoveMomPhotos||{};
 function setPhoto(el,src){if(!el||!src)return;const image=el.querySelector('.photo-image');if(!image)return;
  if(image.tagName.toLowerCase()==='image'){image.setAttribute('href',src)}else{image.src=src}
  el.classList.add('has-photo');}
 document.querySelectorAll('[data-photo-key]').forEach(el=>{setPhoto(el,images[el.dataset.photoKey]);});
 // Private, temporary local preview mode. No uploading or server-side storage is involved.
 if(new URLSearchParams(location.search).get('edit')==='photos'){
  document.body.classList.add('editing-photos');let current=null;const picker=document.getElementById('photo-picker');
  document.querySelectorAll('.photo-edit-trigger').forEach(btn=>btn.addEventListener('click',()=>{current=btn.closest('[data-photo-key]');picker.click();}));
  picker.addEventListener('change',()=>{if(picker.files&&picker.files[0]&&current){const url=URL.createObjectURL(picker.files[0]);setPhoto(current,url);}picker.value='';});
 }
})();
