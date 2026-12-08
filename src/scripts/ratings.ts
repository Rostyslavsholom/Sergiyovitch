type Rating={count:number;average:number|null;mine:number|null};
type Summary={ratings:Record<string,Rating>;csrfToken:string};
const badges=[...document.querySelectorAll<HTMLElement>('[data-rating-badge]')];
const poll=document.querySelector<HTMLElement>('[data-rating-poll]');
let summaries:Record<string,Rating>={},token='',pending=false;
const format=(value:number)=>value.toLocaleString('uk-UA',{minimumFractionDigits:1,maximumFractionDigits:1});
function paint(){
  for(const badge of badges){const rating=summaries[badge.dataset.ratingBadge!];
    badge.hidden=!rating?.count||rating.average===null;
    if(badge.hidden)continue;
    badge.querySelector<HTMLElement>('[data-rating-value]')!.textContent=format(rating.average!);
    const label=`Оцінка ${format(rating.average!)} з 5, голосів: ${rating.count}`;
    badge.setAttribute('aria-label',label);badge.title=label;}
  if(!poll)return;const rating=summaries[poll.dataset.ratingPoll!];
  poll.querySelectorAll<HTMLButtonElement>('[data-rating-score]').forEach(button=>{const score=Number(button.dataset.ratingScore);button.disabled=pending||!rating||!token;button.setAttribute('aria-pressed',String(score===rating?.mine));button.classList.toggle('is-selected',score<=(rating?.mine??0));});
  const summary=poll.querySelector<HTMLElement>('[data-rating-summary]')!;
  summary.hidden=!rating?.count;
  summary.textContent=rating?.count?`${format(rating.average!)} / 5 · Голосів: ${rating.count}`:'';
}
function announceRating(message:string,error=false){
  const node=poll?.querySelector<HTMLElement>('[data-rating-status]');
  if(node){node.textContent=message;node.classList.toggle('sr-only',!error);}
}
async function load(){
  try{
    const response=await fetch('/api/ratings',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Unavailable');const data=await response.json() as Summary;
    if(!data.ratings||typeof data.csrfToken!=='string')throw Error('Unexpected response');
    summaries=data.ratings;token=data.csrfToken;paint();
    if(poll){poll.querySelector<HTMLElement>('[data-rating-retry]')!.hidden=true;announceRating('');}
  }catch{
    token='';paint();badges.forEach(badge=>{badge.hidden=true;});
    if(poll){announceRating('Оцінювання тимчасово недоступне.',true);poll.querySelector<HTMLElement>('[data-rating-retry]')!.hidden=false;}
  }
}
poll?.querySelector('[data-rating-retry]')?.addEventListener('click',()=>void load());
poll?.querySelectorAll<HTMLButtonElement>('[data-rating-score]').forEach(button=>button.addEventListener('click',async()=>{
  if(pending||!token)return;pending=true;paint();announceRating('Зберігаємо оцінку…');
  try{
    const response=await fetch('/api/ratings',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':token},body:JSON.stringify({articleId:poll.dataset.ratingPoll,score:Number(button.dataset.ratingScore)}),signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error(String(response.status));const data=await response.json() as {articleId:string;rating:Rating};summaries[data.articleId]=data.rating;
    pending=false;paint();announceRating(`Твоя оцінка: ${data.rating.mine} з 5. Дякуємо!`);
  }catch(error){pending=false;paint();announceRating(error instanceof Error&&error.message==='429'?'Зачекай хвилину перед наступною зміною оцінки.':'Не вдалося зберегти оцінку. Спробуй ще раз.',true);}
}));
if(badges.length||poll)void load();
// Refresh after switching tabs, so counts can reflect other readers without reload loops.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!pending&&(badges.length||poll))void load();});
