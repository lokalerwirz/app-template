import { describe, expect, it } from 'vitest'
import { dbZuTag, tagAnzeigen, tagZuDb } from './datum'

describe('datum', () => {
  it('speichert einen Tag als Mittag UTC', () => {
    expect(tagZuDb('2026-12-02')).toBe('2026-12-02 12:00:00.000Z')
  })

  it('lehnt ungültige Eingaben ab', () => {
    expect(() => tagZuDb('2.12.2026')).toThrow()
  })

  it('liest den Tag aus dem Datenbankwert', () => {
    expect(dbZuTag('2026-12-02 12:00:00.000Z')).toBe('2026-12-02')
    expect(dbZuTag('')).toBe('')
  })

  it('zeigt den Tag im Schweizer Format', () => {
    expect(tagAnzeigen('2026-01-05')).toBe('5.1.2026')
  })
})
