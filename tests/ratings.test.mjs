import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../server/app.mjs';
import {openRatingsStore} from '../server/ratings-store.mjs';
import {backupRatings} from '../scripts/ratings-backup.mjs';

async function fixture(t){
 const app=createApp({articleIds:['story-a','story-b'],dbPath:':memory:',secret:'a'.repeat(48),origin:'http://rating.test'});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 const url=`http://127.0.0.1:${app.server.address().port}/api/ratings`;
 t.after(async()=>{await new Promise(resolve=>app.server.close(resolve));app.store.close();});
 const visitor=async()=>{let r=await fetch(url);return{cookie:r.headers.get('set-cookie').split(';')[0],...(await r.json())};};
 const vote=(v,score=5,articleId='story-a',extra={})=>fetch(url,{method:'POST',headers:{Origin:'http://rating.test',Cookie:v.cookie,'Content-Type':'application/json','X-CSRF-Token':v.csrfToken,...extra},body:JSON.stringify({articleId,score})});
 return{url,visitor,vote};
}
test('ratings are shared, zero votes stay empty, and changing a vote never adds another vote',async t=>{
 const {url,visitor,vote}=await fixture(t);const a=await visitor();
 assert.deepEqual(a.ratings['story-a'],{count:0,average:null,mine:null});
 assert.equal((await vote(a,5)).status,200);
 assert.deepEqual((await (await vote(a,3)).json()).rating,{count:1,average:3,mine:3});
 const b=await visitor();assert.deepEqual(b.ratings['story-a'],{count:1,average:3,mine:null});
 assert.deepEqual((await (await vote(b,5)).json()).rating,{count:2,average:4,mine:5});
 const r=await fetch(url,{headers:{Cookie:a.cookie}});assert.equal(r.headers.get('cache-control'),'no-store');
 assert.deepEqual((await r.json()).ratings['story-a'],{count:2,average:4,mine:3});
});
test('voting checks signed sessions, Origin, CSRF, article allowlist and integer scores',async t=>{
 const {url,visitor,vote}=await fixture(t);const a=await visitor();
 assert.equal((await fetch(url,{method:'POST',body:'{}'})).status,403);
 assert.equal((await vote(a,5,'story-a',{Origin:'https://other.test'})).status,403);
 assert.equal((await vote(a,5,'story-a',{'X-CSRF-Token':'bad'})).status,403);
 assert.equal((await vote(a,5,'story-a',{Cookie:'sz_rating_visitor=tampered'})).status,403);
 for(const score of [0,6,2.5,'5',null])assert.equal((await vote(a,score)).status,400);
 assert.equal((await vote(a,5,'private-draft')).status,400);
 assert.equal((await vote(a,5,'story-a',{'Content-Type':'text/plain'})).status,415);
 assert.equal((await fetch(url,{headers:{Origin:'https://other.test'}})).status,403);
});
test('anonymous repeat submissions are rate limited',async t=>{
 const {visitor,vote}=await fixture(t);const a=await visitor();
 for(let i=0;i<10;i++)assert.equal((await vote(a,1+i%5)).status,200);
 const r=await vote(a);assert.equal(r.status,429);assert.equal(r.headers.get('retry-after'),'60');
});

test('oversized rating bodies are rejected without recording a vote',async t=>{
 const {url,visitor}=await fixture(t);const a=await visitor();
 const r=await fetch(url,{method:'POST',headers:{Origin:'http://rating.test',Cookie:a.cookie,'Content-Type':'application/json','X-CSRF-Token':a.csrfToken},body:JSON.stringify({articleId:'story-a',score:5,padding:'x'.repeat(2000)})});
 assert.equal(r.status,413);assert.equal((await r.json()).error,'Body too large');
 assert.equal((await visitor()).ratings['story-a'].count,0);
});

test('online backup preserves committed WAL votes and refuses to overwrite files',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'sz-backup-'));const source=join(dir,'live.sqlite'),target=join(dir,'backup.sqlite');
 const live=openRatingsStore(source);live.vote('story-a','voter',4);
 try {
  await backupRatings(source,target);
  const restored=openRatingsStore(target);
  try{assert.deepEqual(restored.read(['story-a'],'voter')['story-a'],{count:1,average:4,mine:4});assert.equal(restored.instanceId,live.instanceId);}finally{restored.close();}
  await assert.rejects(backupRatings(source,target),{code:'EEXIST'});
  await assert.rejects(backupRatings(source,source),/separate backup/);
 } finally {live.close();}
});
test('ratings persist after the SQLite store is reopened',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'sz-ratings-'));const file=join(dir,'test.sqlite');
 let store=openRatingsStore(file);const instanceId=store.instanceId;store.vote('story-a','anonymous-hash',4);store.close();
 store=openRatingsStore(file);assert.deepEqual(store.read(['story-a'],'anonymous-hash')['story-a'],{count:1,average:4,mine:4});assert.equal(store.instanceId,instanceId);store.close();
});
test('static server serves only build files, never private files outside the root',async t=>{
 const root=await mkdtemp(join(tmpdir(),'sz-static-'));await writeFile(join(root,'index.html'),'<h1>Site</h1>');
 await mkdir(join(root,'stories'));await writeFile(join(root,'stories/index.html'),'<h1>Stories</h1>');
 await writeFile(join(root,'robots.txt'),'User-agent: *\nAllow: /\n');await writeFile(join(root,'sitemap.xml'),'<urlset/>');
 const app=createApp({articleIds:[],dbPath:':memory:',secret:'b'.repeat(48),staticRoot:root});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{await new Promise(resolve=>app.server.close(resolve));app.store.close();});
 const base=`http://127.0.0.1:${app.server.address().port}`;
 assert.equal(await(await fetch(base+'/')).text(),'<h1>Site</h1>');
 const redirect=await fetch(base+'/stories?utm_source=review',{redirect:'manual'});assert.equal(redirect.status,301);assert.equal(redirect.headers.get('location'),'/stories/?utm_source=review');
 assert.match((await fetch(base+'/sitemap.xml')).headers.get('content-type'),/^application\/xml/);assert.match((await fetch(base+'/robots.txt')).headers.get('content-type'),/^text\/plain/);
 assert.equal((await fetch(base+'/%2e%2e%2fsecret.key')).status,403);
 assert.equal((await fetch(base+'/server/app.mjs')).status,404);
});

test('managed-host entry starts even when imported by a loader rather than executed as argv[1]',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'sz-startup-')),root=join(dir,'site');await mkdir(root);
 await writeFile(join(root,'ratings-articles.json'),JSON.stringify({ids:['story-a']}));
 await writeFile(join(root,'index.html'),'<h1>Managed host</h1>');
 const reservation=createServer();await new Promise(resolve=>reservation.listen(0,'127.0.0.1',resolve));
 const port=reservation.address().port;await new Promise(resolve=>reservation.close(resolve));
 const child=spawn(process.execPath,['-e',"require('./server/start.cjs')"],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),NODE_ENV:'production',APP_ORIGIN:`http://127.0.0.1:${port}`,STATIC_ROOT:root,RATINGS_DATABASE_PATH:join(dir,'private','ratings.sqlite'),RATINGS_SECRET:''},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){const ended=new Promise(resolve=>child.once('exit',resolve));child.kill();await ended;}});
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Managed-host startup timed out')),8000);child.stdout.on('data',data=>{if(data.toString().includes('Site and shared ratings:')){clearTimeout(timeout);resolve();}});child.once('error',error=>{clearTimeout(timeout);reject(error);});child.once('exit',code=>{clearTimeout(timeout);reject(Error(`Startup exited: ${code}`));});});
 const base=`http://127.0.0.1:${port}`;
 assert.equal(await(await fetch(base+'/')).text(),'<h1>Managed host</h1>');
 assert.equal((await(await fetch(base+'/api/ratings')).json()).ratings['story-a'].count,0);
 const health=await(await fetch(base+'/api/health')).json();assert.equal(health.status,'ok');assert.equal(health.articles,1);assert.match(health.storageId,/^[a-f0-9]{32}$/);
 assert.equal((await fetch(base+'/ratings-secret.key')).status,404);
});
