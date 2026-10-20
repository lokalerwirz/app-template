/// <reference path="../pb_data/types.d.ts" />

// Beispiel-Collection "notes": jeder Benutzer sieht und ändert nur seine eigenen Einträge.
migrate((app) => {
  const own = "@request.auth.id != '' && owner = @request.auth.id"

  const notes = new Collection({
    type: "base",
    name: "notes",
    listRule: own,
    viewRule: own,
    createRule: "@request.auth.id != '' && @request.body.owner = @request.auth.id",
    updateRule: own + " && (@request.body.owner:isset = false || @request.body.owner = @request.auth.id)",
    deleteRule: own,
    fields: [
      { name: "title", type: "text", required: true, max: 200 },
      { name: "done", type: "bool" },
      {
        name: "owner",
        type: "relation",
        required: true,
        collectionId: "_pb_users_auth_",
        maxSelect: 1,
        cascadeDelete: true,
      },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE INDEX idx_notes_owner ON notes (owner)"],
  })

  app.save(notes)
}, (app) => {
  app.delete(app.findCollectionByNameOrId("notes"))
})
