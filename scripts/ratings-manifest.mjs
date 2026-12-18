import { writeFile } from 'node:fs/promises';
import { articleInventory } from './content-import.mjs';
import { isVisibleArticle } from '../src/lib/content-visibility.ts';
const directory=process.argv[2];
if(!['dist','dist-demo'].includes(directory))throw Error('Unexpected output directory');
const demo=directory==='dist-demo';
const ids=(await articleInventory(process.cwd())).filter(a=>isVisibleArticle(a.data,demo)).map(a=>a.data.stableId);
await writeFile(`${directory}/ratings-articles.json`,JSON.stringify({ids,demo})+'\n');
