import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** Seite ist ohne Login erreichbar */
    public?: boolean
  }
}
