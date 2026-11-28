const { MongoClient } = require("mongodb");
let connection;
async function getCollection() {
  if (!process.env.MONGODB_URI)
    throw new Error("waitlist_storage_unconfigured");
  if (!connection) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    connection = client
      .connect()
      .then(async () => {
        const collection = client
          .db(process.env.MONGODB_DB || "scanmyface")
          .collection("waitlist");
        await collection.createIndex({ email: 1 }, { unique: true });
        await collection.createIndex(
          { expiresAt: 1 },
          { expireAfterSeconds: 0 },
        );
        return collection;
      })
      .catch((error) => {
        connection = undefined;
        throw error;
      });
  }
  return connection;
}
const platforms = new Set(["", "pc", "playstation", "xbox", "switch", "other"]);
function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    email.length > 254 ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
    /[\r\n]/.test(email)
  )
    return null;
  if (
    body.consent !== true ||
    !platforms.has(body.platform ?? "") ||
    !["fr", "en"].includes(body.language)
  )
    return null;
  return { email, platform: body.platform || null, language: body.language };
}
function createHandler(storage = getCollection) {
  return async function waitlist(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ ok: false });
    }
    // Accept only browser requests from the same origin (or API clients without Origin).
    if (req.headers.origin) {
      let host;
      try {
        host = new URL(req.headers.origin).host;
      } catch (_) {
        return res.status(403).json({ ok: false });
      }
      if (host !== req.headers.host) return res.status(403).json({ ok: false });
    }
    if (
      req.headers["content-type"]?.split(";")[0].trim() !== "application/json"
    )
      return res.status(415).json({ ok: false });
    let body = req.body;
    if (typeof body === "string") {
      if (Buffer.byteLength(body) > 4096)
        return res.status(413).json({ ok: false });
      try {
        body = JSON.parse(body);
      } catch (_) {
        return res.status(400).json({ ok: false });
      }
    }
    if (body?.website) return res.status(400).json({ ok: false });
    const data = validate(body);
    if (!data) return res.status(400).json({ ok: false });
    try {
      const collection = await storage();
      const now = new Date();
      try {
        await collection.updateOne(
          { email: data.email },
          {
            $setOnInsert: {
              ...data,
              consentVersion: "2026-11-26",
              consent: true,
              createdAt: now,
              expiresAt: new Date(now.getTime() + 365 * 86400000),
            },
          },
          { upsert: true },
        );
      } catch (error) {
        if (error.code !== 11000) throw error; // Concurrent duplicate: already persisted.
      }
      return res.status(200).json({ ok: true });
    } catch (_) {
      // Never log emails, request bodies, credentials or database error details.
      console.error("Waitlist storage unavailable");
      return res
        .status(503)
        .json({ ok: false, error: "temporarily_unavailable" });
    }
  };
}
module.exports = { createHandler, validate };
