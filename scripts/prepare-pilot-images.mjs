// Local encoding only. Generation is performed exclusively by the built-in image_gen tool.
import { readFile, writeFile, mkdir, access, copyFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import sharp from 'sharp';
const root = resolve('.');
const assets = JSON.parse(await readFile(join(root, 'work/pilot-generation-manifest.json'), 'utf8'));
const results = [];
// Refuse to replace anything from a previous editorial round.
for (const asset of assets) {
  if (!/^00[123]-[a-z0-9-]+$/.test(asset.directory) || !['cover.webp','illustration-01.webp'].includes(asset.file)) throw new Error('Invalid destination');
  const target=join(root,'content-inbox',asset.directory,asset.file);
  try { await access(target); throw new Error(`Already exists: ${target}`); } catch(error) { if(error.code !== 'ENOENT') throw error; }
}
for (const asset of assets) {
  const original = await sharp(asset.source).metadata();
  const buffer = await sharp(asset.source).rotate().resize(1600,900,{fit:'cover',position:'centre',kernel:'lanczos3'}).webp({quality:88,effort:6}).toBuffer();
  const meta = await sharp(buffer).metadata();
  if(meta.format!=='webp'||meta.width!==1600||meta.height!==900)throw new Error('Unexpected output dimensions');
  const directory=join(root,'content-inbox',asset.directory);
  const preview=join(root,'outputs/sprint-2a-images',asset.directory);
  await mkdir(directory,{recursive:true}); await mkdir(preview,{recursive:true});
  await writeFile(join(directory,asset.file),buffer,{flag:'wx'});
  await copyFile(join(directory,asset.file),join(preview,asset.file),1);
  results.push({name:asset.name,file:asset.file,relativePath:`content-inbox/${asset.directory}/${asset.file}`,directory:asset.directory,alt:asset.alt,width:meta.width,height:meta.height,bytes:buffer.length,sourceWidth:original.width,sourceHeight:original.height,generated:true,generationTool:'built-in image_gen',editorApproved:false,prompt:asset.prompt});
}
for (const directory of new Set(results.map(asset=>asset.directory))) {
  const metadata={generated:true,generationTool:'built-in image_gen',editorApproved:false,images:results.filter(asset=>asset.directory===directory)};
  await writeFile(join(root,'content-inbox',directory,'images.json'),JSON.stringify(metadata,null,2)+'\n',{flag:'wx'});
}
await writeFile(join(root,'outputs/sprint-2a-images/manifest.json'),JSON.stringify(results,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(results.map(({relativePath,width,height,bytes,sourceWidth,sourceHeight})=>({relativePath,width,height,bytes,sourceWidth,sourceHeight})),null,2));
