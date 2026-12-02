// Quiz du Comte : sur un seul téléphone qu'on se passe, jusqu'à 4 joueurs répondent chacun à leur tour.
// Rien n'est envoyé dans la base : la partie reste sur ce téléphone (localStorage).

// t : "m" = la série Mercredi, "v" = vampires (livres, films, séries). r = la bonne réponse, f = les fausses.
const Q = [
  { t: "m", q: "Comment s'appelle la main qui accompagne Mercredi partout ?", r: "La Chose", f: ["La Main", "Gaston", "Pouce"], i: "En anglais, elle s'appelle Thing." },
  { t: "m", q: "Dans quelle école Mercredi est-elle envoyée ?", r: "Nevermore", f: ["Poudlard", "Ravenwood", "Blackmoor"], i: "Une école pour les « parias » : loups-garous, sirènes, Gorgones…" },
  { t: "m", q: "De quel instrument Mercredi joue-t-elle ?", r: "Du violoncelle", f: ["Du piano", "Du violon", "De la harpe"], i: "Dans le premier épisode, elle joue « Paint It Black » des Rolling Stones." },
  { t: "m", q: "Qui joue Mercredi dans la série ?", r: "Jenna Ortega", f: ["Zendaya", "Millie Bobby Brown", "Emma Myers"], i: "Emma Myers, elle, joue Enid." },
  { t: "m", q: "Comment s'appelle la colocataire de Mercredi ?", r: "Enid", f: ["Bianca", "Mavis", "Morticia"], i: "Enid adore les couleurs vives : tout le contraire de Mercredi." },
  { t: "m", q: "Enid est…", r: "une louve-garou", f: ["une sirène", "une vampire", "une sorcière"], i: "Bianca, elle, est une sirène." },
  { t: "m", q: "Comment s'appelle le petit frère de Mercredi ?", r: "Pugsley", f: ["Gomez", "Tyler", "Lucas"], i: "Au début de la série, Mercredi lâche des piranhas dans la piscine pour le venger." },
  { t: "m", q: "Comment s'appellent les parents de Mercredi ?", r: "Gomez et Morticia", f: ["Fétide et Ophélie", "Johnny et Mavis", "Vlad et Mina"], i: "La famille Addams est née en dessins dans un journal américain, en 1938." },
  { t: "m", q: "Quel réalisateur célèbre a tourné les premiers épisodes ?", r: "Tim Burton", f: ["Steven Spielberg", "James Cameron", "George Lucas"], i: "Il a aussi fait Beetlejuice et Edward aux mains d'argent." },
  { t: "m", q: "Dans quel pays la saison 1 a-t-elle été tournée ?", r: "En Roumanie", f: ["En Écosse", "Au Canada", "Aux États-Unis"], i: "En partie à Bucarest : la serre de Nevermore, au Jardin botanique, vous allez la voir !" },
  { t: "m", q: "Quel pouvoir a Mercredi ?", r: "Elle a des visions", f: ["Elle vole", "Elle devient invisible", "Elle parle aux chats"], i: "Ses visions arrivent souvent quand elle touche quelqu'un ou un objet." },
  { t: "m", q: "Le monstre que Mercredi traque dans la saison 1 s'appelle…", r: "Hyde", f: ["Nosferatu", "Le Wendigo", "Le Kraken"], i: "Son nom vient d'un vieux roman : Docteur Jekyll et Mister Hyde." },
  { t: "m", q: "Sur quoi Mercredi écrit-elle son roman ?", r: "Une machine à écrire", f: ["Un ordinateur", "Un téléphone", "Une tablette"], i: "Elle refuse d'avoir un téléphone portable." },
  { t: "m", q: "À quel bal Mercredi fait-elle sa danse célèbre ?", r: "Le bal Rave'N", f: ["Le bal des vampires", "Le bal de Noël", "Le bal de l'école Poudlard"], i: "Dans la série, elle danse sur « Goo Goo Muck » ; sur TikTok, tout le monde l'a refaite sur « Bloody Mary » de Lady Gaga." },
  { t: "m", q: "Qui dirige l'école Nevermore ?", r: "Larissa Weems", f: ["Morticia Addams", "Marilyn Thornhill", "Bianca Barclay"], i: "Elle est jouée par Gwendoline Christie, une actrice qui mesure 1,91 m." },
  { t: "m", q: "Quel oncle chauve de Mercredi fait des éclairs avec ses mains ?", r: "L'oncle Fétide", f: ["L'oncle Gomez", "L'oncle Vlad", "L'oncle Pugsley"], i: "Dans la série, il est joué par l'acteur Fred Armisen." },
  { t: "v", q: "Qui a écrit le roman Dracula ?", r: "Bram Stoker", f: ["Victor Hugo", "Jules Verne", "Mary Shelley"], i: "Mary Shelley, elle, a écrit Frankenstein." },
  { t: "v", q: "En quelle année le roman Dracula est-il paru ?", r: "1897", f: ["1459", "1950", "2001"], i: "1459, c'est l'année où le vrai Vlad Dracula signe la première mention de Bucarest !" },
  { t: "v", q: "Que veut dire « Dracula » ?", r: "Le fils du Dragon", f: ["Le buveur de sang", "Le prince de la nuit", "La chauve-souris"], i: "Son père, Vlad II, était surnommé Dracul : le Dragon." },
  { t: "v", q: "Dans quelle région de Roumanie se trouve le château du comte Dracula du roman ?", r: "La Transylvanie", f: ["La Valachie", "La Moldavie", "La Bretagne"], i: "Bucarest, elle, est en Valachie." },
  { t: "v", q: "Quel château roumain est surnommé « le château de Dracula » ?", r: "Bran", f: ["Peleș", "Versailles", "Neuschwanstein"], i: "Le vrai Vlad n'y a sans doute jamais vécu !" },
  { t: "v", q: "Comment s'appelle le chasseur de vampires du roman Dracula ?", r: "Van Helsing", f: ["Van Gogh", "Sherlock Holmes", "Buffy"], i: "Abraham Van Helsing est un professeur hollandais." },
  { t: "v", q: "Qu'est-ce qui fait fuir un vampire, selon la légende ?", r: "L'ail", f: ["Le chocolat", "Le fromage", "Les carottes"], i: "Le soleil, les croix et les pieux en bois aussi." },
  { t: "v", q: "Que se passe-t-il quand un vampire se regarde dans un miroir ?", r: "Il n'a pas de reflet", f: ["Il se voit en chauve-souris", "Le miroir se casse", "Il se voit tout vieux"], i: "Dans le roman, Dracula n'apparaît pas dans le miroir de Jonathan Harker." },
  { t: "v", q: "Où dort un vampire, selon la légende ?", r: "Dans un cercueil", f: ["Dans un hamac", "Dans une baignoire", "Sur le toit"], i: "Et il ne sort qu'à la nuit tombée." },
  { t: "v", q: "Que dirige Dracula dans Hôtel Transylvanie ?", r: "Un hôtel pour monstres", f: ["Une école", "Un cirque", "Un restaurant"], i: "Les humains n'y sont pas les bienvenus… au début." },
  { t: "v", q: "Comment s'appelle la fille de Dracula dans Hôtel Transylvanie ?", r: "Mavis", f: ["Mina", "Lucy", "Enid"], i: "Mina et Lucy sont des personnages du roman de Bram Stoker." },
  { t: "v", q: "Quel âge fête Mavis au début du premier Hôtel Transylvanie ?", r: "118 ans", f: ["16 ans", "100 ans", "1 000 ans"], i: "Pour une vampire, c'est encore une ado !" },
  { t: "v", q: "Comment s'appelle l'humain dont Mavis tombe amoureuse ?", r: "Johnny", f: ["Edward", "Kevin", "Dennis"], i: "Leur fils s'appelle Dennis." },
  { t: "v", q: "Dans Hôtel Transylvanie 3, où partent les monstres en vacances ?", r: "Sur un bateau de croisière", f: ["Sur la Lune", "Au ski", "À Paris"], i: "Le titre complet : Des vacances monstrueuses." },
  { t: "v", q: "Dans Twilight, que font les vampires au soleil ?", r: "Ils brillent", f: ["Ils brûlent", "Ils s'endorment", "Ils deviennent invisibles"], i: "Edward scintille comme s'il était couvert de diamants." },
  { t: "v", q: "Comment s'appelle le vampire amoureux de Bella dans Twilight ?", r: "Edward", f: ["Jacob", "Stefan", "Lestat"], i: "Jacob, lui, est un loup-garou." },
  { t: "v", q: "Dans Vampire Diaries, comment s'appellent les deux frères vampires ?", r: "Stefan et Damon", f: ["Edward et Jacob", "Sam et Dean", "Gomez et Fétide"], i: "Sam et Dean chassent les monstres dans une autre série : Supernatural." },
  { t: "v", q: "Nosferatu (1922), l'un des tout premiers films de vampires, est…", r: "Un film muet en noir et blanc", f: ["Un dessin animé", "Un film en 3D", "Une comédie musicale"], i: "Le vampire s'y appelle le comte Orlok." },
  { t: "v", q: "Où vivent les vraies chauves-souris vampires, qui boivent du sang ?", r: "En Amérique latine", f: ["En Roumanie", "En Australie", "Au pôle Nord"], i: "Elles boivent surtout le sang des vaches et des chevaux, souvent pendant qu'ils dorment." },
  { t: "v", q: "Dans Buffy contre les vampires, qui est Buffy ?", r: "Une tueuse de vampires", f: ["Une vampire", "Une sorcière", "Une louve-garou"], i: "Elle est jouée par Sarah Michelle Gellar." },
  { t: "v", q: "Dans Entretien avec un vampire (1994), quel vampire joue Tom Cruise ?", r: "Lestat", f: ["Louis", "Dracula", "Edward"], i: "Brad Pitt joue Louis, d'après le roman d'Anne Rice." },
  { t: "v", q: "Le Comte vampire de la série pour enfants 1, rue Sésame adore…", r: "Compter", f: ["Chanter", "Dormir", "Cuisiner"], i: "En anglais, « count » veut dire à la fois « comte » et « compter »." },
];

const KEY = "bucarest-quiz", NOMS = "bucarest-quiz-noms";
const THEMES = { tout: "Tout", m: "🖤 Mercredi", v: "🧛 Vampires" };
const melange = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lire = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const ecrire = (s) => (s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY));
// Une partie enregistrée avant un changement de la liste des questions ne doit pas planter.
const valide = (s) => !!s && Array.isArray(s.noms) && s.noms.length > 0 && Array.isArray(s.scores) && s.scores.length === s.noms.length
  && Array.isArray(s.qs) && s.qs.every((n) => Q[n]) && Number.isInteger(s.i) && s.i >= 0 && s.i <= s.qs.length
  && (s.i === s.qs.length || (Array.isArray(s.opts) && s.opts.includes(Q[s.qs[s.i]].r)));
let calme = 0; // après « suivant » ou « rejouer », un 2e tap trop rapide ne doit pas répondre à la question d'après
const options = (n) => melange([Q[n].r, ...Q[n].f]);

export function vQuiz(esc, prenoms) {
  const s = lire();
  if (!valide(s)) {
    let noms = []; try { noms = JSON.parse(localStorage.getItem(NOMS)) || []; } catch {}
    if (!noms.length) noms = prenoms.slice(0, 4);
    return `<p class="hint">Un seul téléphone pour tout le monde : chacun répond à son tour, puis passe le téléphone au suivant.</p>
      <form class="inline" data-form="quiz-start" style="margin-top:12px">
        <div class="f2">${[0, 1, 2, 3].map((k) => `<label class="f"><span>Joueur ${k + 1}</span><input name="n${k}" maxlength="20" autocomplete="off" value="${esc(noms[k] || "")}"${k ? ' placeholder="(personne)"' : ' required pattern=".*\\S.*"'}></label>`).join("")}</div>
        <div class="f2"><label class="f"><span>Thème</span><select name="theme">${Object.entries(THEMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
        <label class="f"><span>Questions par joueur</span><select name="nb"><option>3</option><option selected>5</option><option>8</option></select></label></div>
        <button class="btn primary" type="submit">❓ Lancer le quiz</button></form>`;
  }
  const n = s.noms.length;
  const tableau = `<div class="quiz-scores">${s.noms.map((x, k) => `<span class="${s.i < s.qs.length && s.i % n === k ? "tour" : ""}">${esc(x)} <b>${s.scores[k]}</b></span>`).join("")}</div>`;
  if (s.i >= s.qs.length) {
    const max = Math.max(...s.scores);
    const rang = s.noms.map((x, k) => [x, s.scores[k]]).sort((a, b) => b[1] - a[1]);
    const gagnants = rang.filter(([, sc]) => sc === max).map(([x]) => esc(x));
    const liste = (a) => (a.length > 1 ? a.slice(0, -1).join(", ") + " et " + a[a.length - 1] : a[0]);
    const medaille = (sc) => ["🥇", "🥈", "🥉"][rang.filter(([, o]) => o > sc).length] || "";
    return `<div class="card gagnant"><h3>🏆 ${n === 1 ? `${esc(s.noms[0])} : ${max} sur ${s.qs.length}` : gagnants.length > 1 ? `Égalité : ${liste(gagnants)} !` : `${gagnants[0]} est le Comte du quiz !`}</h3>
      <table>${rang.map(([x, sc]) => `<tr><td>${medaille(sc)} ${esc(x)}</td><td class="n">${sc} / ${s.qs.length / n}</td></tr>`).join("")}</table></div>
      <div class="row"><button class="btn primary" type="button" data-act="quiz-rejouer">Rejouer</button><button class="btn" type="button" data-act="quiz-stop">Changer les joueurs</button></div>`;
  }
  const num = s.qs[s.i], q = Q[num], joueur = s.noms[s.i % n];
  const rep = s.rep; // réponse choisie (texte) ou null
  const btns = s.opts.map((o, k) => {
    const cls = rep == null ? "" : o === q.r ? " bon" : o === rep ? " faux" : "";
    return `<button class="btn quiz-opt${cls}" type="button" data-act="quiz-rep" data-id="${k}"${rep == null ? "" : " disabled"}>${esc(o)}</button>`;
  }).join("");
  const apres = rep == null ? "" : `<div class="quiz-res"><p><b>${rep === q.r ? "✅ Bravo !" : `❌ C'était : ${esc(q.r)}`}</b></p>${q.i ? `<p>${esc(q.i)}</p>` : ""}
    <button class="btn primary" type="button" data-act="quiz-suivant">${s.i + 1 >= s.qs.length ? "Voir le résultat" : `Au tour de ${esc(s.noms[(s.i + 1) % n])} →`}</button></div>`;
  return `${tableau}
    <div class="card quiz"><p class="hint">Question ${s.i + 1} sur ${s.qs.length} · ${q.t === "m" ? THEMES.m : THEMES.v}</p>
      <p class="quiz-qui">À toi, <b>${esc(joueur)}</b> !</p>
      <h3>${esc(q.q)}</h3><div class="quiz-opts">${btns}</div>${apres}</div>
    <p style="margin-top:16px"><button class="btn small danger" type="button" data-act="quiz-stop">Arrêter le quiz</button></p>`;
}

function nouvellePartie(noms, theme, nb) {
  const pool = melange(Q.map((_, k) => k).filter((k) => theme === "tout" || Q[k].t === theme));
  const par = Math.max(1, Math.min(nb, Math.floor(pool.length / noms.length)));
  const qs = pool.slice(0, par * noms.length);
  return { noms, theme, nb, scores: noms.map(() => 0), qs, i: 0, rep: null, opts: options(qs[0]) };
}

export function actQuiz(act, a) {
  const s = lire();
  if (act === "quiz-rep") {
    if (!valide(s) || s.rep != null || s.i >= s.qs.length || Date.now() < calme) return true;
    const o = s.opts[Number(a.dataset.id)]; if (o == null) return true;
    s.rep = o;
    if (o === Q[s.qs[s.i]].r) { s.scores[s.i % s.noms.length]++; try { navigator.vibrate && navigator.vibrate(80); } catch {} }
    else { try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch {} }
    ecrire(s);
  } else if (act === "quiz-suivant") {
    if (!valide(s) || s.rep == null) return true;
    s.i++; s.rep = null; s.opts = s.i < s.qs.length ? options(s.qs[s.i]) : [];
    ecrire(s); scrollTo(0, 0); calme = Date.now() + 600;
  } else if (act === "quiz-rejouer") {
    if (valide(s)) { ecrire(nouvellePartie(s.noms, s.theme || "tout", s.nb || 5)); calme = Date.now() + 600; }
  } else if (act === "quiz-stop") {
    if (valide(s) && s.i < s.qs.length && !confirm("Arrêter le quiz ?")) return true;
    ecrire(null);
  } else return false;
  return true;
}

export function submitQuiz(kind, fd) {
  if (kind !== "quiz-start") return false;
  const noms = [0, 1, 2, 3].map((k) => (fd["n" + k] || "").trim().slice(0, 20)).filter(Boolean);
  if (!noms.length) return true;
  localStorage.setItem(NOMS, JSON.stringify(noms));
  const theme = THEMES[fd.theme] ? fd.theme : "tout";
  ecrire(nouvellePartie(noms, theme, Number(fd.nb) || 5));
  return true;
}
