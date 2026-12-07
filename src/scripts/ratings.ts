type Rating={count:number;average:number|null;mine:number|null};
type Summary={ratings:Record<string,Rating>;csrfToken:string};
const badges=[...document.querySelectorAll<HTMLElement>('[data-rating-badge]')];
const poll=document.querySelector<HTMLElement>('[data-rating-poll]');
let summaries:Record<string,Rating>={},token='',pending=false;
const format=(value:number)=>value.toLocaleString('uk-UA',{minimumFractionDigits:1,maximumFractionDigits:1});
function paint(){
  for(const badge of badges){const rating=summaries[badge.dataset.ratingBadge!];if(!rating)continue;
    badge.hidden=false;badge.textContent=rating.count?`★ ${format(rating.average!)} · ${rating.count}`:'☆ Без оцінок';
    badge.setAttribute('aria-label',rating.count?`Оцінка ${format(rating.average!)} з 5, голосів: ${rating.count}`:'Ще немає оцінок');}
  if(!poll)return;const rating=summaries[poll.dataset.ratingPoll!];
  poll.querySelectorAll<HTMLButtonElement>('[data-rating-score]').forEach(button=>{const score=Number(button.dataset.ratingScore);button.disabled=pending||!rating;button.setAttribute('aria-pressed',String(score===rating?.mine));button.classList.toggle('is-selected',score<=(rating?.mine??0));});
  const summary=poll.querySelector<HTMLElement>('[data-rating-summary]')!;
  summary.textContent=rating?.count?`Середня оцінка: ${format(rating.average!)} з 5 · Голосів: ${rating.count}`:'Ще немає оцінок. Стань першим!';
  if(rating?.mine)poll.querySelector<HTMLElement>('[data-rating-status]')!.textContent=`Твоя оцінка: ${rating.mine} з 5. Її можна змінити.`;
}
async function load(){
  try{
    const response=await fetch('/api/ratings',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Unavailable');const data=await response.json() as Summary;
    if(!data.ratings||typeof data.csrfToken!=='string')throw Error('Unexpected response');
    summaries=data.ratings;token=data.csrfToken;paint();
    if(poll){poll.querySelector<HTMLElement>('[data-rating-retry]')!.hidden=true;if(!summaries[poll.dataset.ratingPoll!]?.mine)poll.querySelector<HTMLElement>('[data-rating-status]')!.textContent='Обери оцінку — голос врахується одразу.';}
  }catch{
    if(poll){poll.querySelector<HTMLElement>('[data-rating-summary]')!.textContent='Оцінювання тимчасово недоступне.';poll.querySelector<HTMLElement>('[data-rating-status]')!.textContent='Спробуй ще раз трохи пізніше.';poll.querySelector<HTMLElement>('[data-rating-retry]')!.hidden=false;}
  }
}
poll?.querySelector('[data-rating-retry]')?.addEventListener('click',()=>void load());
poll?.querySelectorAll<HTMLButtonElement>('[data-rating-score]').forEach(button=>button.addEventListener('click',async()=>{
  if(pending||!token)return;pending=true;paint();const status=poll.querySelector<HTMLElement>('[data-rating-status]')!;status.textContent='Зберігаємо оцінку…';
  try{
    const response=await fetch('/api/ratings',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':token},body:JSON.stringify({articleId:poll.dataset.ratingPoll,score:Number(button.dataset.ratingScore)}),signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error(String(response.status));const data=await response.json() as {articleId:string;rating:Rating};summaries[data.articleId]=data.rating;
    pending=false;paint();status.textContent=`Дякую! Твоя оцінка: ${data.rating.mine} з 5. Її можна змінити.`;
  }catch(error){pending=false;paint();status.textContent=error instanceof Error&&error.message==='429'?'Зачекай хвилину перед наступною зміною оцінки.':'Не вдалося зберегти оцінку. Спробуй ще раз.';}
}));
if(badges.length||poll)void load();
// Refresh after switching tabs, so counts can reflect other readers without reload loops.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!pending&&(badges.length||poll))void load();});
