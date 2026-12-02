// Fabrique firestore.rules.prive (déployé, jamais sur GitHub) : mêmes règles, limitées au code exact de la famille.
// Usage : node regles-privees.mjs, puis npx firebase-tools deploy --only firestore:rules
import fs from "node:fs";
const code = fs.readFileSync(new URL("./code-famille.txt", import.meta.url), "utf8").trim();
const src = fs.readFileSync(new URL("./firestore.rules", import.meta.url), "utf8");
fs.writeFileSync(new URL("./firestore.rules.prive", import.meta.url), src.replaceAll("famille.size() >= 16", `famille == '${code}'`));
console.log("firestore.rules.prive à jour");
