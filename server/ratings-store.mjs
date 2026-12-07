import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function openRatingsStore(filename) {
  if(filename!==':memory:') mkdirSync(dirname(filename),{recursive:true});
  const db=new DatabaseSync(filename);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS ratings (
      article_id TEXT NOT NULL, visitor_hash TEXT NOT NULL,
      score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 5),
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(article_id,visitor_hash)
    );`);
  const aggregate=db.prepare('SELECT count(*) AS count, avg(score) AS average FROM ratings WHERE article_id=?');
  const own=db.prepare('SELECT score FROM ratings WHERE article_id=? AND visitor_hash=?');
  const upsert=db.prepare(`INSERT INTO ratings(article_id,visitor_hash,score) VALUES(?,?,?)
    ON CONFLICT(article_id,visitor_hash) DO UPDATE SET score=excluded.score,updated_at=CURRENT_TIMESTAMP`);
  return {
    read(ids,visitor){return Object.fromEntries(ids.map(id=>{const summary=aggregate.get(id);return[id,{count:summary.count,average:summary.average,mine:own.get(id,visitor)?.score??null}];}));},
    vote(id,visitor,score){if(!Number.isInteger(score)||score<1||score>5)throw new Error('Invalid score');upsert.run(id,visitor,score);return this.read([id],visitor)[id];},
    close(){db.close();},
  };
}
