// Envoie les notifications du retour aux téléphones inscrits. Lancé toutes les 10 min par GitHub (fin avril).
// Secrets : FAMILLE_CODE (le code famille) et VAPID_PRIVATE (clé privée des notifications).
// Options : --essai (notification d'essai à tous), --simuler=2027-04-22T14:15:00Z (calcule sans rien envoyer).
import webpush from "web-push";
import { plan, bucarest, DEFAUTS } from "../alertes-commun.js";

const PROJET = "bucarest-famille-w3hpl";
const API_KEY = "AIzaSyAovGR0H7tYzky5yE1Z1863ZQMmlIoTATA";
const VAPID_PUBLIC = "BCWyEX79kdWJyFaIbwSwrvl4lWWdpz0wjwMEdGfJdeeJnLfLcYzUil1UYwu7wNYWiiSTZoUXGNg_wGo4ak9Ese4";
const CODE = (process.env.FAMILLE_CODE || "").trim();
const essai = process.argv.includes("--essai");
const sim = (process.argv.find((a) => a.startsWith("--simuler=")) || "").split("=")[1];
if (!CODE) { console.error("FAMILLE_CODE manquant"); process.exit(1); }

const base = `https://firestore.googleapis.com/v1/projects/${PROJET}/databases/(default)/documents/familles/${CODE}`;
const val = (v) => v == null ? null : "stringValue" in v ? v.stringValue : "booleanValue" in v ? v.booleanValue
  : "integerValue" in v ? Number(v.integerValue) : "doubleValue" in v ? v.doubleValue : "nullValue" in v ? null : undefined;
const fields = (doc) => Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, val(v)]));

async function get(path) {
  const r = await fetch(`${base}/${path}?key=${API_KEY}`, { signal: AbortSignal.timeout(15000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${path} : ${r.status} ${await r.text()}`);
  return r.json();
}
async function list(coll) {
  const out = []; let token = "";
  do {
    const r = await fetch(`${base}/${coll}?key=${API_KEY}&pageSize=100${token ? "&pageToken=" + token : ""}`, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`${coll} : ${r.status} ${await r.text()}`);
    const j = await r.json();
    for (const d of j.documents || []) out.push({ id: d.name.split("/").pop(), ...fields(d) });
    token = j.nextPageToken || "";
  } while (token);
  return out;
}
async function put(path, obj) {
  const f = Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === "number" ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) }]));
  const r = await fetch(`${base}/${path}?key=${API_KEY}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: f }), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${path} : ${r.status} ${await r.text()}`);
}
async function del(path) { try { await fetch(`${base}/${path}?key=${API_KEY}`, { method: "DELETE", signal: AbortSignal.timeout(15000) }); } catch (e) { console.log("suppression impossible", path, e.message); } }

async function envoyer(abonnes, msg) {
  let ok = 0;
  for (const a of abonnes) {
    try {
      await webpush.sendNotification({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, JSON.stringify(msg), { TTL: 1800, urgency: "high", timeout: 15000 });
      ok++;
    } catch (e) {
      console.log(`échec ${a.appareil || ""} ${a.id} : ${e.statusCode || e.message}`);
      if (e.statusCode === 404 || e.statusCode === 410) await del(`abonnes/${a.id}`); // téléphone désinscrit
    }
  }
  console.log(`« ${msg.title} » envoyée à ${ok}/${abonnes.length} téléphone(s)`);
  return ok;
}

const now = sim ? new Date(sim) : new Date();
const reglages = fields((await get("reglages/general")) || {});
const abonnes = await list("abonnes");
console.log(`${now.toISOString()} — ${abonnes.length} téléphone(s) inscrit(s)`);

if (!sim) webpush.setVapidDetails("https://github.com/Pacda-Manic/bucarest", VAPID_PUBLIC, (process.env.VAPID_PRIVATE || "").trim());

if (essai) {
  await envoyer(abonnes, { title: "Bucarest en famille", body: "Essai : les alertes du retour arriveront bien sur ce téléphone.", tag: "essai" });
  process.exit(0);
}

// GitHub lance souvent la tâche en retard : on garde une alerte 29 min (moins que l'écart de 30 min entre deux).
const vol = bucarest(reglages.volRetour || DEFAUTS.volRetour);
for (const a of plan(reglages)) {
  try {
    const retard = now - a.at;
    if (retard < 0 || retard > 29 * 60000) continue; // pas encore l'heure, ou remplacée par la suivante
    if (reglages[a.stopKey]) { console.log(`${a.id} : arrêtée par la famille`); continue; }
    const sid = a.id.replace(/[^A-Za-z0-9-]/g, "_");
    if (await get(`alertes/${sid}`)) continue; // déjà envoyée
    let title = a.title;
    if (a.stopKey === "alerteVolStop" && vol && retard > 3 * 60000) { // le titre dit le vrai temps restant
      const reste = Math.max(0, Math.round((vol - now) / 60000));
      title = title.replace(/dans .*$/, `dans ${reste >= 60 ? `${Math.floor(reste / 60)} h ${String(reste % 60).padStart(2, "0")}` : `${reste} min`}`);
    }
    if (sim) { console.log(`[simulation] enverrait : ${title}`); continue; }
    const ok = await envoyer(abonnes, { title, body: a.body, tag: a.stopKey });
    if (ok > 0) await put(`alertes/${sid}`, { envoye: now.toISOString(), titre: title }); // sinon on réessaie au passage suivant
  } catch (e) { console.log(`${a.id} : erreur ${e.message}`); }
}
