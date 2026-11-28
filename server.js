const express = require("express");
const path = require("node:path");
const { createHandler } = require("./lib/waitlist");
function createApp(handler = createHandler()) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "DENY");
    next();
  });
  app.use(express.json({ limit: "4kb" }));
  app.all("/api/waitlist", handler);
  app.get(["/app", "/app/*"], (req, res) => res.redirect(302, "/#waitlist"));
  // Never serve the repository root: legacy app, databases and scripts stay private.
  app.use(
    express.static(path.join(__dirname, "public-site"), { dotfiles: "deny" }),
  );
  app.use((req, res) =>
    res
      .status(404)
      .type("html")
      .send(
        '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page introuvable — ScanMyFace</title><link rel="stylesheet" href="/assets/site.css"><main class="wrap legal"><h1>Page introuvable.</h1><p><a href="/">Retour à ScanMyFace / Back to the site</a></p></main></html>',
      ),
  );
  app.use((error, req, res, next) =>
    res.status(error.status === 413 ? 413 : 400).json({ ok: false }),
  );
  return app;
}
if (require.main === module)
  createApp().listen(process.env.PORT || 3000, () =>
    console.log("ScanMyFace ready"),
  );
module.exports = { createApp };
