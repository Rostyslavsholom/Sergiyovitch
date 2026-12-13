import fs from 'node:fs/promises';import path from 'node:path';import {execFile} from 'node:child_process';import {promisify} from 'node:util';import {pathToFileURL} from 'node:url';
import {parseFeed,mergeTopics,queueMarkdown} from './topic-queue.mjs';import {articleInventory} from './content-import.mjs';
const run=promisify(execFile),limit=3*1024*1024;
export async function requestFeed(feed,{cacheDir,transport='fetch'}={}){
 if(!/^[a-z0-9-]+$/.test(feed.id)||new URL(feed.url).protocol!=='https:')throw Error('Invalid feed configuration');
 const cacheFile=path.join(cacheDir,feed.id+'.json');let cached;try{cached=JSON.parse(await fs.readFile(cacheFile,'utf8'));if(cached.url!==feed.url)cached=null;}catch{}
 const conditional={};if(cached?.etag)conditional['If-None-Match']=cached.etag;if(cached?.lastModified)conditional['If-Modified-Since']=cached.lastModified;
 let status,xml,etag,lastModified;
 if(transport==='curl'){
  const temp=await fs.mkdtemp(path.join(cacheDir,'request-'));try{
   const args=['--silent','--show-error','--location','--proto','=https','--proto-redir','=https','--max-time','35','--max-filesize',String(limit),'--user-agent','Sergiyovitch-editorial/1.0 (manual metadata collection)','--dump-header',path.join(temp,'headers'),'--output',path.join(temp,'body'),'--write-out','%{http_code}'];for(const [key,value]of Object.entries(conditional))args.push('--header',key+': '+value);args.push(feed.url);
   status=Number((await run('curl',args,{maxBuffer:limit,timeout:40000})).stdout);xml=status===304?'':await fs.readFile(path.join(temp,'body'),'utf8');const headers=(await fs.readFile(path.join(temp,'headers'),'utf8')).trim().split(/\r?\n\r?\n/).at(-1);etag=headers.match(/^etag:\s*(.*)$/im)?.[1]?.trim();lastModified=headers.match(/^last-modified:\s*(.*)$/im)?.[1]?.trim();
  }finally{await fs.rm(temp,{recursive:true,force:true});}
 }else{
  const response=await fetch(feed.url,{headers:{...conditional,'User-Agent':'Sergiyovitch-editorial/1.0'},signal:AbortSignal.timeout(35000)});status=response.status;
  const chunks=[];let size=0;for await(const chunk of response.body??[]){size+=chunk.byteLength;if(size>limit)throw Error('Feed exceeds 3 MiB');chunks.push(chunk);}xml=Buffer.concat(chunks).toString('utf8');etag=response.headers.get('etag');lastModified=response.headers.get('last-modified');
 }
 if(status===304){if(!cached?.xml)throw Error('304 without cached XML');return {items:parseFeed(cached.xml,feed),status:'not-modified'};}
 if(status!==200)throw Error('HTTP '+status);const items=parseFeed(xml,feed);if(!items.length)throw Error('Feed contains no usable entries');
 await fs.writeFile(cacheFile,JSON.stringify({url:feed.url,etag,lastModified,xml}),{mode:0o600});return {items,status:'updated'};
}
export async function collect({feeds,previous,published,request,now}){
 const incoming=[],results=[];for(const feed of feeds){try{const result=await request(feed);incoming.push(...result.items);results.push({id:feed.id,status:result.status,items:result.items.length});}catch(error){results.push({id:feed.id,status:'failed',error:error.message});}}
 if(results.every(x=>x.status==='failed'))throw Error('All feeds failed; queue was not overwritten: '+results.map(x=>x.id+' '+x.error).join('; '));
 return {queue:mergeTopics(previous,incoming,published,{now}),results};
}
async function main(){
 const args=process.argv.slice(2);if(args.some(x=>!['--curl','--report'].includes(x)))throw Error('Usage: npm run topics:collect -- [--curl] or npm run topics:report');
 const queuePath='editorial/topic-queue.json';let previous={items:[]};try{previous=JSON.parse(await fs.readFile(queuePath,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
 if(args.includes('--report')){await fs.writeFile('editorial/topic-queue.md',queueMarkdown(previous));console.log('Report refreshed:',previous.items.length,'topics');return;}
 const {feeds}=JSON.parse(await fs.readFile('editorial/feeds.json','utf8')),cacheDir=path.resolve('work/topic-feed-cache');await fs.mkdir(cacheDir,{recursive:true});
 const published=(await articleInventory(process.cwd())).filter(x=>x.data.status==='published').map(x=>({stableId:x.data.stableId,title:x.data.title,sources:x.data.sourceReferences.map(s=>s.url)}));
 const {queue,results}=await collect({feeds,previous,published,request:feed=>requestFeed(feed,{cacheDir,transport:args.includes('--curl')?'curl':'fetch'})});queue.lastCollection=results;
 await fs.writeFile(queuePath+'.tmp',JSON.stringify(queue,null,2)+'\n');await fs.rename(queuePath+'.tmp',queuePath);await fs.writeFile('editorial/topic-queue.md',queueMarkdown(queue));console.log(JSON.stringify({topics:queue.items.length,duplicates:queue.items.filter(x=>x.duplicateOf).length,feeds:results},null,2));if(results.some(x=>x.status==='failed'))process.exitCode=2;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
