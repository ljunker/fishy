import {readFileSync} from 'node:fs';

const fish = JSON.parse(
    readFileSync(new URL('../src/data/fish.json', import.meta.url), 'utf8'),
);
const questions = JSON.parse(
    readFileSync(new URL('../src/data/questions.json', import.meta.url),
        'utf8'),
);
const sources = JSON.parse(
    readFileSync(new URL('../src/data/sources.json', import.meta.url), 'utf8'),
);
const details = JSON.parse(
    readFileSync(new URL('../src/data/fish-details.json', import.meta.url),
        'utf8'),
);
const images = JSON.parse(
    readFileSync(new URL('../src/data/images.json', import.meta.url), 'utf8'),
);

const profileGroups = new Map();
for (const entry of fish) {
  const signature = questions
  .map((question) => Number(entry.features[question.feature]))
  .join('');
  const group = profileGroups.get(signature) ?? [];
  group.push(entry.name);
  profileGroups.set(signature, group);
}

const collisions = [...profileGroups.values()].filter(
    (group) => group.length > 1);

console.log('# Fishinator-Datenbericht');
console.log(`- Arten: ${fish.length}`);
console.log(`- Fragen/Merkmale: ${questions.length}`);
console.log(`- Quellen: ${sources.length}`);
console.log(`- Artbeschreibungen: ${details.length}`);
console.log(
    `- Lokale Artfotos: ${images.filter(
        (entry) => !entry.isPlaceholder).length}`,
);
console.log(
    `- Gekennzeichnete Bildplatzhalter: ${images.filter(
        (entry) => entry.isPlaceholder).length}`,
);
console.log(`- Identische Merkmalsprofile: ${collisions.length}`);
for (const group of collisions) {
  console.log(`  - ${group.join(', ')}`);
}
