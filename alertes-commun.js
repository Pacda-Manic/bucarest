// Alertes du retour : partagé entre l'appli (bandeau) et l'envoi des notifications (alertes/envoyer.mjs).
// Les heures sont celles de Bucarest, écrites "AAAA-MM-JJTHH:MM".

export const TZ = "Europe/Bucharest";
export const DEFAUTS = { enregRetour: "2027-04-21T19:10", volRetour: "2027-04-22T19:10" };

function offset(date, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(date).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - date.getTime();
}

// "2027-04-22T19:10" (heure de Bucarest) -> Date
export function bucarest(local) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local || "");
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = guess - offset(new Date(guess), TZ);
  t = guess - offset(new Date(t), TZ); // seconde passe pour les changements d'heure
  return new Date(t);
}

const hh = (local) => { const m = /T(\d{2}):(\d{2})/.exec(local || ""); return m ? `${+m[1]}h${m[2]}` : ""; };
const MIN = 60000;

// Toutes les notifications prévues, dans l'ordre.
export function plan(r = {}) {
  const enreg = r.enregRetour || DEFAUTS.enregRetour, vol = r.volRetour || DEFAUTS.volRetour;
  const e = bucarest(enreg), v = bucarest(vol);
  const out = [];
  if (e) [0, 30, 60, 90, 120].forEach((k, i) => out.push({
    id: `enreg-${enreg}-${i}`, at: new Date(e.getTime() + k * MIN), stopKey: "alerteEnregStop",
    title: i === 0 ? "✈️ Enregistrement du vol retour ouvert" : "✈️ Enregistrement retour pas encore fait ?",
    body: "Enregistrez-vous dans l'appli Wizz Air. Quand c'est fait, touchez « C'est fait » dans le carnet pour arrêter ces rappels.",
  }));
  if (v) [150, 120, 90, 60, 30].forEach((k, i) => out.push({
    id: `vol-${vol}-${i}`, at: new Date(v.getTime() - k * MIN), stopKey: "alerteVolStop",
    title: `🛫 Vol retour à ${hh(vol)} : dans ${k >= 60 ? `${Math.floor(k / 60)} h${k % 60 ? " " + (k % 60) : ""}` : `${k} min`}`,
    body: i === 0 ? "Il faut être à l'aéroport 2 h avant. Déjà à l'aéroport ? Touchez « On est à l'aéroport » dans le carnet pour arrêter."
      : "Pas encore à l'aéroport ? Il est temps d'y aller. Déjà sur place ? Arrêtez les rappels dans le carnet.",
  }));
  return out;
}

// Le bandeau à afficher dans l'appli maintenant (ou null).
export function bandeau(r = {}, now = new Date()) {
  const enreg = r.enregRetour || DEFAUTS.enregRetour, vol = r.volRetour || DEFAUTS.volRetour;
  const e = bucarest(enreg), v = bucarest(vol), t = now.getTime();
  if (v && !r.alerteVolStop && t >= v.getTime() - 150 * MIN && t < v.getTime()) {
    const reste = Math.max(0, Math.round((v.getTime() - t) / MIN));
    return { stopKey: "alerteVolStop", bouton: "On est à l'aéroport : arrêter les alertes",
      texte: `🛫 Vol retour à ${hh(vol)} (dans ${reste >= 60 ? `${Math.floor(reste / 60)} h ${String(reste % 60).padStart(2, "0")}` : `${reste} min`}). Il faut être à l'aéroport 2 h avant.` };
  }
  if (e && !r.alerteEnregStop && t >= e.getTime() && t < e.getTime() + 24 * 60 * MIN) {
    return { stopKey: "alerteEnregStop", bouton: "C'est fait : arrêter les rappels",
      texte: "✈️ L'enregistrement du vol retour est ouvert : à faire dans l'appli Wizz Air." };
  }
  return null;
}
