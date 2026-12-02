// Datenzugriff für Notizen. Komponenten rufen nur diese Funktionen auf.
import type { UnsubscribeFunc } from 'pocketbase'
import { pb } from '@/lib/pb'
import type { NotizenResponse } from '@/types/pocketbase-types'

export type Notiz = NotizenResponse

const notizen = () => pb.collection('notizen')

export function notizenLaden(): Promise<Notiz[]> {
  return notizen().getFullList({ sort: 'erledigt,-created' })
}

export async function notizErstellen(titel: string, besitzer: string): Promise<void> {
  await notizen().create({ titel, erledigt: false, besitzer })
}

export async function notizUmschalten(n: Notiz): Promise<void> {
  await notizen().update(n.id, { erledigt: !n.erledigt })
}

export async function notizLoeschen(n: Notiz): Promise<void> {
  await notizen().delete(n.id)
}

/** Ruft `beiAenderung` auf, wenn sich eine eigene Notiz ändert (auch in anderen Tabs/Geräten). */
export function notizenAbonnieren(beiAenderung: () => void): Promise<UnsubscribeFunc> {
  return notizen().subscribe('*', beiAenderung)
}
