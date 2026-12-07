import { DatabaseSync, backup } from 'node:sqlite';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

// SQLite's online backup includes committed WAL data. Never overwrite a backup.
export async function backupRatings(source, destination) {
  const from=resolve(source),to=resolve(destination);
  if(from===to)throw Error('Choose a separate backup filename');
  const db=new DatabaseSync(from,{readOnly:true});
  try {
    await mkdir(dirname(to),{recursive:true});
    await writeFile(to,'',{flag:'wx',mode:0o600});
    await backup(db,to);
  } finally {db.close();}
  return to;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [source,destination]=process.argv.slice(2);
  if(!source||!destination){console.error('Usage: node scripts/ratings-backup.mjs source.sqlite new-backup.sqlite');process.exitCode=1;}
  else backupRatings(source,destination).then(file=>console.log(`Backup saved: ${file}`)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
