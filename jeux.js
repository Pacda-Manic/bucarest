// Les jeux du mode vampire : le Killer des vampires (au restaurant) et la chasse aux chauves-souris (dans la rue).
// Tout est rangé dans la base de la famille : collection « jeu » (joueurs, partie, morsures, palmarès) et « chasse ».
// Qui est qui : chaque téléphone retient seulement l'identifiant de son joueur (localStorage), rien de personnel.

import { Q, THEMES } from "./quiz.js";

let C = null; // { S, store(), esc, toast, uid, openDialog, render, edit() }
export function initJeux(ctx) {
  C = ctx;
  const h = setInterval(tickQuiz, 250); if (h && h.unref) h.unref(); // le minuteur du quiz (unref : pour les essais dans Node)
}

const MOI_KEY = "bucarest-moi";
export const moi = () => localStorage.getItem(MOI_KEY) || "";
let onglet = localStorage.getItem("bucarest-jeu-onglet") || "killer";
let voirJusqua = 0; // la cible et la mission ne s'affichent que quelques secondes
const vus = new Set(); // morsures déjà signalées par une vibration

export const MISSIONS = [
  "Fais dire le mot « ail » à ta cible.",
  "Fais goûter quelque chose de ton assiette à ta cible.",
  "Fais regarder ta cible derrière elle.",
  "Fais-toi prêter le téléphone de ta cible.",
  "Fais dire « Dracula » à ta cible.",
  "Fais trinquer ta cible avec toi.",
  "Fais-toi passer le sel ou le poivre par ta cible.",
  "Fais dire « oui » trois fois de suite à ta cible.",
  "Fais rire ta cible.",
  "Fais compter ta cible jusqu'à 5 à voix haute.",
  "Fais-toi taper dans la main par ta cible.",
  "Fais lever ta cible de sa chaise.",
  "Fais dire « chauve-souris » à ta cible.",
  "Fais-toi donner l'heure par ta cible.",
  "Fais-toi prendre en photo par ta cible.",
  "Fais lire quelque chose à voix haute à ta cible (menu, panneau…).",
  "Fais dire le mot « sang » à ta cible.",
  "Fais enlever ou remettre sa veste à ta cible.",
  "Fais-toi faire un câlin par ta cible.",
  "Fais dire « quoi ? » à ta cible.",
  "Fais dire un mot en roumain à ta cible (« mulțumesc », « bună »…).",
  "Fais fredonner ou chanter ta cible.",
  "Fais faire un clin d'œil à ta cible.",
  "Fais-toi donner un objet par ta cible (serviette, ticket, stylo…).",
  "Fais dire le mot « nuit » à ta cible.",
  "Fais regarder sous la table à ta cible.",
  "Fais dire à ta cible ce qu'elle a préféré aujourd'hui.",
  "Fais montrer quelque chose du doigt à ta cible.",
  "Fais prononcer ton prénom à ta cible.",
  "Fais dire « château » à ta cible.",
];

const CHASSE = [
  "Le buste de Vlad Țepeș (Curtea Veche)",
  "Un dragon ou une gargouille sculptés",
  "Un vieux tram",
  "Une porte en fer forgé",
  "Des fresques peintes dehors, sur une église",
  "Quelqu'un habillé tout en noir",
  "Une chauve-souris dessinée (enseigne, souvenir, tag)",
  "Un drapeau roumain",
  "Une boutique de souvenirs Dracula",
  "Une plaque de rue avec un « ț » ou un « ș »",
  "Un balcon fleuri",
  "Un pigeon sur une statue",
  "Une voiture Dacia",
  "Des covrigi (bretzels roumains) en vitrine",
  "Un chat à une fenêtre ou dans une cour",
  "Une horloge dans la rue",
  "Une croix orthodoxe",
  "Une enseigne lumineuse",
  "Une tour ou un clocher",
  "Un costume ou une cape de vampire",
];

/* ---------- Données ---------- */
const jeu = () => C.S.jeu || [];
const joueurs = () => jeu().filter((d) => d.type === "joueur").sort((a, b) => (a.cree || 0) - (b.cree || 0));
const nom = (id) => (jeu().find((d) => d.id === id) || {}).prenom || "?";
const partie = () => jeu().find((d) => d.id === "partie");
const palmares = () => jeu().filter((d) => d.type === "victoire").sort((a, b) => (a.at || 0) - (b.at || 0));
const morsures = () => jeu().filter((d) => d.type === "morsure");
const enCours = (p) => p && p.etat === "encours" && Array.isArray(p.ordre);
const vivants = (p) => p.ordre.filter((id) => !(p.morts || []).includes(id));
function cibleDe(p, id) {
  const i = p.ordre.indexOf(id), n = p.ordre.length;
  if (i < 0) return null;
  for (let k = 1; k < n; k++) { const c = p.ordre[(i + k) % n]; if (!(p.morts || []).includes(c)) return c; }
  return null;
}
function nouvelleMission(p) {
  const prises = new Set([...Object.values(p.missions || {}), ...(p.journal || []).map((j) => j.mission)]);
  const libres = MISSIONS.filter((m) => !prises.has(m));
  const l = libres.length ? libres : MISSIONS;
  return l[Math.floor(Math.random() * l.length)];
}
const melange = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Écran « Jeux » ---------- */
export function vJeux() {
  const { esc } = C;
  const m = moi(), connu = joueurs().some((j) => j.id === m);
  const qui = connu
    ? `<p class="lead">Tu joues : <b>${esc(nom(m))}</b> · <button class="btn small" type="button" data-act="jeu-quitter">Ce n'est pas moi</button></p>`
    : `<div class="card" style="margin-bottom:16px"><h3>Qui es-tu ?</h3>
        ${joueurs().length ? `<div class="row">${joueurs().map((j) => `<button class="btn" type="button" data-act="jeu-moi" data-id="${esc(j.id)}">${esc(j.prenom)}</button>`).join("")}</div>` : ""}
        <form class="inline" data-form="jeu-joueur" style="margin-top:10px;border:0;padding:0"><label class="f"><span>Pas dans la liste ? Ton prénom</span><input name="prenom" required maxlength="20" autocomplete="off"></label><button class="btn primary" type="submit">C'est moi</button></form>
        <p class="hint" style="margin-top:8px">Seul le prénom est enregistré.</p></div>`;
  const seg = `<div class="seg" role="group" style="margin-bottom:16px"><button type="button" data-act="jeu-onglet" data-id="killer" aria-pressed="${onglet === "killer"}">🩸 Killer</button><button type="button" data-act="jeu-onglet" data-id="chasse" aria-pressed="${onglet === "chasse"}">🦇 Chasse</button><button type="button" data-act="jeu-onglet" data-id="quiz" aria-pressed="${onglet === "quiz"}">❓ Quiz</button></div>`;
  return `<section class="band sec jeux"><div class="wrap" style="max-width:720px">
    <h2>Les jeux du Comte</h2>${qui}${seg}${onglet === "chasse" ? vChasse() : onglet === "quiz" ? vQuiz() : vKiller()}
    ${C.edit() && joueurs().length ? `<h3 class="g">Joueurs</h3><div class="row">${joueurs().map((j) => `<button class="btn small danger" type="button" data-act="jeu-suppr-joueur" data-id="${esc(j.id)}">✕ ${esc(j.prenom)}</button>`).join("")}</div>` : ""}
  </div></section>`;
}

function vKiller() {
  const { esc } = C;
  const p = partie(), m = moi();
  const journal = (p) => (p.journal || []).length ? `<h3 class="g">Les morsures</h3><ul class="journal">${[...p.journal].reverse().map((j) => `<li>🦇 <b>${esc(nom(j.par))}</b> a mordu <b>${esc(nom(j.victime))}</b><span class="sub">${esc(j.mission)}</span></li>`).join("")}</ul>` : "";
  const pal = palmares().length ? `<h3 class="g">Les Comtes Dracula du voyage</h3><ul class="journal">${[...palmares()].reverse().map((g) => `<li>🏆 <b>${esc(g.prenom)}</b><span class="sub">${esc(new Date(g.at).toLocaleString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }))}</span></li>`).join("")}</ul>` : "";
  const regles = `<p class="hint">Chacun reçoit en secret une <b>cible</b> et une <b>mission</b>. Mission réussie : touche « Mordu ! », ta victime confirme sur son téléphone, puis tu récupères sa cible avec une nouvelle mission. Le dernier debout devient le Comte Dracula de la soirée.</p>`;

  if (!enCours(p)) {
    const js = joueurs();
    return `${p && p.etat === "fini" && p.gagnant ? `<div class="card gagnant"><h3>🏆 ${esc(nom(p.gagnant))} est le Comte Dracula de la soirée !</h3></div>` : ""}
      ${regles}
      ${js.length >= 2 ? `<form class="inline" data-form="killer-start" style="margin-top:12px"><span class="hint">Qui joue ?</span>
        ${js.map((j) => `<label class="check-line"><input type="checkbox" name="j-${esc(j.id)}" checked> ${esc(j.prenom)}</label>`).join("")}
        <button class="btn primary" type="submit">Lancer la partie</button></form>`
        : `<p class="empty" style="margin-top:12px">Il faut au moins 2 joueurs : chacun choisit son prénom sur son téléphone.</p>`}
      ${p && p.etat === "fini" ? journal(p) : ""}${pal}`;
  }

  const vv = vivants(p);
  const liste = `<p class="hint" style="margin-top:14px">Encore debout : ${vv.map((id) => `<b>${esc(nom(id))}</b>`).join(", ")}</p>`;
  const stop = `<p style="margin-top:18px"><button class="btn small danger" type="button" data-act="killer-stop">Arrêter la partie</button></p>`;
  if (!p.ordre.includes(m)) return `<p class="lead">Une partie est en cours sans toi.</p>${liste}${journal(p)}${stop}`;
  if (!vv.includes(m)) {
    const j = (p.journal || []).find((x) => x.victime === m);
    return `<div class="card mort"><h3>☠️ Tu as été mordu(e)${j ? ` par ${esc(nom(j.par))}` : ""}.</h3><p>Tu peux regarder la fin… sans rien dire !</p></div>${liste}${journal(p)}${stop}`;
  }
  const cible = cibleDe(p, m), mission = (p.missions || {})[m] || "";
  const visible = Date.now() < voirJusqua;
  const mien = morsures().find((x) => x.par === m);
  const attente = mien ? (mien.refusee
    ? `<div class="card"><p>❌ <b>${esc(nom(mien.victime))}</b> conteste la morsure. Ta mission continue.</p><div class="row"><button class="btn small" type="button" data-act="killer-vu" data-id="${esc(mien.id)}">D'accord</button></div></div>`
    : `<div class="card"><p>⏳ En attente : <b>${esc(nom(mien.victime))}</b> doit confirmer sur son téléphone…</p><div class="row"><button class="btn small" type="button" data-act="killer-vu" data-id="${esc(mien.id)}">Annuler</button></div></div>`) : "";
  return `<div class="card secret">${visible
      ? `<p>Ta cible : <b class="gros">${esc(nom(cible))}</b></p><p>Ta mission : <b>${esc(mission)}</b></p>`
      : `<p>Ta cible et ta mission sont cachées. Regarde-les en douce !</p>`}
      <div class="row"><button class="btn" type="button" data-act="killer-voir">${visible ? "Cacher" : "👁 Voir (5 secondes)"}</button>
      ${!(p.changes || {})[m] ? `<button class="btn small" type="button" data-act="killer-changer">Changer de mission (1 fois)</button>` : ""}</div></div>
    ${attente || `<p style="margin-top:12px"><button class="btn primary mordre" type="button" data-act="killer-mordre">🩸 Mordu ! Mission réussie</button></p>`}
    ${liste}${journal(p)}${stop}`;
}

function vChasse() {
  const { esc } = C;
  const items = [...(C.S.chasse || [])].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  const m = moi(), edit = C.edit();
  const scores = {};
  for (const x of items) if (x.par) scores[x.par] = (scores[x.par] || 0) + 1;
  const classement = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const medailles = ["🥇", "🥈", "🥉"];
  return `<p class="hint">Le premier qui repère une chose la touche : un point pour lui. Tout le monde voit le score.</p>
    ${classement.length ? `<div class="card" style="margin:12px 0"><h3>Classement</h3><table>${classement.map(([id, n], i) => `<tr><td>${medailles[i] || ""} ${esc(nom(id))}</td><td class="n">${n} chauve${n > 1 ? "s" : ""}-souris</td></tr>`).join("")}</table></div>` : ""}
    <ul class="chasse">${items.map((x) => `<li class="${x.par ? "trouve" : ""}${x.par && x.par === m ? " mien" : ""}">
      <button type="button" data-act="chasse" data-id="${esc(x.id)}"><span class="txt">${esc(x.texte)}</span>${x.par ? `<span class="qui">🦇 ${esc(nom(x.par))}</span>` : ""}</button>
      ${edit ? `<button class="btn small" type="button" data-act="chasse-edit" data-id="${esc(x.id)}" aria-label="Modifier">✏️</button>` : ""}</li>`).join("")}</ul>
    ${edit ? `<form class="inline" data-form="chasse-add" style="margin-top:12px"><label class="f"><span>Ajouter une chose à repérer</span><input name="texte" required></label><button class="btn primary" type="submit">Ajouter</button></form>` : ""}
    ${classement.length ? `<p style="margin-top:16px"><button class="btn small" type="button" data-act="chasse-reset">Tout recommencer</button></p>` : ""}`;
}

/* ---------- Quiz du Comte : chacun répond sur son téléphone ---------- */
// Document jeu/quiz : { type, etat encours|fini|annulee, joueurs, theme, qs (numéros des questions), i (question en cours),
// opts (réponses mélangées de la question en cours), revele, reponses { i: { joueur: réponse } }, scores { joueur: points } }.
// Toutes les écritures passent par des transactions : deux téléphones qui touchent en même temps ne s'écrasent pas.
const quiz = () => jeu().find((d) => d.id === "quiz");
const quizEnCours = (z) => !!z && z.etat === "encours" && Array.isArray(z.joueurs) && Array.isArray(z.qs) && Array.isArray(z.opts)
  && Number.isInteger(z.i) && !!Q[z.qs[z.i]];
const repsDe = (z, i = z.i) => (z.reponses || {})[i] || {};
const optsDe = (n) => melange([Q[n].r, ...Q[n].f]);
function points(z, reps) {
  const s = { ...(z.scores || {}) }, bonne = Q[z.qs[z.i]].r;
  for (const id of z.joueurs) s[id] = (s[id] || 0) + (reps[id] === bonne ? 1 : 0);
  return s;
}
let quizCalme = 0; // juste après un changement d'écran (nouvelle question, réponse révélée), un tap ne doit pas répondre par erreur
let quizVu = "";
// Chaque téléphone compte le temps depuis le moment où IL voit la question (les horloges des téléphones peuvent être décalées).
const vusQ = new Map();
function resteQuiz(z) {
  if (!z.duree) return Infinity; // partie lancée avant le minuteur
  const cle = `${z.debut}-${z.i}`;
  if (!vusQ.has(cle)) vusQ.set(cle, Date.now());
  return vusQ.get(cle) + z.duree * 1000 - Date.now();
}

// Minuteur : on met à jour seulement le chiffre et la barre (redessiner l'écran ferait rater des taps).
// Temps écoulé : le premier téléphone ouvert révèle la réponse pour tout le monde (transaction, une seule fois).
let revelDemande = "", vibre5 = "";
function tickQuiz() {
  if (!C || typeof document === "undefined") return;
  const z = quiz();
  if (!quizEnCours(z) || z.revele || !z.duree) return;
  const reste = resteQuiz(z), cle = `${z.debut}-${z.i}`, m = moi();
  try {
    const el = document.querySelector(".quiz-chrono"), t = el && el.querySelector(".t"), b = el && el.querySelector("i");
    if (t) t.textContent = Math.max(0, Math.ceil(reste / 1000));
    if (b) b.style.width = Math.max(0, Math.min(100, reste / (z.duree * 10))) + "%";
    if (el) el.classList.toggle("urgent", reste <= 5000);
    if (reste <= 0) document.querySelectorAll(".quiz-opt").forEach((x) => (x.disabled = true));
  } catch {} // l'affichage ne doit jamais empêcher la révélation
  if (reste > 0 && reste <= 5000 && vibre5 !== cle && z.joueurs.includes(m) && repsDe(z)[m] == null) { vibre5 = cle; try { navigator.vibrate && navigator.vibrate(200); } catch {} }
  if (reste <= 0 && revelDemande !== cle && document.visibilityState !== "hidden") {
    revelDemande = cle;
    const essai = C.store().update("jeu", "quiz", (p) => (quizEnCours(p) && !p.revele && p.i === z.i && p.debut === z.debut ? { revele: true, scores: points(p, repsDe(p)) } : null));
    // Pas de réseau, ou transaction qui ne répond pas : on réessaiera.
    Promise.race([essai, new Promise((_, non) => setTimeout(() => non(new Error("délai")), 8000))])
      .catch(() => setTimeout(() => { if (revelDemande === cle) revelDemande = ""; }, 3000));
  }
}

function classementQuiz(z) {
  const { esc } = C;
  const rang = z.joueurs.map((id) => [id, (z.scores || {})[id] || 0]).sort((a, b) => b[1] - a[1]);
  if (!rang.length) return "";
  const max = rang[0][1], gagnants = rang.filter(([, s]) => s === max).map(([id]) => esc(nom(id)));
  const liste = (a) => (a.length > 1 ? a.slice(0, -1).join(", ") + " et " + a[a.length - 1] : a[0]);
  const medaille = (s) => ["🥇", "🥈", "🥉"][rang.filter(([, o]) => o > s).length] || "";
  return `<div class="card gagnant"><h3>🏆 ${rang.length === 1 ? `${gagnants[0]} : ${max} sur ${z.qs.length}` : gagnants.length > 1 ? `Égalité : ${liste(gagnants)} !` : `${gagnants[0]} est le Comte du quiz !`}</h3>
    <table>${rang.map(([id, s]) => `<tr><td>${medaille(s)} ${esc(nom(id))}</td><td class="n">${s} / ${z.qs.length}</td></tr>`).join("")}</table></div>`;
}

function vQuiz() {
  const { esc } = C;
  const z = quiz(), m = moi();
  if (!quizEnCours(z)) {
    const js = joueurs();
    return `${z && z.etat === "fini" ? classementQuiz(z) : ""}
      <p class="hint">Chacun répond sur son téléphone. Quand tout le monde a répondu, la bonne réponse s'affiche chez tout le monde.</p>
      ${js.length ? `<form class="inline" data-form="quiz-start" style="margin-top:12px"><span class="hint">Qui joue ?</span>
        ${js.map((j) => `<label class="check-line"><input type="checkbox" name="j-${esc(j.id)}" checked> ${esc(j.prenom)}</label>`).join("")}
        <div class="f2"><label class="f"><span>Thème</span><select name="theme">${Object.entries(THEMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
        <label class="f"><span>Nombre de questions</span><select name="nb"><option>10</option><option selected>15</option><option>20</option></select></label></div>
        <label class="f"><span>Temps pour répondre</span><select name="duree"><option value="15">15 secondes</option><option value="20" selected>20 secondes</option><option value="30">30 secondes</option></select></label>
        <button class="btn primary" type="submit">❓ Lancer le quiz</button></form>`
        : `<p class="empty" style="margin-top:12px">Chacun choisit d'abord son prénom en haut, sur son téléphone.</p>`}`;
  }
  const vu = `${z.debut}-${z.i}-${!!z.revele}`;
  if (vu !== quizVu) { if (quizVu) quizCalme = Math.max(quizCalme, Date.now() + 700); quizVu = vu; }
  const q = Q[z.qs[z.i]], reps = repsDe(z), mien = reps[m], joue = z.joueurs.includes(m);
  const scores = `<div class="quiz-scores">${z.joueurs.map((id) => `<span class="${id === m ? "tour" : ""}">${esc(nom(id))} <b>${(z.scores || {})[id] || 0}</b>${!z.revele && reps[id] != null ? " ✓" : ""}</span>`).join("")}</div>`;
  const reste = resteQuiz(z);
  const btns = z.opts.map((o, k) => {
    const cls = z.revele ? (o === q.r ? " bon" : o === mien ? " faux" : "") : o === mien ? " choisi" : "";
    return `<button class="btn quiz-opt${cls}" type="button" data-act="quiz-rep" data-id="${k}" data-q="${z.i}"${z.revele || mien != null || !joue || reste <= 0 ? " disabled" : ""}>${esc(o)}</button>`;
  }).join("");
  const attente = z.joueurs.filter((id) => reps[id] == null);
  const chrono = !z.revele && reste !== Infinity
    ? `<div class="quiz-chrono${reste <= 5000 ? " urgent" : ""}"><b class="t">${Math.max(0, Math.ceil(reste / 1000))}</b><span class="barre"><i style="width:${Math.max(0, Math.min(100, reste / (z.duree * 10)))}%"></i></span></div>` : "";
  const bas = !z.revele
    ? `<p class="hint" style="margin-top:12px">${!joue ? "Tu regardes : tu ne joues pas cette partie. " : mien != null ? "✅ Réponse envoyée. " : ""}${attente.length ? `On attend : ${attente.map((id) => `<b>${esc(nom(id))}</b>`).join(", ")}.` : ""}</p>
       ${attente.length ? `<button class="btn small" type="button" data-act="quiz-reveler" data-q="${z.i}">Révéler sans attendre</button>` : ""}`
    : `<div class="quiz-res"><p><b>${mien == null ? `La réponse : ${esc(q.r)}` : mien === q.r ? "✅ Bravo !" : `❌ C'était : ${esc(q.r)}`}</b></p>
       <ul class="journal">${z.joueurs.map((id) => `<li>${reps[id] === q.r ? "✅" : reps[id] != null ? "❌" : "💤"} <b>${esc(nom(id))}</b>${reps[id] != null && reps[id] !== q.r ? `<span class="sub">${esc(reps[id])}</span>` : ""}</li>`).join("")}</ul>
       ${q.i ? `<p>${esc(q.i)}</p>` : ""}
       <button class="btn primary" type="button" data-act="quiz-suivant" data-q="${z.i}">${z.i + 1 >= z.qs.length ? "Voir le résultat" : "Question suivante →"}</button></div>`;
  return `${scores}
    <div class="card quiz"><p class="hint">Question ${z.i + 1} sur ${z.qs.length} · ${q.t === "m" ? THEMES.m : THEMES.v}</p>
      ${chrono}<h3>${esc(q.q)}</h3><div class="quiz-opts">${btns}</div>${bas}</div>
    <p style="margin-top:16px"><button class="btn small danger" type="button" data-act="quiz-stop">Arrêter le quiz</button></p>`;
}

function actQuiz(act, a) {
  const st = C.store(), m = moi(), qi = Number(a.dataset.q);
  const reseau = () => C.toast("Pas de réseau : réessaie dans un instant");
  if (act === "quiz-rep") {
    if (Date.now() < quizCalme) return true;
    const k = Number(a.dataset.id);
    st.update("jeu", "quiz", (p) => {
      if (!quizEnCours(p) || p.i !== qi || p.revele || !p.joueurs.includes(m)) return null; // déjà révélée : trop tard
      const reps = repsDe(p, qi), o = p.opts[k];
      if (reps[m] != null || o == null) return null;
      const n = { ...reps, [m]: o };
      const patch = { reponses: { ...(p.reponses || {}), [qi]: n } };
      if (p.joueurs.every((id) => n[id] != null)) Object.assign(patch, { revele: true, scores: points(p, n) }); // le dernier qui répond révèle
      return patch;
    }).then((ok) => { if (ok) try { navigator.vibrate && navigator.vibrate(60); } catch {} }).catch(reseau);
  } else if (act === "quiz-reveler") {
    if (!confirm("Montrer la réponse sans attendre les autres ?")) return true;
    st.update("jeu", "quiz", (p) => (quizEnCours(p) && p.i === qi && !p.revele ? { revele: true, scores: points(p, repsDe(p, qi)) } : null)).catch(reseau);
  } else if (act === "quiz-suivant") {
    quizCalme = Date.now() + 700;
    st.update("jeu", "quiz", (p) => {
      if (!quizEnCours(p) || p.i !== qi || !p.revele) return null; // un autre téléphone est déjà passé à la suite
      return qi + 1 >= p.qs.length ? { etat: "fini", fin: Date.now() } : { i: qi + 1, revele: false, opts: optsDe(p.qs[qi + 1]) };
    }).then(() => scrollTo(0, 0)).catch(reseau);
  } else if (act === "quiz-stop") {
    if (confirm("Arrêter le quiz pour tout le monde ?")) st.update("jeu", "quiz", (p) => (quizEnCours(p) ? { etat: "annulee" } : null)).catch(reseau);
  } else return false;
  return true;
}

/* ---------- La morsure, en plein écran sur le téléphone de la victime ---------- */
export function overlayJeu() {
  const { esc } = C;
  const m = moi(), p = partie();
  if (!m || !enCours(p)) return "";
  const x = morsures().find((d) => d.victime === m && !d.refusee && cibleDe(p, d.par) === m);
  if (!x) return "";
  if (!vus.has(x.id)) { vus.add(x.id); try { navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 600]); } catch {} }
  return `<div class="morsure" role="alertdialog" aria-label="Morsure"><div>
    <p class="bats" aria-hidden="true">🦇 🦇 🦇</p>
    <h2>${esc(nom(x.par))} t'a mordu(e) !</h2>
    <p>Sa mission : « ${esc(x.mission)} »</p>
    <p>C'est vrai ?</p>
    <div class="row" style="justify-content:center"><button class="btn" type="button" data-act="killer-oui" data-id="${esc(x.id)}">😱 Oui, je me suis fait avoir</button>
    <button class="btn" type="button" data-act="killer-non" data-id="${esc(x.id)}">Non, c'est faux</button></div></div></div>`;
}

/* ---------- Clics ---------- */
export function actJeu(act, a) {
  const st = C.store(), id = a.dataset.id, m = moi();
  if (act === "jeu-onglet") { onglet = id; localStorage.setItem("bucarest-jeu-onglet", id); C.render(); }
  else if (act === "jeu-moi") { localStorage.setItem(MOI_KEY, id); C.render(); }
  else if (act === "jeu-quitter") { localStorage.removeItem(MOI_KEY); C.render(); }
  else if (act === "jeu-suppr-joueur") {
    const p = partie();
    const z = quiz();
    if ((enCours(p) && p.ordre.includes(id)) || (quizEnCours(z) && z.joueurs.includes(id))) C.toast("Impossible pendant une partie : arrêtez-la d'abord");
    else if (confirm(`Retirer ${nom(id)} des joueurs ?`)) st.del("jeu", id);
  }
  else if (act === "killer-voir") {
    voirJusqua = Date.now() < voirJusqua ? 0 : Date.now() + 5000;
    C.render(); if (voirJusqua) setTimeout(C.render, 5100);
  } else if (act === "killer-changer") {
    st.update("jeu", "partie", (p) => (enCours(p) && !(p.changes || {})[m] ? { missions: { ...p.missions, [m]: nouvelleMission(p) }, changes: { ...(p.changes || {}), [m]: true } } : null))
      .then((ok) => { if (ok) { voirJusqua = Date.now() + 5000; setTimeout(C.render, 5100); C.render(); C.toast("Nouvelle mission"); } })
      .catch(() => C.toast("Pas de réseau : réessaie dans un instant"));
  } else if (act === "killer-mordre") {
    const p = partie(); if (!enCours(p)) return true;
    const cible = cibleDe(p, m), mission = (p.missions || {})[m];
    if (!cible) return true;
    if (!confirm(`Tu as réussi ta mission sur ${nom(cible)} ?\n« ${mission} »`)) return true;
    st.put("jeu", "m-" + cible, { type: "morsure", par: m, victime: cible, mission, at: Date.now() });
    C.toast(`🦇 ${nom(cible)} doit confirmer…`);
  } else if (act === "killer-vu") st.del("jeu", id);
  else if (act === "killer-non") {
    st.update("jeu", id, (x) => (x ? { refusee: true } : null)).then(() => C.toast("Morsure contestée")).catch(() => C.toast("Pas de réseau : réessaie dans un instant"));
  }
  else if (act === "killer-oui") confirmerMorsure(id);
  else if (act === "killer-stop") {
    if (!confirm("Arrêter la partie pour tout le monde ?")) return true;
    st.patch("jeu", "partie", { etat: "annulee" }); morsures().forEach((x) => st.del("jeu", x.id));
  } else if (act === "chasse") chasse(id);
  else if (act === "chasse-edit") editChasse(id);
  else if (act === "chasse-reset") { if (confirm("Remettre la chasse à zéro pour tout le monde ?")) (C.S.chasse || []).filter((x) => x.par).forEach((x) => st.patch("chasse", x.id, { par: null, at: null })); }
  else if (actQuiz(act, a)) C.render();
  else return false;
  return true;
}

function confirmerMorsure(id) {
  const st = C.store(), x = jeu().find((d) => d.id === id);
  if (!x) return;
  let fin = false;
  // Transaction : si deux victimes confirment en même temps, aucune morsure ne se perd.
  st.update("jeu", "partie", (p) => {
    fin = false;
    if (!enCours(p) || (p.morts || []).includes(x.victime) || (p.morts || []).includes(x.par) || cibleDe(p, x.par) !== x.victime) return null;
    const morts = [...(p.morts || []), x.victime];
    const patch = { morts, journal: [...(p.journal || []), { par: x.par, victime: x.victime, mission: x.mission, at: Date.now() }] };
    if (p.ordre.filter((j) => !morts.includes(j)).length <= 1) { Object.assign(patch, { etat: "fini", gagnant: x.par, fin: Date.now() }); fin = true; }
    else patch.missions = { ...p.missions, [x.par]: nouvelleMission({ ...p, journal: patch.journal }) };
    return patch;
  }).then((ok) => {
    st.del("jeu", id);
    if (!ok) C.toast("Cette morsure n'est plus valable");
    else if (fin) st.put("jeu", "v-" + C.uid(), { type: "victoire", par: x.par, prenom: nom(x.par), at: Date.now() });
  }).catch(() => C.toast("Pas de réseau : réessaie dans un instant"));
}

function chasse(id) {
  const st = C.store(), m = moi(), x = (C.S.chasse || []).find((c) => c.id === id);
  if (!x) return;
  if (!joueurs().some((j) => j.id === m)) { C.toast("Choisis d'abord ton prénom, en haut"); return; }
  if (x.par === m) { if (confirm("Annuler ton point ?")) st.update("chasse", id, (d) => (d && d.par === m ? { par: null, at: null } : null)).catch(() => C.toast("Pas de réseau : réessaie")); return; }
  if (x.par) { C.toast(`Déjà repéré par ${nom(x.par)}`); return; }
  // Transaction : le premier qui touche gagne vraiment le point.
  st.update("chasse", id, (d) => (d && !d.par ? { par: m, at: Date.now() } : null)).then((ok) => {
    if (ok) { C.toast("🦇 Un point pour toi !"); try { navigator.vibrate && navigator.vibrate(120); } catch {} }
    else C.toast("Trop tard : quelqu'un l'a repéré avant toi !");
  }).catch(() => C.toast("Pas de réseau : réessaie dans un instant"));
}
function editChasse(id) {
  const st = C.store(), x = (C.S.chasse || []).find((c) => c.id === id);
  if (!x) return;
  C.openDialog("Modifier", `<label class="f"><span>Chose à repérer</span><input name="texte" required value="${C.esc(x.texte)}"></label>`,
    (fd) => st.patch("chasse", id, { texte: fd.texte.trim() }), () => st.del("chasse", id));
}

/* ---------- Formulaires ---------- */
export function submitJeu(kind, fd, f) {
  const st = C.store();
  if (kind === "jeu-joueur") {
    const prenom = (fd.prenom || "").trim().slice(0, 20);
    if (!prenom) return true;
    const exist = joueurs().find((j) => j.prenom.toLowerCase() === prenom.toLowerCase());
    const id = exist ? exist.id : "j-" + C.uid();
    if (!exist) st.put("jeu", id, { type: "joueur", prenom, cree: Date.now() });
    localStorage.setItem(MOI_KEY, id); C.toast(`Bienvenue, ${prenom}`);
  } else if (kind === "killer-start") {
    const ids = joueurs().filter((j) => f.elements["j-" + j.id] && f.elements["j-" + j.id].checked).map((j) => j.id);
    if (ids.length < 2) { C.toast("Il faut au moins 2 joueurs"); return true; }
    const ordre = melange(ids), missions = {};
    const tirage = melange(MISSIONS);
    ordre.forEach((j, i) => (missions[j] = tirage[i % tirage.length]));
    morsures().forEach((x) => st.del("jeu", x.id));
    st.put("jeu", "partie", { type: "partie", etat: "encours", ordre, morts: [], missions, changes: {}, journal: [], debut: Date.now() });
    voirJusqua = 0; C.toast("🩸 Que la chasse commence !");
  } else if (kind === "chasse-add") {
    const items = C.S.chasse || [];
    st.put("chasse", "c-" + C.uid(), { texte: fd.texte.trim(), ordre: Math.max(0, ...items.map((x) => x.ordre ?? 0)) + 10, par: null, at: null });
    f.reset();
  } else if (kind === "quiz-start") {
    const ids = joueurs().filter((j) => f.elements["j-" + j.id] && f.elements["j-" + j.id].checked).map((j) => j.id);
    if (!ids.length) { C.toast("Coche au moins un joueur"); return true; }
    const theme = THEMES[fd.theme] ? fd.theme : "tout";
    const qs = melange(Q.map((_, k) => k).filter((k) => theme === "tout" || Q[k].t === theme)).slice(0, Number(fd.nb) || 15);
    if (!qs.length) { C.toast("Aucune question pour ce thème"); return true; }
    const duree = [15, 20, 30].includes(Number(fd.duree)) ? Number(fd.duree) : 20;
    // Transaction : si deux téléphones lancent en même temps, le second ne remplace pas la partie du premier.
    // (Les maps vides remplacent bien les réponses et scores de la partie d'avant, même en fusion.)
    st.update("jeu", "quiz", (p) => (quizEnCours(p) ? null : { type: "quiz", etat: "encours", joueurs: ids, theme, qs, i: 0, opts: optsDe(qs[0]), revele: false, reponses: {}, scores: {}, debut: Date.now(), fin: null, duree }))
      .then((ok) => C.toast(ok ? "❓ Que le quiz commence !" : "Un quiz est déjà en cours"))
      .catch(() => C.toast("Pas de réseau : réessaie dans un instant"));
  } else return false;
  return true;
}

// La liste de la chasse est créée une seule fois pour la famille (drapeau chasseSemee dans les réglages) :
// jamais par-dessus des points déjà marqués, ni de nouveau si on a tout supprimé exprès.
let semee = false;
export function semerChasse() {
  if (semee || (C.S.chasse || []).length) return;
  const r = (C.S.reglages || []).find((x) => x.id === "general");
  if (!r || r.chasseSemee) return;
  semee = true;
  const st = C.store();
  // D'abord les choses à repérer (seulement celles qui manquent), puis le drapeau : une coupure entre les deux se rattrape au prochain essai.
  Promise.all(CHASSE.map((texte, i) => st.update("chasse", "c-" + String(i).padStart(2, "0"), (d) => (d ? null : { texte, ordre: i * 10, par: null, at: null }))))
    .then(() => st.update("reglages", "general", (g) => (g && !g.chasseSemee ? { chasseSemee: true } : null)))
    .catch(() => { semee = false; });
}