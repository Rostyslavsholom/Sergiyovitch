import { createIndex, close } from 'pagefind';
import assert from 'node:assert/strict';
const directory = process.argv[2];
assert(['dist', 'dist-demo'].includes(directory));
try {
  const created = await createIndex({ forceLanguage: 'uk' });
  if (created.errors.length || !created.index) throw new Error(created.errors.join('\n'));
  const result = await created.index.addDirectory({ path: directory, glob: 'articles/*/index.html' });
  if (result.errors.length) throw new Error(result.errors.join('\n'));
  const output = await created.index.writeFiles({ outputPath: `${directory}/pagefind` });
  if (output.errors.length) throw new Error(output.errors.join('\n'));
  console.log(`Pagefind: ${result.page_count} Ukrainian article pages indexed in ${output.outputPath}`);
} finally { await close(); }
