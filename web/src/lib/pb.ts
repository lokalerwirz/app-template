import PocketBase from 'pocketbase'

// Frontend und PocketBase laufen unter derselben Domain, daher reicht '/'.
export const pb = new PocketBase('/')

// Gleiche Anfragen nicht automatisch abbrechen (vereinfacht parallele Ladevorgänge).
pb.autoCancellation(false)
