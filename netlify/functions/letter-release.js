'use strict';
const crypto=require('node:crypto');
const MAX=4*1024*1024;
const keys=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).flatMap(n=>[n+'-letter',n+'-response']);
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(statusCode,v)=>({statusCode,headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(v)});
const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
async function token(fetcher,env){
 const a=JSON.parse(env.LETTER_RELEASE_SERVICE_ACCOUNT_JSON), now=Math.floor(Date.now()/1000);
 const jwt=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:a.client_email,scope:'https://www.googleapis.com/auth/drive.readonly',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600});
 const assertion=jwt+'.'+crypto.sign('RSA-SHA256',Buffer.from(jwt),a.private_key).toString('base64url');
 const r=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('Auth failed');const d=await r.json();if(!d.access_token)throw Error('Missing token');return d.access_token;
}
async function inventory(fetcher,folder,access){
 let page='';const files=[];
 for(let i=0;i<20;i++){
  const u=new URL('https://www.googleapis.com/drive/v3/files');
  u.search=new URLSearchParams({q:"'"+folder+"' in parents and trashed = false",fields:'nextPageToken,incompleteSearch,files(id,name,mimeType,size,parents,trashed,version,capabilities(canDownload))',pageSize:'1000',...(page?{pageToken:page}:{})});
  const r=await fetcher(u,{headers:{Authorization:'Bearer '+access},signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('List failed');const d=await r.json();if(d.incompleteSearch||!Array.isArray(d.files))throw Error('Incomplete');
  files.push(...d.files);page=d.nextPageToken;
  if(!page){
   const selected=new Map();
   for(const k of keys){
    const matches=files.filter(f=>f.name===k+'.pdf');const f=matches[0];
    if(matches.length===1&&f.mimeType==='application/pdf'&&f.trashed===false&&f.parents?.includes(folder)&&f.capabilities?.canDownload===true&&/^[A-Za-z0-9_-]+$/.test(f.id)&&typeof f.version==='string'&&/^\d+$/.test(String(f.size))&&+f.size>0&&+f.size<=MAX)selected.set(k,f);
   }
   return selected;
  }
 }throw Error('Too many pages');
}
function createHandler({fetcher=globalThis.fetch,env=process.env,getToken=token}={}){
 return async event=>{
  if(event.httpMethod!=='GET')return json(405,{error:'Method not allowed'});
  const key=event.queryStringParameters?.key;
  if(key!==undefined&&!keys.includes(key))return json(404,{error:'Unavailable'});
  const folder=env.LETTER_RELEASE_FOLDER_ID;
  if(!folder||!/^[A-Za-z0-9_-]+$/.test(folder)||!env.LETTER_RELEASE_SERVICE_ACCOUNT_JSON)return json(503,{error:'Unavailable'});
  try{
   const access=await getToken(fetcher,env);
   const selected=await inventory(fetcher,folder,access);
   if(key===undefined)return json(200,{available:[...selected.keys()]});
   const file=selected.get(key);if(!file)return json(404,{error:'Unavailable'});
   const res=await fetcher('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(file.id)+'?alt=media',{headers:{Authorization:'Bearer '+access},signal:AbortSignal.timeout(10000)});
   if(!res.ok)throw Error('Download failed');
   let length=0;const chunks=[];
   for await(const chunk of res.body){length+=chunk.length;if(length>MAX)throw Error('Too large');chunks.push(Buffer.from(chunk));}
   const data=Buffer.concat(chunks);
   if(data.length!==+file.size||data.subarray(0,5).toString('ascii')!=='%PDF-')throw Error('Invalid PDF');
   const current=(await inventory(fetcher,folder,access)).get(key);
   if(!current||current.id!==file.id||current.version!==file.version||current.size!==file.size)return json(404,{error:'Unavailable'});
   return {statusCode:200,headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+key+'.pdf"'},isBase64Encoded:true,body:data.toString('base64')};
  }catch{return json(503,{error:'Unavailable'});}
 };
}
exports.handler=createHandler();exports.createHandler=createHandler;
