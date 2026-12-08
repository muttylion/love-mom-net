(function(global){
 'use strict';
 const installed=new WeakSet();
 const approvedAddresses=new Set(['contact@lovemom.net','help@lovemom.net','volunteer@lovemom.net','news@lovemom.net']);
 const styleText=`
 #lovemom-email-dialog{box-sizing:border-box;position:fixed;inset:50% auto auto 50%;transform:translate(-50%,-50%);margin:0;padding:25px;width:calc(100% - 32px);max-width:470px;max-height:calc(100vh - 32px);overflow:auto;border:1px solid #e8c4d6;border-radius:18px;background:#fff9fb;color:#471533;box-shadow:0 20px 65px #47153330;font:16px/1.5 'DM Sans',Arial,sans-serif;z-index:10000}
 #lovemom-email-dialog:not([open]){display:none}
 #lovemom-email-dialog::backdrop{background:#35172b66}
 #lovemom-email-dialog .lm-email-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 10px}
 #lovemom-email-dialog h2{margin:0;color:#632246;font-family:Georgia,serif;font-size:28px;font-weight:500;line-height:1.2;letter-spacing:0}
 #lovemom-email-dialog p{margin:0 0 16px;font:16px/1.5 'DM Sans',Arial,sans-serif;color:#493246}
 #lovemom-email-dialog label{display:block;margin-bottom:6px;font-size:14px;font-weight:600}
 #lovemom-email-dialog input{box-sizing:border-box;width:100%;margin:0;padding:11px 12px;border:1px solid #d9b5c7;border-radius:7px;background:#fff;color:#471533;font:16px/1.5 'DM Sans',Arial,sans-serif;user-select:text}
 #lovemom-email-dialog .lm-email-options{display:grid;gap:9px;margin-top:18px}
 #lovemom-email-dialog .lm-email-options a{display:block;box-sizing:border-box;padding:11px 14px;border:1px solid #d9afc4;border-radius:9px;background:#fff;color:#79244f;font:600 16px/1.4 'DM Sans',Arial,sans-serif;text-align:center;text-decoration:none}
 #lovemom-email-dialog .lm-email-options a:first-child{background:#74264f;color:#fff;border-color:#74264f}
 #lovemom-email-dialog .lm-email-options a:hover{background:#f8e3ed;color:#632246}
 #lovemom-email-dialog button{font:600 14px/1.4 'DM Sans',Arial,sans-serif;color:#79244f;cursor:pointer}
 #lovemom-email-dialog .lm-email-close{padding:6px 10px;border:1px solid #d9afc4;border-radius:20px;background:#fff}
 #lovemom-email-dialog .lm-email-copy{display:block;margin:12px auto 0;padding:9px 14px;border:0;border-radius:7px;background:transparent;text-decoration:underline;text-underline-offset:3px}
 #lovemom-email-dialog .lm-email-status{min-height:22px;margin:7px 0 0;font-size:13px;text-align:center}
 #lovemom-email-dialog a:focus-visible,#lovemom-email-dialog button:focus-visible,#lovemom-email-dialog input:focus-visible{outline:3px solid #ba4a87;outline-offset:3px}
 @media(max-width:420px){#lovemom-email-dialog{padding:20px}#lovemom-email-dialog h2{font-size:25px}}
 `;
 function init(root){
  root=root||document;
  if(installed.has(root))return;
  installed.add(root);
  const doc=root.nodeType===9?root:root.ownerDocument;
  let dialog=null,returnFocus=null;
  function closeDialog(){
   if(!dialog)return;
   if(typeof dialog.close==='function')dialog.close();
   else{dialog.removeAttribute('open');if(returnFocus&&returnFocus.isConnected)returnFocus.focus();}
  }
  function ensureDialog(){
   if(dialog&&dialog.isConnected)return dialog;
   if(!root.querySelector('#lovemom-email-style')){
    const style=doc.createElement('style');style.id='lovemom-email-style';style.textContent=styleText;
    (root.nodeType===9?doc.head:root).appendChild(style);
   }
   dialog=doc.createElement('dialog');dialog.id='lovemom-email-dialog';
   dialog.setAttribute('aria-labelledby','lovemom-email-heading');
   dialog.setAttribute('aria-describedby','lovemom-email-description');
   dialog.innerHTML=`
    <div class="lm-email-heading"><h2 id="lovemom-email-heading">Email LoveMom</h2><button type="button" class="lm-email-close" aria-label="Close email options">Close</button></div>
    <p id="lovemom-email-description">Choose how you’d like to get in touch.</p>
    <label for="lovemom-email-address">Email address</label><input id="lovemom-email-address" type="text" readonly autocomplete="off" spellcheck="false">
    <div class="lm-email-options">
     <a data-email-app data-lovemom-email-direct="true" href="mailto:contact@lovemom.net">Open my email app</a>
     <a data-email-outlook target="_blank" rel="noopener noreferrer">Open Microsoft 365 / Outlook work email</a>
     <a data-email-gmail target="_blank" rel="noopener noreferrer">Open Gmail</a>
    </div>
    <button type="button" class="lm-email-copy">Copy email address</button>
    <p class="lm-email-status" role="status" aria-live="polite"></p>`;
   (root.nodeType===9?doc.body:root).appendChild(dialog);
   dialog.querySelector('.lm-email-close').addEventListener('click',closeDialog);
   dialog.addEventListener('close',()=>{if(returnFocus&&returnFocus.isConnected)returnFocus.focus();});
   dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)closeDialog();
   });
   dialog.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();closeDialog();return;}
    if(event.key!=='Tab')return;
    const items=Array.from(dialog.querySelectorAll('button,a[href],input')).filter(item=>!item.disabled);
    const first=items[0],last=items[items.length-1],active=root.activeElement;
    if(event.shiftKey&&active===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&active===last){event.preventDefault();first.focus();}
   });
   dialog.querySelector('.lm-email-copy').addEventListener('click',async()=>{
    const field=dialog.querySelector('#lovemom-email-address');
    const status=dialog.querySelector('.lm-email-status');
    const address=field.value;status.textContent='';
    if(global.navigator&&global.navigator.clipboard&&typeof global.navigator.clipboard.writeText==='function'){
     try{await global.navigator.clipboard.writeText(address);if(field.value===address)status.textContent='Email address copied.';return;}catch(error){}
    }
    field.focus();field.select();field.setSelectionRange(0,address.length);
    status.textContent='Address selected. Press ⌘C on Mac or Ctrl+C on Windows to copy.';
   });
   return dialog;
  }
  function openOptions(link){
   const mailto=link.getAttribute('href');
   let address;
   try{address=decodeURIComponent(mailto.slice(7).split('?')[0]).toLowerCase();}catch(error){return false;}
   if(!approvedAddresses.has(address))return false;
   returnFocus=link;
   const panel=ensureDialog();
   panel.querySelector('#lovemom-email-address').value=address;
   panel.querySelector('[data-email-app]').setAttribute('href',mailto);
   // Documented Microsoft365/Exchange Online and Gmail compose routes.
   panel.querySelector('[data-email-outlook]').setAttribute('href','https://outlook.office.com/mail/deeplink/compose?to='+encodeURIComponent(address));
   panel.querySelector('[data-email-gmail]').setAttribute('href','https://mail.google.com/mail/?extsrc=mailto&url='+encodeURIComponent(mailto));
   panel.querySelector('.lm-email-status').textContent='';
   if(!panel.open){if(typeof panel.showModal==='function')panel.showModal();else panel.setAttribute('open','');}
   panel.querySelector('[data-email-app]').focus();
   return true;
  }
  root.addEventListener('click',event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||(event.button!==undefined&&event.button!==0))return;
   const link=event.target&&typeof event.target.closest==='function'?event.target.closest('a'):null;
   if(!link||link.hasAttribute('data-lovemom-email-direct'))return;
   const href=link.getAttribute('href')||'';
   if(/^mailto:/i.test(href)&&openOptions(link))event.preventDefault();
  });
 }
 global.LoveMomEmailLinks={init:init};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>init(document),{once:true});
 else init(document);
})(window);
