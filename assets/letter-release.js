(async()=>{
 const endpoint='/.netlify/functions/letter-release';
 try {
  const r=await fetch(endpoint,{cache:'no-store'});if(!r.ok)return;
  const d=await r.json();if(!Array.isArray(d.available))return;
  const available=new Set(d.available);
  document.querySelectorAll('[data-release-key]').forEach(el=>{
   const k=el.dataset.releaseKey;
   if(!/^(0[1-9]|1[0-2])-(letter|response)$/.test(k)||!available.has(k))return;
   const a=document.createElement('a');a.href=endpoint+'?key='+encodeURIComponent(k);
   a.textContent=k.endsWith('-letter')?'Download original letter (PDF)':'Download response (PDF)';
   a.setAttribute('download',k+'.pdf');el.replaceWith(a);
  });
 }catch{/* Keep pending labels when unavailable. */}
})();
