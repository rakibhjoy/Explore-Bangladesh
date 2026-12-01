import fs from 'fs';
import path from 'path';
import https from 'https';

const UA = 'ExploreBangladesh/1.0 (https://github.com/rakibhjoy/Explore-Bangladesh)';
const DATA_DIR = path.resolve('src/data');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchJson(res.headers.location));
      }
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          reject(new Error(`Parse error (${res.statusCode})`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(12000, () => req.destroy(new Error('Timeout')));
  });
}

function isRealPhotoUrl(url = '', title = '') {
  const s = `${url} ${title}`.toLowerCase();
  if (!url || !url.startsWith('http')) return false;
  const bad = [
    '.svg', '.pdf', '.tif', '.ogg', '.ogv', '.webm',
    'locator', '_map', 'map_', 'map.', 'district_map', 'division_map',
    'flag_of', 'seal_of', 'emblem', 'coat_of_arms', 'logo', 'blank', 'location',
  ];
  return !bad.some((b) => s.includes(b));
}

function firstTwoSentences(text, maxLen = 210) {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  const parts = clean.match(/[^.!?]+[.!?]+/g);
  let out = parts ? parts.slice(0, 2).join(' ').trim() : clean;
  if (out.length > maxLen) {
    out = out.slice(0, maxLen - 1).trim() + '…';
  }
  return out;
}

async function searchWikiArticle(query) {
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=2` +
    `&gsrsearch=${encodeURIComponent(query)}&prop=pageimages|extracts|info&inprop=url` +
    `&exintro=1&explaintext=1&exsentences=3&pithumbsize=960&format=json`;
  try {
    const json = await fetchJson(url);
    const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    for (const p of pages) {
      const thumb = p.thumbnail?.source || null;
      const pageImage = p.pageimage || '';
      const extract = firstTwoSentences(p.extract || '');
      if (extract || isRealPhotoUrl(thumb, pageImage)) {
        return {
          description: extract,
          image: isRealPhotoUrl(thumb, pageImage) ? thumb : null,
          attribution: pageImage ? `Wikimedia Commons — ${pageImage}` : 'Wikimedia Commons',
          wikiUrl: p.fullurl,
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function searchCommonsPhoto(query) {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6` +
    `&gsrlimit=6&gsrsearch=${encodeURIComponent(query)}` +
    `&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=960&format=json`;
  try {
    const json = await fetchJson(url);
    const pages = Object.values(json?.query?.pages || {});
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      const mime = (info.mime || '').toLowerCase();
      if (!mime.includes('jpeg') && !mime.includes('jpg') && !mime.includes('png')) continue;
      const thumb = info.thumburl || info.url;
      if (!isRealPhotoUrl(thumb, p.title)) continue;
      const license = info.extmetadata?.LicenseShortName?.value || 'Wikimedia Commons';
      return {
        image: thumb,
        attribution: `Wikimedia Commons — ${p.title.replace(/^File:/, '')} (${license})`,
      };
    }
  } catch {
    // ignore
  }
  return null;
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const current = idx++;
      await worker(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, next));
}

async function main() {
  const file = path.join(DATA_DIR, 'districts.json');
  const districts = JSON.parse(fs.readFileSync(file, 'utf8'));
  const places = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'places.json'), 'utf8'));

  let totalAttractions = 0;
  let uniquePhotoHits = 0;

  // Build flat jobs for all famousAttractions across all 64 districts
  const jobs = [];
  for (const dist of districts) {
    dist.attractionDetails = [];
    for (const attrName of dist.famousAttractions) {
      jobs.push({ dist, attrName });
    }
  }

  console.log(`Enriching ${jobs.length} attractions across all ${districts.length} districts...`);

  await runPool(jobs, 3, async ({ dist, attrName }) => {
    totalAttractions++;
    // Check if we already have an exact match in places.json
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const existingPlace = places.find(
      (p) =>
        p.districtId === dist.id &&
        (norm(p.name.en).includes(norm(attrName)) || norm(attrName).includes(norm(p.name.en)))
    );

    if (existingPlace && existingPlace.images?.[0]?.url) {
      dist.attractionDetails.push({
        name: attrName,
        description: existingPlace.shortDescription.en,
        image: existingPlace.images[0].url,
        imageAttribution: existingPlace.images[0].attribution,
      });
      uniquePhotoHits++;
      return;
    }

    await sleep(180);
    const cleanName = attrName.replace(/\([^)]*\)/g, '').trim();
    const wiki = await searchWikiArticle(`${cleanName} ${dist.name.en} Bangladesh`);
    let image = wiki?.image || null;
    let attribution = wiki?.attribution || 'Wikimedia Commons';

    if (!image) {
      await sleep(180);
      const commons = await searchCommonsPhoto(`${cleanName} Bangladesh`);
      if (commons) {
        image = commons.image;
        attribution = commons.attribution;
      }
    }

    if (image) uniquePhotoHits++;

    dist.attractionDetails.push({
      name: attrName,
      description:
        wiki?.description ||
        `${attrName} is one of the notable tourist attractions in ${dist.name.en} District, Bangladesh.`,
      image: image || dist.coverImage,
      imageAttribution: image ? attribution : dist.imageAttribution,
      ...(wiki?.wikiUrl ? { wikiUrl: wiki.wikiUrl } : {}),
    });
  });

  // Preserve original order of famousAttractions
  for (const dist of districts) {
    const order = new Map(dist.famousAttractions.map((n, i) => [n, i]));
    dist.attractionDetails.sort((a, b) => (order.get(a.name) ?? 0) - (order.get(b.name) ?? 0));
  }

  fs.writeFileSync(file, JSON.stringify(districts, null, 2));
  console.log(`Done! ${uniquePhotoHits}/${totalAttractions} attractions got dedicated Wikimedia photos.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

