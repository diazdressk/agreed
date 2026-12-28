/**
 * Проверяет качество ответов на настоящей модели: npm run eval
 * Стоит запускать после каждой правки промпта и при смене модели.
 * Только часть встреч, по названию: npm run eval -- английская
 */
import { createNotes } from '@/server/create-notes';
import { getModel } from '@/server/model';
import { CASES } from './cases';

const model = getModel();
const filter = (process.argv[2] ?? '').toLowerCase();
const cases = CASES.filter(({ name }) => name.toLowerCase().includes(filter));
let failures = 0;

for (const { name, transcript, expect } of cases) {
  const startedAt = performance.now();
  console.log(`\n${name}`);

  try {
    const notes = await createNotes(transcript, { model });
    let failed = 0;

    for (const [label, check] of Object.entries(expect)) {
      const isRight = check(notes);
      console.log(`  ${isRight ? '✓' : '✗'} ${label}`);
      if (!isRight) failed += 1;
    }
    if (failed > 0) console.log(JSON.stringify(notes, null, 2));
    failures += failed;
  } catch (error) {
    console.log('  ✗ запрос не удался:', error);
    failures += 1;
  }

  console.log(`  ${((performance.now() - startedAt) / 1000).toFixed(1)} с`);
}

console.log(failures === 0 ? '\nВсё сошлось.' : `\nНе сошлось проверок: ${failures}.`);
process.exitCode = failures === 0 ? 0 : 1;
