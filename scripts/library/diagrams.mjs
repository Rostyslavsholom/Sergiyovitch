export const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function explainerFigure([, , title, nodes, mode]) {
  return `<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>${escape(title)}</h3><ol class="explainer-nodes ${escape(mode)}">${nodes.map((node,i)=>{const [name,description]=node.split('|');return `<li><span class="node-marker" aria-hidden="true">${mode==='timeline'?'●':String(i+1).padStart(2,'0')}</span><strong>${escape(name)}</strong><span>${escape(description)}</span></li>`;}).join('')}</ol></figure>`;
}
const text=(x,y,s,size=25)=>`<text x="${x}" y="${y}" fill="#f2ecff" font-size="${size}" font-family="Arial,sans-serif">${escape(s)}</text>`;
const rect=(x,y,w,h,stroke='#b58af4',fill='#2a223d',r=15)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const circle=(x,y,r,fill='#b58af4')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line=(x1,y1,x2,y2,color='#b58af4',extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="4" ${extra}/>`;
const frame=(title,content)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" width="800" height="440" role="img"><title>${escape(title)}</title>${rect(2,2,796,436,'#8870b2','#1b1725',24)}${content}</svg>`;
export function visualDiagram(number) {
  let title,caption,content;
  if(number===5){
    title='Круглий діаметр і квадратна діагональ';caption='Порівняння геометрії у виді згори. Це не інструкція з демонтажу люка.';
    content=text(48,55,'Коло',30)+text(440,55,'Квадрат',30)+`<circle cx="210" cy="218" r="112" fill="#46345e" stroke="#c7a4ff" stroke-width="4"/><circle cx="210" cy="218" r="85" fill="none" stroke="#f2ecff" stroke-width="3" stroke-dasharray="8 8"/>`+line(98,218,322,218)+rect(465,120,190,190,'#c7a4ff','#46345e',0)+line(465,120,655,310,'#f2ecff','stroke-dasharray="8 8"')+text(70,382,'Діаметр однаковий')+text(438,382,'Діагональ довша за сторону',22);
  } else if(number===7){
    title='Та сама кількість умовних молекул займає різний простір';caption='Умовна двовимірна схема густини; не модель просторової кристалічної ґратки.';
    content=text(60,55,'Рідка вода',30)+text(470,55,'Звичайний лід',30);
    for(let i=0;i<12;i++){content+=circle(110+(i%4)*38,160+Math.floor(i/4)*38,11);content+=circle(450+(i%4)*70,115+Math.floor(i/4)*85,11);}
    content+=text(55,367,'Щільніше розміщення',24)+text(440,367,'Більше проміжків',24)+text(180,408,'12 умовних частинок у кожному рисунку',21);
  } else if(number===12){
    title='Вода поглинає різні складові світла неоднаково';caption='Якісна схема поглинання; довжина ліній не є виміряною глибиною проникнення.';
    content=text(40,55,'Короткий шлях у воді',26)+text(430,55,'Довший шлях у воді',26)+rect(45,100,710,230,'#6e91c0','#20364d');
    const cols=['#f48c93','#f6bd75','#ebdf84','#75d6c1','#87b6ff'];
    cols.forEach((c,i)=>{content+=line(70,135+i*38,150+[140,200,280,370,540][i],135+i*38,c);});
    content+=text(60,382,'Червона складова зникає швидше за синю',25);
  } else if(number===18){
    title='Три кутові орієнтири QR-коду';caption='Навчальна схема службових міток. Малюнок не містить закодованого повідомлення й не призначений для сканування.';
    content=rect(55,75,280,280,'#f2ecff','#eee8f7',0);
    for(const[x,y]of[[70,90],[230,90],[70,250]])content+=rect(x,y,90,90,'#252033','#252033',0)+rect(x+13,y+13,64,64,'#eee8f7','#eee8f7',0)+rect(x+26,y+26,38,38,'#252033','#252033',0);
    content+=text(390,130,'Знайти код',30)+text(390,200,'Визначити поворот',25)+text(390,270,'Встановити сітку',25)+text(55,405,'Мітки відрізняються від інформаційних комірок',22);
  } else if(number===21){
    title='Шестикутники мають спільні стінки й не залишають щілин';caption='Ідеалізована геометрична сітка, а не точне відтворення природного стільника.';
    content=text(65,55,'Спільні стінки, без проміжків',29);
    const cx=260,cy=230,r=65;
    const centers=[[cx,cy],...Array.from({length:6},(_,i)=>[cx+Math.sqrt(3)*r*Math.cos(i*Math.PI/3),cy+Math.sqrt(3)*r*Math.sin(i*Math.PI/3)])];
    for(const[x,y]of centers){const pts=Array.from({length:6},(_,i)=>`${x+r*Math.cos((30+i*60)*Math.PI/180)},${y+r*Math.sin((30+i*60)*Math.PI/180)}`).join(' ');content+=`<polygon points="${pts}" fill="#46345e" stroke="#c7a4ff" stroke-width="3"/>`;}
    content+=text(485,190,'Одна стінка',27)+text(485,235,'працює для',27)+text(485,280,'двох комірок',27);
  } else if(number===34){
    title='Різкий і плавний перехід контуру';caption='Порівняння форм отворів. Це не розрахунок міцності або карта напружень.';
    content=text(60,55,'Гострі кути',29)+text(450,55,'Плавний контур',29)+rect(80,105,230,230,'#c7a4ff','#2a223d',0)+rect(465,105,200,230,'#c7a4ff','#2a223d',65);
    for(const[x,y]of[[80,105],[310,105],[80,335],[310,335]])content+=circle(x,y,9,'#f3a6a6');
    content+=text(48,400,'Геометрія впливає на місцеве розподілення напружень',23);
  } else if(number===42){
    title='Приклад порівняння енергозапасів у ват-годинах';caption='Умовний розрахунок без втрат. Не прогноз кількості заряджань конкретного пристрою.';
    content=text(45,55,'Порівнюємо ват-години',30)+rect(45,90,325,150)+rect(430,90,325,150)+text(72,140,'Павербанк',26)+text(72,197,'74 Вт·год',38)+text(457,140,'Батарея телефона',26)+text(457,197,'15,4 Вт·год',38)+text(115,315,'74 ÷ 15,4 ≈ 4,8',45)+text(65,385,'Це ідеальна межа: реальні втрати зменшують результат',21);
  } else if(number===57){
    title='Велика піраміда, Клеопатра й сучасність на приблизній шкалі';caption='Відстані на шкалі приблизні; датування спорудження піраміди не прив’язане до точного дня.';
    content=text(35,55,'Історичні відстані',30)+line(70,230,730,230);
    for(const x of[70,428,730])content+=circle(x,230,9);
    content+=text(40,140,'бл. 2550 до н. е.',23)+text(365,180,'69–30 до н. е.',23)+text(650,140,'2026',26)+text(40,290,'Піраміда',24)+text(40,323,'Хуфу',24)+text(350,290,'Клеопатра VII',24)+text(610,290,'Сучасність',24)+text(55,395,'Попередній проміжок довший за наступний',25);
  } else return null;
  return {title,caption,svg:frame(title,content)};
}
