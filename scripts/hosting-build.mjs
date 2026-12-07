// Hostinger build entry point. Do not deploy an accidentally empty catalogue.
import { spawn } from 'node:child_process';
import { articleInventory } from './content-import.mjs';

const published = (await articleInventory(process.cwd())).filter(article => article.data.status === 'published');
if (!published.length) {
  console.error('Публічний запуск ще не підготовлено: немає статей зі статусом published. Оформіть погоджену публікацію текстів і графіки з реальною датою та імпортуйте їх за DEPLOYMENT.md. Не використовуйте build:demo на хостингу.');
  process.exit(1);
}

for (const command of ['check', 'build']) {
  const code = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['scripts/astro.mjs', command], { stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', result => resolve(result ?? 1));
  });
  if (code !== 0) process.exit(code);
}
