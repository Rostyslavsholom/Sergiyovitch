import { createServer } from 'node:http';
import { randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { readFile, mkdir, writeFile, stat, realpath } from 'node:fs/promises';
import { resolve, dirname, extname, relative, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openRatingsStore } from './ratings-store.mjs';
import { publicSiteUrl } from '../src/lib/site-config.mjs';
import { shopEnabled } from '../src/lib/shop-mode.mjs';
import { gmailCoffeeOrders, gmailOrderMailer } from './coffee-orders.mjs';
import { createCoffeeInterest } from './coffee-interest.mjs';

const cookieName='sz_rating_visitor';
const publicHostname=new URL(publicSiteUrl).hostname;
const publicWwwHostname='www.'+publicHostname;
const mime={'.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.wasm':'application/wasm'};
export async function persistentSecret(databasePath) {
  const file=resolve(dirname(databasePath),'ratings-secret.key');
  await mkdir(dirname(file),{recursive:true});
  try {await writeFile(file,randomBytes(48).toString('hex'),{flag:'wx',mode:0o600});} catch(e){if(e.code!=='EEXIST')throw e;}
  return (await readFile(file,'utf8')).trim();
}
export function createApp({articleIds,dbPath,secret,origin='http://127.0.0.1:4322',staticRoot=null,clock=Date.now,coffeeOrders=null,coffeeInterest=null}) {
  if(!secret||secret.length<32)throw Error('Ratings secret must contain at least 32 characters');
  const allowed=new Set(articleIds);const store=openRatingsStore(dbPath);const root=staticRoot?resolve(staticRoot):null;
  const appOrigin=new URL(origin).origin;const secure=appOrigin.startsWith('https:');
  const sign=value=>createHmac('sha256',secret).update(value).digest('base64url');
  const visitors=new Map();let globalWindow=0,globalCount=0;
  const server=createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
    const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
    try {
      const url=new URL(req.url,'http://localhost');
      const requestHost=req.headers.host?.toLowerCase().replace(/:443$/, '');
      if (appOrigin===publicSiteUrl && requestHost===publicWwwHostname && ['GET','HEAD'].includes(req.method)) {
        const canonical=new URL(publicSiteUrl);
        canonical.pathname=url.pathname;
        canonical.search=url.search;
        res.writeHead(301, { Location:canonical.href });
        return res.end();
      }
      if(url.pathname==='/api/health') {
        if(req.method!=='GET')return json(405,{error:'Method not allowed'});
        return json(200,{status:'ok',articles:allowed.size,storage:'sqlite',storageId:store.instanceId});
      }
      if (url.pathname === '/api/coffee-orders' || url.pathname === '/api/coffee-interest') {
        const isInterest = url.pathname === '/api/coffee-interest';
        const service = isInterest ? coffeeInterest : coffeeOrders;
        if (req.headers.origin && req.headers.origin !== appOrigin) return json(403, { error: 'Origin rejected' });
        if (req.method === 'GET') return json(200, {
          available: Boolean(service && await service.available()),
          ...(isInterest ? { demo: coffeeInterest?.demo === true } : {}),
        });
        if (req.method !== 'POST') {
          res.setHeader('Allow', 'GET, POST');
          return json(405, { error: 'Method not allowed' });
        }
        if (req.headers.origin !== appOrigin) return json(403, { error: 'Origin rejected' });
        if (!service) return json(503, { error: 'Приймання замовлень тимчасово недоступне.' });
        if (req.headers['content-type']?.split(';')[0] !== 'application/json') return json(415, { error: 'JSON required' });
        const chunks = [];
        let bytes = 0;
        for await (const chunk of req.iterator({ destroyOnReturn: false })) {
          bytes += chunk.length;
          if (bytes > 4096) {
            req.resume();
            return json(413, { error: 'Body too large' });
          }
          chunks.push(chunk);
        }
        let payload;
        try { payload = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
        catch { return json(400, { error: 'Не вдалося прочитати заявку.' }); }
        const { status, ...result } = await service.submit(payload);
        return json(status, result);
      }
      if(url.pathname==='/api/ratings') {
        if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return json(405,{error:'Method not allowed'});}
        // Reject cross-site reads and all writes without an exact Origin match.
        if((req.headers.origin&&req.headers.origin!==appOrigin)||(req.method==='POST'&&req.headers.origin!==appOrigin))return json(403,{error:'Origin rejected'});
        const raw=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1)??'';
        const parts=raw.split('.');const expected=parts[0]?sign('cookie:'+parts[0]):'';
        let valid=/^[A-Za-z0-9_-]{43}$/.test(parts[0]??'')&&parts.length===2&&parts[1].length===expected.length;
        if(valid)valid=timingSafeEqual(Buffer.from(parts[1]),Buffer.from(expected));
        if(req.method==='POST'&&!valid)return json(403,{error:'Refresh the rating panel first'});
        const visitor=valid?parts[0]:randomBytes(32).toString('base64url');
        if(!valid)res.setHeader('Set-Cookie',`${cookieName}=${visitor}.${sign('cookie:'+visitor)}; Path=/api/ratings; HttpOnly; SameSite=Lax; Max-Age=31536000${secure?'; Secure':''}`);
        const visitorHash=sign('voter:'+visitor),csrfToken=sign('csrf:'+visitor);
        if(req.method==='GET')return json(200,{ratings:store.read([...allowed],visitorHash),csrfToken});
        if(req.headers['x-csrf-token']!==csrfToken)return json(403,{error:'Token rejected'});
        if(req.headers['content-type']?.split(';')[0]!=='application/json')return json(415,{error:'JSON required'});
        const minute=Math.floor(clock()/60000);if(globalWindow!==minute){globalWindow=minute;globalCount=0;visitors.clear();}
        const count=visitors.get(visitorHash)??0;
        if(count>=10||globalCount>=600){res.setHeader('Retry-After','60');return json(429,{error:'Please wait before voting again'});}
        visitors.set(visitorHash,count+1);globalCount++;
        if(Number(req.headers['content-length']??0)>1024){req.resume();return json(413,{error:'Body too large'});}
        let body='';for await(const chunk of req.iterator({destroyOnReturn:false})){body+=chunk.toString('utf8');if(Buffer.byteLength(body)>1024){req.resume();return json(413,{error:'Body too large'});}}
        let vote;try{vote=JSON.parse(body);}catch{return json(400,{error:'Invalid JSON'});}
        if(!vote||!allowed.has(vote.articleId)||!Number.isInteger(vote.score)||vote.score<1||vote.score>5)return json(400,{error:'Invalid article or score'});
        return json(200,{articleId:vote.articleId,rating:store.vote(vote.articleId,visitorHash,vote.score)});
      }
      if(!root||!['GET','HEAD'].includes(req.method)){res.writeHead(root?405:404);return res.end();}
      let decoded;try{decoded=decodeURIComponent(url.pathname);}catch{res.writeHead(400);return res.end();}
      if(decoded.includes('\0')||decoded.includes('\\')){res.writeHead(400);return res.end();}
      let file=resolve(root,'.'+decoded);let rel=relative(root,file);
      if(rel.startsWith('..')||isAbsolute(rel)){res.writeHead(403);return res.end();}
      try{
        let info=await stat(file);if(info.isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(301,{'Location':url.pathname+'/'+url.search});return res.end();}file=resolve(file,'index.html');info=await stat(file);}
        const actual=await realpath(file);rel=relative(root,actual);if(rel.startsWith('..')||isAbsolute(rel)||!info.isFile()){res.writeHead(403);return res.end();}
        const bytes=await readFile(actual);res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Content-Length':bytes.length,'Cache-Control':extname(file)==='.html'?'no-cache':'public, max-age=3600'});res.end(req.method==='HEAD'?undefined:bytes);
      }catch(e){if(e.code!=='ENOENT')throw e;res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(req.method==='HEAD'?'':await readFile(resolve(root,'404.html'),'utf8').catch(()=>'Not found'));}
    }catch(error){console.error('Request failed:',error.code??error.name);if(!res.headersSent)json(500,{error:'Service temporarily unavailable'});else res.end();}
  });
  return {server,store};
}

export async function startSite(){
  const root=resolve(process.env.STATIC_ROOT??'dist');
  const manifest=JSON.parse(await readFile(resolve(root,'ratings-articles.json'),'utf8'));
  const dbPath=resolve(process.env.RATINGS_DATABASE_PATH??'var/ratings.sqlite');
  const secret=process.env.RATINGS_SECRET||await persistentSecret(dbPath);
  const port=Number(process.env.PORT??4322),origin=process.env.APP_ORIGIN??`http://127.0.0.1:${port}`;
  if(process.env.NODE_ENV==='production'&&!process.env.APP_ORIGIN)throw Error('Set APP_ORIGIN to the public HTTPS origin');
  const coffeeOrders = process.env.NODE_ENV === 'production' && shopEnabled()
    ? gmailCoffeeOrders({ directory: dirname(dbPath), secret })
    : null;
  const production = process.env.NODE_ENV === 'production';
  const privatePreview = !production && process.env.COFFEE_REQUEST_PREVIEW === 'true' && manifest.demo === true;
  const interestMailer = production && shopEnabled() && !manifest.demo && process.env.COFFEE_REQUESTS_ENABLED === 'true'
    ? gmailOrderMailer()
    : null;
  const coffeeInterest = privatePreview || interestMailer
    ? createCoffeeInterest({
      dbPath: resolve(dirname(dbPath), privatePreview ? 'coffee-interest-demo.sqlite' : 'coffee-interest.sqlite'),
      mailer: interestMailer,
    })
    : null;
  const {server,store}=createApp({articleIds:manifest.ids,dbPath,secret,origin,staticRoot:root,coffeeOrders,coffeeInterest});
  server.listen(port,process.env.HOST??'127.0.0.1',()=>console.log(`Site and shared ratings: ${origin}`));
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{coffeeOrders?.close();coffeeInterest?.close();store.close();process.exit(0);}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)startSite().catch(error=>{console.error(error.message);process.exitCode=1;});
