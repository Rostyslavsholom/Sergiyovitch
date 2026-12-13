// Discovery metadata only. Feed content never becomes a published manuscript.
import {XMLParser} from 'fast-xml-parser';
import {SyntaxValidator} from 'fast-xml-validator';
import crypto from 'node:crypto';
const array=x=>x===undefined?[]:Array.isArray(x)?x:[x];
const text=x=>String(typeof x==='object'?(x?.['#text']??''):x??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const authorName=s=>text(s).replace(/^[^\s]+@[^\s]+\s*\((.+)\)$/,'$1');
const normalizedTitle=s=>text(s).normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function doiFrom(value){
 const s=String(value??'');const match=s.match(/10\.\d{4,9}\/[a-z0-9._;()/:+-]+/i);return match?.[0].replace(/[.,;]+$/,'').toLowerCase()??null;
}
export function canonicalUrl(value){
 const u=new URL(value);if(u.protocol!=='https:')throw Error('Only HTTPS sources are accepted');
 const doi=doiFrom(/^(?:dx\.)?doi\.org$/.test(u.hostname)?decodeURIComponent(u.pathname):u.searchParams.get('id'));if(doi)return 'https://doi.org/'+doi;
 u.hash='';for(const key of [...u.searchParams.keys()])if(/^(utm_|fbclid$|gclid$)/i.test(key))u.searchParams.delete(key);
 u.searchParams.sort();u.pathname=u.pathname.replace(/\/+$/,'')||'/';return u.href;
}
export function topicId(url){return 'topic-'+crypto.createHash('sha256').update(canonicalUrl(url)).digest('hex').slice(0,20);}
export function parseFeed(xml,feed){
 if(Buffer.byteLength(xml)>3*1024*1024)throw Error('Feed exceeds 3 MiB');
 if(/<!\s*(DOCTYPE|ENTITY)/i.test(xml))throw Error('DTD and entity declarations are forbidden');
 const valid=SyntaxValidator.validate(xml);if(valid!==true)throw Error('Invalid feed XML: '+valid.err.msg);
 const parsed=new XMLParser({ignoreAttributes:false,attributeNamePrefix:'@_',removeNSPrefix:true,parseTagValue:false,trimValues:true}).parse(xml);
 const atom=parsed.feed;const entries=atom?array(atom.entry):array(parsed.rss?.channel?.item);if(!atom&&!parsed.rss?.channel)throw Error('Expected RSS 2 or Atom feed');
 return entries.slice(0,50).flatMap(entry=>{
  const links=array(entry.link);const link=atom?links.find(l=>typeof l==='object'&&(!l['@_rel']||l['@_rel']==='alternate'))?.['@_href']:text(links[0]);
  if(!link)return [];
  try{const url=canonicalUrl(link),title=text(entry.title);if(!title)return [];
   const authors=array(entry.creator??entry.author).map(a=>authorName(a?.name??a)).filter(Boolean);
   const date=text(entry.published??entry.pubDate??entry.updated),timestamp=Date.parse(date);
   return [{id:topicId(url),url,originalUrl:link,doi:doiFrom(url),title,authors,publishedAt:Number.isFinite(timestamp)?new Date(timestamp).toISOString():null,discoveredVia:feed.id,sourceName:feed.name,rightsPolicy:feed.rightsPolicy}];
  }catch{return [];}
 });
}
export function mergeTopics(previous,incoming,published,{now=new Date().toISOString()}={}){
 const items=structuredClone(previous?.items??[]),byId=new Map(items.map(x=>[x.id,x]));
 const publishedUrls=new Map(),publishedTitles=new Map();
 for(const a of published){publishedTitles.set(normalizedTitle(a.title),a.stableId);for(const source of a.sources??[]){try{publishedUrls.set(canonicalUrl(source),a.stableId);}catch{}}}
 for(const source of incoming){let item=byId.get(source.id);
  if(item){Object.assign(item,{title:source.title,authors:source.authors,sourcePublishedAt:source.publishedAt,lastSeenAt:now});item.discoveredVia=[...new Set([...(Array.isArray(item.discoveredVia)?item.discoveredVia:[item.discoveredVia]),source.discoveredVia])];}
  else{item={...source,doi:source.doi??doiFrom(source.url),discoveredVia:[source.discoveredVia],sourcePublishedAt:source.publishedAt,firstSeenAt:now,lastSeenAt:now,status:'candidate',editorNotes:'',checks:{rights:'per-item-review-required',facts:'pending',theme:'manual-review-required'},duplicateOf:null};delete item.publishedAt;items.push(item);byId.set(item.id,item);}
 }
 const titles=new Map();for(const item of items){
  item.authors=(item.authors??[]).map(authorName).filter(Boolean);
  const exact=publishedUrls.get(canonicalUrl(item.url))??publishedTitles.get(normalizedTitle(item.title));
  item.duplicateOf=exact?{type:'published',id:exact,reason:publishedUrls.has(canonicalUrl(item.url))?'same-source-or-doi':'same-title'}:null;
  const title=normalizedTitle(item.title);if(!item.duplicateOf&&titles.has(title)&&titles.get(title)!==item.id)item.duplicateOf={type:'queue',id:titles.get(title),reason:'same-title'};if(!titles.has(title))titles.set(title,item.id);
 }
 return {version:1,updatedAt:now,publicationMode:'manual-owner-review',items};
}
export function queueMarkdown(queue){
 const esc=s=>String(s??'').replace(/[|\r\n]/g,' ').replace(/\[/g,'\\[').replace(/\]/g,'\\]');
 const sorted=[...queue.items].sort((a,b)=>({drafted:0,selected:1,candidate:2,published:3}[a.status]??4)-({drafted:0,selected:1,candidate:2,published:3}[b.status]??4));
 return '# Редакційна черга\n\nОновлено: '+queue.updatedAt+'. Збір метаданих, без автоматичної публікації. «Повтор» означає збіг URL/DOI або заголовка; змістові повтори між різними мовами перевіряє редактор. Ліцензію тексту та кожного зображення перевіряємо перед підготовкою.\n\n| Статус | Тема / джерело | Повтор | Редакційна нотатка |\n| --- | --- | --- | --- |\n'+sorted.map(x=>`| ${esc(x.status)} | [${esc(x.proposedTitle??x.title)}](${x.url}) · ${esc(x.sourceName)} | ${esc(x.duplicateOf?.id??'—')} | ${esc(x.editorNotes)} |`).join('\n')+'\n';
}
