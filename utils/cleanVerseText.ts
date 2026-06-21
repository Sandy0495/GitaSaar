export function cleanVerseText(text: string): string {
  if (!text) return '';

  return text
    .replace(/\(टिप्पणी[^)]*\)/gi, '')
    .replace(/टिप्पणी\s*प0?\s*[\d.]*/gi, '')
    .replace(/।।[\d.\s\-–]+।।/g, '')
    .replace(/^\s*[।.]+\s*/g, '')
    .replace(/\(\s*\d+[\d.\s\-–]*\)/g, '')
    .replace(/प0\s*[\d.]+/gi, '')
    .replace(/test by demo/gi, '')
    .replace(/\bS\s+/g, '')
    .replace(/[A-Za-z]{4,}/g, '')
    .replace(/\s*--\s*/g, ' — ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

export function cleanSanskritText(text: string): string {
  return cleanVerseText(text)
    .replace(/\|\|[^|]*\|\|/g, '')
    .replace(/\|\|[^|]*$/g, '')
    .trim();
}
