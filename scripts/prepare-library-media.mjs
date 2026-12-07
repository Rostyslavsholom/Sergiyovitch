import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { topics } from './library/topics.mjs';

// Only consumes images generated through the built-in tool; never calls an API.
const images = JSON.parse((await fs.readFile('work/library-image-manifest.json', 'utf8')).replace(/^\uFEFF/, ''));
const result = [];
for (const image of images) {
  const topic = topics.find(item => item.number === image.number);
  if (!topic) throw new Error(`Unknown topic ${image.number}`);
  const dir = path.join('content-inbox', topic.bundle);
  await fs.mkdir(dir, { recursive: true });
  const original = await sharp(image.sourcePath).metadata();
  for (const width of [1600, 960, 640]) {
    const file = width === 1600 ? 'cover.webp' : `cover-${width}.webp`;
    let quality=79;
    let bytes;
    do {
      bytes=await sharp(image.sourcePath).resize(width, Math.round(width * 9 / 16), { fit: 'cover' }).webp({ quality, effort: 6 }).toBuffer();
      if(bytes.length<=250000 || quality<=43) break;
      quality-=6;
    } while(true);
    await fs.writeFile(path.join(dir,file),bytes);
  }
  result.push({ number: image.number, bundle: topic.bundle, sourceWidth: original.width, sourceHeight: original.height, width: 1600, height: 900, bytes: (await fs.stat(path.join(dir, 'cover.webp'))).size, prompt: image.prompt, generated: true, generationTool: 'built-in image_gen' });
}
await fs.writeFile('work/library-media-report.json', JSON.stringify(result, null, 2));
console.log(`Saved ${result.length} generated covers and responsive versions in content-inbox.`);
