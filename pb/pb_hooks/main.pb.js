/// <reference path="../pb_data/types.d.ts" />

// Einstellungen beim Start aus Umgebungsvariablen übernehmen.
// So braucht eine neue App keine Handarbeit im Admin-UI für Name, URL und E-Mail-Versand.
// Achtung: Werte aus Umgebungsvariablen überschreiben bei jedem Start die Werte im Admin-UI.
// onBootstrap: zuerst e.next(), damit App und Einstellungen geladen sind.
onBootstrap((e) => {
  e.next()

  try {
    const env = (key) => ($os.getenv(key) || "").trim()
    const settings = e.app.settings()
    let changed = false

    const set = (obj, key, value) => {
      if (value === "" || value === undefined || value === null) return
      if (obj[key] !== value) {
        obj[key] = value
        changed = true
      }
    }

    set(settings.meta, "appName", env("APP_TITLE"))
    set(settings.meta, "appURL", env("APP_URL"))

    if (env("SMTP_HOST")) {
      set(settings.smtp, "enabled", true)
      set(settings.smtp, "host", env("SMTP_HOST"))
      set(settings.smtp, "port", parseInt(env("SMTP_PORT") || "587", 10))
      set(settings.smtp, "username", env("SMTP_USER"))
      set(settings.smtp, "password", env("SMTP_PASS"))
      set(settings.meta, "senderAddress", env("SMTP_FROM"))
      set(settings.meta, "senderName", env("APP_TITLE"))
    }

    if (changed) {
      e.app.save(settings)
      console.log("[app] Einstellungen aus Umgebungsvariablen übernommen")
    }
  } catch (err) {
    console.log("[app] Einstellungen konnten nicht gesetzt werden: " + err)
  }
})

// Öffentliche Info für das Frontend (z. B. Titel in der Kopfzeile).
routerAdd("GET", "/api/app/info", (e) => {
  return e.json(200, { title: $app.settings().meta.appName })
})
