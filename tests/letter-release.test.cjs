const test=require('node:test');
const assert=require('node:assert/strict');
const {createHandler}=require('../netlify/functions/letter-release.js');
const pdf=Buffer.from('%PDF-1.4\nDummy test file');
const env={LETTER_RELEASE_FOLDER_ID:'release-folder',LETTER_RELEASE_SERVICE_ACCOUNT_JSON:'mock'};
const good={id:'file1',name:'01-letter.pdf',mimeType:'application/pdf',size:String(pdf.length),parents:['release-folder'],trashed:false,version:'1',capabilities:{canDownload:true}};
function mock(lists,bytes=pdf){let i=0;return createHandler({env,getToken:async()=>'test',fetcher:async u=>String(u).includes('alt=media')?new Response(bytes):new Response(JSON.stringify({files:lists[Math.min(i++,lists.length-1)]}))});}
const get=(h,key)=>h({httpMethod:'GET',queryStringParameters:key===undefined?{}:{key}});
test('exact valid unique files only',async()=>{const h=mock([[good,{...good,name:'02-letter.pdf'},{...good,name:'02-letter.pdf',id:'two'},{...good,name:'03-letter.pdf',parents:['private']},{...good,name:'04-letter.pdf',mimeType:'application/vnd.google-apps.shortcut'},{...good,name:'05-letter.pdf',size:'99999999'},{...good,name:'secret.pdf'}]]);assert.deepEqual(JSON.parse((await get(h)).body),{available:['01-letter']});});
test('dummy PDF download',async()=>{const r=await get(mock([[good]]),'01-letter');assert.equal(r.statusCode,200);assert.deepEqual(Buffer.from(r.body,'base64'),pdf);});
test('withdrawal and replacement not served',async()=>{assert.equal((await get(mock([[good],[]]),'01-letter')).statusCode,404);assert.equal((await get(mock([[good],[{...good,version:'2'}]]),'01-letter')).statusCode,404);});
test('unknown and missing unavailable',async()=>{assert.equal((await get(mock([[]]),'01-letter')).statusCode,404);assert.equal((await get(mock([[good]]),'file1')).statusCode,404);});
test('bad PDF rejected',async()=>assert.equal((await get(mock([[good]],Buffer.from('bad')),'01-letter')).statusCode,503));
test('no credentials fails closed',async()=>assert.equal((await get(createHandler({env:{}}))).statusCode,503));
