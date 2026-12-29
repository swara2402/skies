import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const storyUrl = new URL('src/data/defaultStory.ts', root);
const source = readFileSync(storyUrl, 'utf8');
const failures: string[] = [];

const chapterBlock = source.match(/export const CHAPTERS: ChapterMeta\[\] = \[([\s\S]*?)\n\];/)?.[1];
if (!chapterBlock) {
  failures.push('Could not locate the CHAPTERS metadata array.');
} else {
  const chapters = [...chapterBlock.matchAll(/\{ id: (\d+), roman: '([^']+)', title: ([^,]+), subtitle: [^,]+, roadStop: ([0-9.]+)/g)]
    .map((match) => ({ id: Number(match[1]), roman: match[2], title: match[3], roadStop: Number(match[4]) }));
  if (chapters.length !== 7) failures.push(`Expected 7 chapter metadata entries; found ${chapters.length}.`);
  chapters.forEach((chapter, index) => {
    if (chapter.id !== index + 1) failures.push(`Chapter order mismatch at position ${index + 1}.`);
    if (!chapter.roman || !chapter.title.trim()) failures.push(`Chapter ${chapter.id} has an empty label.`);
    if (!(chapter.roadStop > 0 && chapter.roadStop < 1)) failures.push(`Chapter ${chapter.id} has an invalid road stop.`);
    if (index > 0 && chapter.roadStop <= chapters[index - 1].roadStop) failures.push('Chapter road stops must be strictly increasing.');
  });
}

const expectedCollections = [
  { name: 'storybook pages', pattern: /\{ id: 'p\d+'/g, expected: 6 },
  { name: 'memory stars', pattern: /\{ id: 'm\d+'/g, expected: 10 },
  { name: 'constellations', pattern: /\{ id: 'c\d+'/g, expected: 6 },
  { name: 'eclipse phases', pattern: /id: 'e\d+'/g, expected: 2 },
  { name: 'promise entries', pattern: /\{ id: 'pr\d+'/g, expected: 10 },
];
for (const collection of expectedCollections) {
  const count = [...source.matchAll(collection.pattern)].length;
  if (count !== collection.expected) failures.push(`Expected ${collection.expected} ${collection.name}; found ${count}.`);
}

const imageNames = [...source.matchAll(/image\('([^']+)'\)/g)].map((match) => match[1]);
for (const name of imageNames) {
  if (!existsSync(new URL(`public/images/${name}`, root))) failures.push(`Missing story image: public/images/${name}`);
}
for (const asset of ['public/bmw.webp', 'public/models/bmw_g90_m5_matte_black.glb.gz']) {
  if (!existsSync(new URL(asset, root))) failures.push(`Missing required driving asset: ${asset}`);
}

const bundledBackdrops = [
  'src/assets/images/aurora_chapter_backdrop_1797687595840.jpg',
  'src/assets/images/storybook_linen_cover_1797687595934.jpg',
  'src/assets/images/milky_way_chapter_bg_1797687596275.jpg',
  'src/assets/images/lunar_surface_backdrop_1797687596252.jpg',
];
for (const asset of bundledBackdrops) {
  if (!existsSync(new URL(asset, root))) failures.push(`Missing chapter backdrop: ${asset}`);
}
if (source.includes("BASE_URL + 'src/assets/images/")) {
  failures.push('Chapter backdrops must be bundled through Vite imports, not source-folder URLs.');
}

if (failures.length) {
  console.error('Skies story integrity checks failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(`Skies story integrity passed: 7 chapters, 6 pages, 10 memories, 6 constellations, 2 eclipse phases, 10 promises, ${imageNames.length} image references and both BMW assets.`);
}
