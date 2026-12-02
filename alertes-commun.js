// Alertes des vols (aller et retour) : partagé entre l'appli (bandeau) et l'envoi des notifications (alertes/envoyer.mjs).
// Heures écrites "AAAA-MM-JJTHH:MM" dans le fuseau du départ : France pour l'aller, Bucarest pour le retour.

export const DEFAUTS = {
  enregAller: "2027-04-18T16:25", volAller: "2027-04-19T16:25",
  enregRetour: "2027-04-21T19:10", volRetour: "2027-04-22T19:10",
};

// Les deux trajets. stopEnreg / stopVol : drapeaux partagés « arrêter les rappels ».
export const TRAJETS = [
  { cle: "Aller", nom: "aller", tz: "Europe/Paris", ville: "heure de France", stopEnreg: "alerteEnregAllerStop", stopVol: "alerteVolAllerStop" },
  { cle: "Retour", nom: "retour", tz: "Europe/Bucharest", ville: "heure de Bucarest", stopEnreg: "alerteEnregStop", stopVol: "alerteVolStop" },
];

const MIN = 60000;
const FERMETURE = 180; // l'enregistrement en ligne Wizz Air ferme 3 h avant le décollage

function offset(date, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(date).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - date.getTime();
}

// "2027-04-22T19:10" dans le fuseau tz -> Date
export function aHeure(local, tz) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local || "");
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = guess - offset(new Date(guess), tz);
  t = guess - offset(new Date(t), tz); // seconde passe pour les changements d'heure
  return new Date(t);
}
export const bucarest = (local) => aHeure(local, "Europe/Bucharest");

export const hh = (local) => { const m = /T(\d{2}):(\d{2})/.exec(local || ""); return m ? `${+m[1]}h${m[2]}` : ""; };
export const duree = (min) => min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? " " + String(min % 60).padStart(2, "0") : ""}` : `${min} min`;

export function heures(r, t) {
  const enreg = r["enreg" + t.cle] || DEFAUTS["enreg" + t.cle], vol = r["vol" + t.cle] || DEFAUTS["vol" + t.cle];
  return { enreg, vol, e: aHeure(enreg, t.tz), v: aHeure(vol, t.tz) };
}

// Toutes les notifications prévues, dans l'ordre.
export function plan(r = {}) {
  const out = [];
  for (const t of TRAJETS) {
    const { enreg, vol, e, v } = heures(r, t);
    if (e) {
      [0, 30, 60, 90, 120].forEach((k, i) => out.push({
        id: `enreg${t.cle}-${enreg}-${i}`, at: new Date(e.getTime() + k * MIN), stopKey: t.stopEnreg, vol: v,
        title: i === 0 ? `✈️ Enregistrement du vol ${t.nom} ouvert` : `✈️ Enregistrement ${t.nom} pas encore fait ?`,
        body: `Enregistrez-vous dans l'appli Wizz Air (il ferme 3 h avant le vol). Quand c'est fait, touchez « C'est fait » dans le carnet pour arrêter ces rappels.`,
      }));
      if (v && v.getTime() - (FERMETURE + 60) * MIN > e.getTime() + 120 * MIN) out.push({
        id: `enreg${t.cle}-${enreg}-fin`, at: new Date(v.getTime() - (FERMETURE + 60) * MIN), stopKey: t.stopEnreg, vol: v,
        title: `⚠️ Enregistrement ${t.nom} : il ferme dans 1 h`,
        body: `Dernier rappel : l'enregistrement en ligne ferme 3 h avant le vol de ${hh(vol)}. Sinon, c'est payant au comptoir.`,
      });
    }
    if (v) [150, 120, 90, 60, 30].forEach((k, i) => out.push({
      id: `vol${t.cle}-${vol}-${i}`, at: new Date(v.getTime() - k * MIN), stopKey: t.stopVol, vol: v, volRestant: true,
      title: `🛫 Vol ${t.nom} à ${hh(vol)} : dans ${duree(k)}`,
      body: i === 0 ? "Il faut être à l'aéroport 2 h avant. Déjà à l'aéroport ? Touchez « On est à l'aéroport » dans le carnet pour arrêter."
        : "Pas encore à l'aéroport ? Il est temps d'y aller. Déjà sur place ? Arrêtez les rappels dans le carnet.",
    }));
  }
  return out.sort((a, b) => a.at - b.at);
}

// Le bandeau à afficher dans l'appli maintenant (ou null). Le vol passe avant l'enregistrement.
export function bandeau(r = {}, now = new Date()) {
  const n = now.getTime();
  for (const t of TRAJETS) {
    const { vol, v } = heures(r, t);
    if (v && !r[t.stopVol] && n >= v.getTime() - 150 * MIN && n < v.getTime()) {
      const reste = Math.max(0, Math.round((v.getTime() - n) / MIN));
      return { stopKey: t.stopVol, bouton: "On est à l'aéroport : arrêter les alertes",
        texte: `🛫 Vol ${t.nom} à ${hh(vol)} (dans ${duree(reste)}). Il faut être à l'aéroport 2 h avant.` };
    }
  }
  for (const t of TRAJETS) {
    const { e, v } = heures(r, t);
    const fin = v ? v.getTime() - FERMETURE * MIN : e && e.getTime() + 21 * 60 * MIN;
    if (e && !r[t.stopEnreg] && n >= e.getTime() && n < fin) {
      return { stopKey: t.stopEnreg, bouton: "C'est fait : arrêter les rappels",
        texte: `✈️ L'enregistrement du vol ${t.nom} est ouvert (il ferme 3 h avant le vol) : à faire dans l'appli Wizz Air.` };
    }
  }
  return null;
}
