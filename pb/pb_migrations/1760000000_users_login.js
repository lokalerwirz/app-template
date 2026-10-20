/// <reference path="../pb_data/types.d.ts" />

// Benutzer-Collection: keine Selbstregistrierung, Login per Link/Code (OTP) aktiv.
migrate((app) => {
  const users = app.findCollectionByNameOrId("users")

  // Nur Superuser (Admin-UI) legen Benutzer an.
  users.createRule = null

  users.otp.enabled = true
  users.otp.duration = 900 // Sekunden (15 Minuten)
  users.otp.length = 8
  users.otp.emailTemplate.subject = "Dein Login-Link für {APP_NAME}"
  users.otp.emailTemplate.body = [
    "<p>Hallo</p>",
    "<p>Mit diesem Link meldest du dich bei {APP_NAME} an:</p>",
    '<p><a href="{APP_URL}/auth/link?otpId={OTP_ID}&amp;code={OTP}">Jetzt anmelden</a></p>',
    "<p>Oder gib diesen Code ein: <strong>{OTP}</strong></p>",
    "<p>Link und Code sind 15 Minuten gültig und nur einmal verwendbar. ",
    "Falls du keine Anmeldung angefordert hast, kannst du diese E-Mail ignorieren.</p>",
  ].join("\n")

  app.save(users)
}, (app) => {
  const users = app.findCollectionByNameOrId("users")
  users.createRule = ""
  users.otp.enabled = false
  app.save(users)
})
