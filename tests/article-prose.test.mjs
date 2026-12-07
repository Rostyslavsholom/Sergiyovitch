import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleCharacters,articleProse} from '../src/lib/article-prose.ts';
test('length requirement counts real prose, not headings or explanatory graphics',()=>{
  const body='## Великий заголовок\n\nА Б.\n\n<figure><h3>Схема</h3><ol><li>'+ 'Підпис '.repeat(400) +'</li></ol><figcaption>Інша примітка</figcaption></figure>\n\nВ Г.';
  assert.equal(articleProse(body),'А Б. В Г.');
  assert.equal(articleCharacters(body),9);
  assert.equal(articleProse('## Назва\n\nТекст із [джерелом](https://example.com) та ![фото](/photo.webp).'),'Текст із джерелом та .');
});
