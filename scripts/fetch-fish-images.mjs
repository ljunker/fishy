import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const fish = JSON.parse(
    readFileSync(new URL('../src/data/fish.json', import.meta.url), 'utf8'),
);

const headers = {
  'User-Agent': 'Fishinator-Deutschland/0.2 (offline educational PWA)',
};

const delay = (milliseconds) => new Promise(
    (resolve) => setTimeout(resolve, milliseconds));

async function fetchWithRetry(url, attempts = 5) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const response = await fetch(url, {headers});
    if (response.status !== 429 && response.status !== 503) {
      return response;
    }
    await delay((attempt + 1) * 1000);
  }
  return fetch(url, {headers});
}

function apiUrl(host, parameters) {
  const url = new URL(`https://${host}/w/api.php`);
  url.search = new URLSearchParams(parameters);
  return url;
}

function textOnly(value = '') {
  return value
  .replace(/<[^>]*>/g, '')
  .replaceAll('&amp;', '&')
  .replaceAll('&quot;', '"')
  .replaceAll('&#039;', "'")
  .replaceAll('&nbsp;', ' ')
  .trim();
}

const chunks = (values, size = 40) => Array.from(
    {length: Math.ceil(values.length / size)},
    (_, index) => values.slice(index * size, (index + 1) * size),
);

const pagesByTitle = new Map();
const redirects = new Map();
for (const batch of chunks(fish.map((entry) => entry.scientificName))) {
  const wikipediaResponse = await fetch(
      apiUrl('en.wikipedia.org', {
        action: 'query', format: 'json', formatversion: '2', prop: 'pageimages',
        piprop: 'name', redirects: '1', titles: batch.join('|'),
      }),
      {headers},
  );
  if (!wikipediaResponse.ok) {
    throw new Error(`Wikipedia API: ${wikipediaResponse.status}`);
  }
  const wikipedia = await wikipediaResponse.json();
  for (const page of wikipedia.query?.pages ?? []) {
    pagesByTitle.set(page.title, page);
  }
  for (const redirect of wikipedia.query?.redirects ?? []) {
    redirects.set(redirect.from, redirect.to);
  }
}

const imageNames = new Map();
const imageOverrides = new Map([
  ['common-goby',
    'Common Goby (Pomatoschistus microps) - Kvinnherad, Norway 2021-07-29.jpg'],
  ['coregonus-albula', 'Coregonus albula.jpg'],
]);
const missingTitleImages = [];
for (const entry of fish) {
  const pageTitle = redirects.get(entry.scientificName) ?? entry.scientificName;
  const imageName = imageOverrides.get(entry.id) ?? pagesByTitle.get(
      pageTitle)?.pageimage;
  if (!imageName) {
    missingTitleImages.push(`${entry.name} (${entry.scientificName})`);
    continue;
  }
  imageNames.set(entry.id, imageName);
}

const normalizeFileName = (name) => name.replaceAll(' ', '_');
const imageInfoByName = new Map();
for (const batch of chunks([...imageNames.values()])) {
  const commonsResponse = await fetch(
      apiUrl('commons.wikimedia.org', {
        action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo',
        iiprop: 'url|mime|extmetadata', iiurlwidth: '480',
        titles: batch.map((name) => `File:${name}`).join('|'),
      }),
      {headers},
  );
  if (!commonsResponse.ok) {
    throw new Error(`Commons API: ${commonsResponse.status}`);
  }
  const commons = await commonsResponse.json();
  for (const page of commons.query?.pages ?? []) {
    imageInfoByName.set(
        normalizeFileName(page.title.replace(/^File:/, '')),
        page.imageinfo?.[0],
    );
  }
}

mkdirSync(new URL('../public/fish/', import.meta.url), {recursive: true});
const metadata = [];
const placeholderFor = (entry) => ({
  fishId: entry.id,
  src: './icon-512.png',
  alt: `Für ${entry.name} ist kein frei lizenziertes Artfoto verfügbar.`,
  creator: 'Fishinator',
  license: 'Platzhalter – kein Artfoto',
  licenseUrl: null,
  sourceUrl: 'https://www.ichthyologie.de/bestimmungsschluessel/grafischer-bestimmungsschluessel/',
  sourceFile: 'Kein frei lizenziertes Artfoto gefunden',
  isPlaceholder: true,
});
let downloadsBlocked = false;

for (const entry of fish) {
  const imageName = imageNames.get(entry.id);
  if (!imageName) {
    metadata.push(placeholderFor(entry));
    continue;
  }
  const info = imageInfoByName.get(normalizeFileName(imageName));
  if (!info) {
    throw new Error(`Keine Commons-Metadaten für ${entry.name}.`);
  }
  let extension = ['jpg', 'png', 'webp'].find((candidate) =>
      existsSync(
          new URL(`../public/fish/${entry.id}.${candidate}`, import.meta.url)),
  );
  if (!extension && downloadsBlocked) {
    metadata.push(placeholderFor(entry));
    continue;
  }
  if (!extension) {
    await delay(250);
    const imageResponse = await fetchWithRetry(info.thumburl ?? info.url);
    if (!imageResponse.ok) {
      downloadsBlocked = imageResponse.status === 429 || imageResponse.status
          === 503;
      metadata.push(placeholderFor(entry));
      continue;
    }
    const contentType = imageResponse.headers.get('content-type')?.split(
        ';')[0];
    extension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }[contentType];
    if (!extension) {
      throw new Error(
          `Unerwartetes Bildformat ${contentType} für ${entry.name}.`);
    }
    const target = new URL(
        `../public/fish/${entry.id}.${extension}`,
        import.meta.url,
    );
    writeFileSync(target, Buffer.from(await imageResponse.arrayBuffer()));
  }

  const meta = info.extmetadata ?? {};
  const licenseUrl = meta.LicenseUrl?.value || null;
  metadata.push({
    fishId: entry.id,
    src: `./fish/${entry.id}.${extension}`,
    alt: `${entry.name} (${entry.scientificName})`,
    creator: textOnly(
        meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons'),
    license: textOnly(meta.LicenseShortName?.value || meta.UsageTerms?.value
        || 'Lizenz siehe Quelle'),
    licenseUrl,
    sourceUrl: info.descriptionurl,
    sourceFile: imageName,
    isPlaceholder: false,
  });
}

writeFileSync(
    new URL('../src/data/images.json', import.meta.url),
    `${JSON.stringify(metadata, null, 2)}\n`,
);

const placeholderCount = metadata.filter((entry) => entry.isPlaceholder).length;
console.log(`${metadata.length
- placeholderCount} Fischbilder und ${placeholderCount} gekennzeichnete Platzhalter aktualisiert.`);
