import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const fish = JSON.parse(
    readFileSync(new URL('../src/data/fish.json', import.meta.url), 'utf8'),
);

const headers = {
  'User-Agent': 'Fishinator-Hamburg/0.1 (offline educational PWA)',
};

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

const wikipediaResponse = await fetch(
    apiUrl('en.wikipedia.org', {
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'pageimages',
      piprop: 'name',
      redirects: '1',
      titles: fish.map((entry) => entry.scientificName).join('|'),
    }),
    {headers},
);
if (!wikipediaResponse.ok) {
  throw new Error(
      `Wikipedia API: ${wikipediaResponse.status}`);
}
const wikipedia = await wikipediaResponse.json();
const pagesByTitle = new Map(
    (wikipedia.query?.pages ?? []).map((page) => [page.title, page]),
);
const redirects = new Map(
    (wikipedia.query?.redirects ?? []).map(
        (redirect) => [redirect.from, redirect.to]),
);

const imageNames = new Map();
for (const entry of fish) {
  const pageTitle = redirects.get(entry.scientificName) ?? entry.scientificName;
  const imageName = pagesByTitle.get(pageTitle)?.pageimage;
  if (!imageName) {
    throw new Error(
        `Kein Wikipedia-Titelbild für ${entry.name}.`);
  }
  imageNames.set(entry.id, imageName);
}

const commonsResponse = await fetch(
    apiUrl('commons.wikimedia.org', {
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'imageinfo',
      iiprop: 'url|mime|extmetadata',
      iiurlwidth: '1280',
      titles: [...imageNames.values()].map((name) => `File:${name}`).join('|'),
    }),
    {headers},
);
if (!commonsResponse.ok) {
  throw new Error(
      `Commons API: ${commonsResponse.status}`);
}
const commons = await commonsResponse.json();
const normalizeFileName = (name) => name.replaceAll(' ', '_');
const imageInfoByName = new Map(
    (commons.query?.pages ?? []).map((page) => [
      normalizeFileName(page.title.replace(/^File:/, '')),
      page.imageinfo?.[0],
    ]),
);

mkdirSync(new URL('../public/fish/', import.meta.url), {recursive: true});
const metadata = [];

for (const entry of fish) {
  const imageName = imageNames.get(entry.id);
  const info = imageInfoByName.get(normalizeFileName(imageName));
  if (!info) {
    throw new Error(`Keine Commons-Metadaten für ${entry.name}.`);
  }
  if (info.mime !== 'image/jpeg') {
    throw new Error(`Unerwartetes Bildformat ${info.mime} für ${entry.name}.`);
  }

  const imageResponse = await fetch(info.thumburl ?? info.url, {headers});
  if (!imageResponse.ok) {
    throw new Error(
        `Bilddownload ${entry.name}: ${imageResponse.status}`);
  }
  const target = new URL(`../public/fish/${entry.id}.jpg`, import.meta.url);
  writeFileSync(target, Buffer.from(await imageResponse.arrayBuffer()));

  const meta = info.extmetadata ?? {};
  const licenseUrl = meta.LicenseUrl?.value || null;
  metadata.push({
    fishId: entry.id,
    src: `./fish/${entry.id}.jpg`,
    alt: `${entry.name} (${entry.scientificName})`,
    creator: textOnly(
        meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons'),
    license: textOnly(meta.LicenseShortName?.value || meta.UsageTerms?.value
        || 'Lizenz siehe Quelle'),
    licenseUrl,
    sourceUrl: info.descriptionurl,
    sourceFile: imageName,
  });
}

writeFileSync(
    new URL('../src/data/images.json', import.meta.url),
    `${JSON.stringify(metadata, null, 2)}\n`,
);

console.log(`${metadata.length} Fischbilder und Lizenznachweise aktualisiert.`);
