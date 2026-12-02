/// <reference path="../pb_data/types.d.ts" />

// Beispiel-Collection umbenennen: notes → notizen, title → titel, done → erledigt, owner → besitzer.
migrate((app) => {
  const c = app.findCollectionByNameOrId("notes")
  const own = "@request.auth.id != '' && besitzer = @request.auth.id"

  c.name = "notizen"
  c.fields.getByName("title").name = "titel"
  c.fields.getByName("done").name = "erledigt"
  c.fields.getByName("owner").name = "besitzer"
  c.listRule = own
  c.viewRule = own
  c.createRule = "@request.auth.id != '' && @request.body.besitzer = @request.auth.id"
  c.updateRule = own + " && (@request.body.besitzer:isset = false || @request.body.besitzer = @request.auth.id)"
  c.deleteRule = own
  c.indexes = ["CREATE INDEX idx_notizen_besitzer ON notizen (besitzer)"]

  app.save(c)
}, (app) => {
  const c = app.findCollectionByNameOrId("notizen")
  const own = "@request.auth.id != '' && owner = @request.auth.id"

  c.name = "notes"
  c.fields.getByName("titel").name = "title"
  c.fields.getByName("erledigt").name = "done"
  c.fields.getByName("besitzer").name = "owner"
  c.listRule = own
  c.viewRule = own
  c.createRule = "@request.auth.id != '' && @request.body.owner = @request.auth.id"
  c.updateRule = own + " && (@request.body.owner:isset = false || @request.body.owner = @request.auth.id)"
  c.deleteRule = own
  c.indexes = ["CREATE INDEX idx_notes_owner ON notes (owner)"]

  app.save(c)
})
