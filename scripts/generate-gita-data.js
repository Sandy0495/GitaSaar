/**
 * Downloads all 700 Bhagavad Gita shloks from DharmicData (IIT Kanpur source)
 * and generates per-chapter JSON files with Sanskrit + Hindi translation.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const BASE_URL =
  'https://raw.githubusercontent.com/bhavykhatri/DharmicData/main/SrimadBhagvadGita/bhagavad_gita_chapter_';
const OUT_DIR = path.join(__dirname, '..', 'data', 'chapters');

const CHAPTER_META = [
  { id: 1, title: 'अर्जुन विषाद योग', description: 'कुरुक्षेत्र में अर्जुन का विषाद' },
  { id: 2, title: 'सांख्य योग', description: 'आत्मा की अमरता और कर्मयोग' },
  { id: 3, title: 'कर्म योग', description: 'निष्काम कर्म का उपदेश' },
  { id: 4, title: 'ज्ञान कर्म संन्यास योग', description: 'ज्ञान और कर्म संन्यास' },
  { id: 5, title: 'कर्म संन्यास योग', description: 'कर्मयोग और संन्यास की समानता' },
  { id: 6, title: 'ध्यान योग', description: 'ध्यान और आत्मसंयम' },
  { id: 7, title: 'ज्ञान विज्ञान योग', description: 'परमात्मा और भक्ति का ज्ञान' },
  { id: 8, title: 'अक्षर ब्रह्म योग', description: 'ब्रह्म और भगवान का स्मरण' },
  { id: 9, title: 'राज विद्या राज गुह्य योग', description: 'परम ज्ञान और भक्ति' },
  { id: 10, title: 'विभूति योग', description: 'भगवान की विभूतियाँ' },
  { id: 11, title: 'विश्वरूप दर्शन योग', description: 'श्रीकृष्ण का विशालरूप' },
  { id: 12, title: 'भक्ति योग', description: 'भक्ति की महत्ता' },
  { id: 13, title: 'क्षेत्र क्षेत्रज्ञ विभाग योग', description: 'क्षेत्र और क्षेत्रज्ञ का ज्ञान' },
  { id: 14, title: 'गुणत्रय विभाग योग', description: 'सत्त्व, रज, तम गुण' },
  { id: 15, title: 'पुरुषोत्तम योग', description: 'अश्वत्थ वृक्ष और पुरुषोत्तम' },
  { id: 16, title: 'दैवासुर सम्पद विभाग योग', description: 'दैवी और आसुरी प्रकृति' },
  { id: 17, title: 'श्रद्धा त्रय विभाग योग', description: 'तीन प्रकार की श्रद्धा' },
  { id: 18, title: 'मोक्ष संन्यास योग', description: 'संन्यास, त्याग और मोक्ष' },
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

function cleanHindi(text) {
  if (!text) return '';
  return text
    .replace(/\(टिप्पणी[^)]*\)/gi, '')
    .replace(/टिप्पणी\s*प0?\s*[\d.]*/gi, '')
    .replace(/।।[\d.\s\-–]+।।/g, '')
    .replace(/^\s*[।.]+\s*/, '')
    .replace(/\(\s*\d+[\d.\s\-–]*\)/g, '')
    .replace(/प0\s*[\d.]+/gi, '')
    .replace(/test by demo/gi, '')
    .replace(/[A-Za-z]{4,}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanSanskrit(text) {
  return cleanHindi(text)
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\|\|[^|]+\|\|/g, '')
    .replace(/\|\|[^|]*$/g, '')
    .trim();
}

function pickHindi(translations) {
  if (!translations) return '';
  const keys = ['swami ramsukhdas', 'swami tejomayananda', 'swami sivananda'];
  for (const key of keys) {
    const val = translations[key];
    if (val && val.length > 10 && !val.includes('did not comment')) {
      return cleanHindi(
        val
          .replace(/^।।[\d.]+।।\s*/, '')
          .replace(/\n+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      );
    }
  }
  return '';
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  let totalVerses = 0;
  const manifest = [];

  for (const meta of CHAPTER_META) {
    const url = `${BASE_URL}${meta.id}.json`;
    console.log(`Fetching chapter ${meta.id}...`);
    const raw = await fetchJson(url);
    const items = raw.BhagavadGitaChapter || raw;

    const verses = items.map((item) => ({
      number: item.verse,
      sanskrit: cleanSanskrit(item.text || ''),
      hindi: pickHindi(item.translations) || cleanSanskrit(item.text || '').slice(0, 120),
    }));

    verses.sort((a, b) => a.number - b.number);
    totalVerses += verses.length;

    const chapterData = {
      id: meta.id,
      title: meta.title,
      subtitle: `अध्याय ${meta.id}`,
      description: meta.description,
      totalVerses: verses.length,
      verses,
    };

    const outFile = path.join(OUT_DIR, `chapter-${String(meta.id).padStart(2, '0')}.json`);
    fs.writeFileSync(outFile, JSON.stringify(chapterData));
    manifest.push({ id: meta.id, file: `chapter-${String(meta.id).padStart(2, '0')}.json`, verseCount: verses.length });
    console.log(`  Chapter ${meta.id}: ${verses.length} verses`);
  }

  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify({ totalVerses, chapters: manifest }, null, 2));
  console.log(`\nDone! Total verses: ${totalVerses}`);
}

main().catch(console.error);
