// Ein Tag ohne Uhrzeit wird als «JJJJ-MM-TT 12:00:00.000Z» gespeichert.
// Mittag UTC fällt in jeder Zeitzone zwischen −12 und +12 Stunden auf denselben Kalendertag.

/** «2026-12-02» → «2026-12-02 12:00:00.000Z» (für ein PocketBase-Datumsfeld). */
export function tagZuDb(tag: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) throw new Error(`Ungültiger Tag: ${tag}`)
  return `${tag} 12:00:00.000Z`
}

/** Wert aus einem PocketBase-Datumsfeld → «2026-12-02» (leer bleibt leer). */
export function dbZuTag(wert: string): string {
  return wert ? wert.slice(0, 10) : ''
}

/** «2026-12-02» → «2.12.2026» (Anzeige). */
export function tagAnzeigen(tag: string): string {
  if (!tag) return ''
  const [j, m, t] = tag.split('-')
  return `${Number(t)}.${Number(m)}.${j}`
}
