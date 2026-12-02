/// <reference path="../pb_data/types.d.ts" />

// Login per 6-stelligem Code (statt Link), Passwort möglich, OAuth und MFA aus.
// Ein Login gilt ein Jahr; das Frontend verlängert es bei jedem Start (authRefresh).
migrate((app) => {
  const users = app.findCollectionByNameOrId("users")

  users.otp.enabled = true
  users.otp.duration = 900 // Sekunden (15 Minuten)
  users.otp.length = 6
  users.otp.emailTemplate.subject = "Dein Login-Code für {APP_NAME}"
  users.otp.emailTemplate.body = [
    "<p>Hallo</p>",
    "<p>Dein Code für die Anmeldung bei {APP_NAME}:</p>",
    '<p style="font-size:24px;letter-spacing:4px"><strong>{OTP}</strong></p>',
    "<p>Der Code ist 15 Minuten gültig und nur einmal verwendbar. ",
    "Falls du keine Anmeldung angefordert hast, kannst du diese E-Mail ignorieren.</p>",
  ].join("\n")

  users.passwordAuth.enabled = true
  users.oauth2.enabled = false
  users.mfa.enabled = false

  users.authToken.duration = 31536000 // Sekunden (1 Jahr)

  app.save(users)
}, (app) => {
  const users = app.findCollectionByNameOrId("users")
  users.otp.length = 8
  users.authToken.duration = 604800 // PocketBase-Standard (7 Tage)
  app.save(users)
})
