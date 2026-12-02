import PocketBase from 'pocketbase'
import type { TypedPocketBase } from '@/types/pocketbase-types'

// Frontend und PocketBase laufen unter derselben Domain, daher reicht '/'.
// Typen kommen aus src/types/pocketbase-types.ts (neu erzeugen mit `npm run typegen`).
export const pb = new PocketBase('/') as TypedPocketBase

// Gleiche Anfragen nicht automatisch abbrechen (vereinfacht parallele Ladevorgänge).
pb.autoCancellation(false)
