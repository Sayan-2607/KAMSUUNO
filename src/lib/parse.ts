// Rule-based Hindi/Hinglish parser. Replaceable by an Indic ASR/NLU provider; worker always confirms.
const U: Record<string, number> = { ek:1,do:2,teen:3,char:4,chaar:4,panch:5,paanch:5,chhe:6,chah:6,saat:7,aath:8,nau:9,das:10,gyarah:11,barah:12,pandrah:15,bees:20,pachas:50,sau:100,hazaar:1000,hazar:1000 };
const DEV = "०१२३४५६७८९";
function norm(s: string) { return s.toLowerCase().replace(/[०-९]/g, d => String(DEV.indexOf(d))).replace(/₹|rs\.?|rupaye|rupees|rupay/g, " ").replace(/,/g, ""); }
// "700" | "saat sau" | "do hazaar" | "teen sau pachas"
export function num(s: string): number | null {
  const m = s.match(/\d+/); if (m) return parseInt(m[0], 10);
  let total = 0, cur = 0, hit = false;
  for (const w of s.split(/\s+/)) {
    const v = U[w]; if (v === undefined) continue; hit = true;
    if (v === 100) cur = (cur || 1) * 100; else if (v === 1000) { total += (cur || 1) * 1000; cur = 0; } else cur += v;
  }
  return hit ? total + cur : null;
}
const N = "(\\d+|(?:(?:ek|do|teen|char|chaar|panch|paanch|chhe|saat|aath|nau|das|bees|pachas|sau|hazaar|hazar)\\s*)+)";
export type Draft = { contractor: string; hours: number; agreed: number; received: number };
export function parseSpeech(raw: string): Draft {
  const t = norm(raw);
  const pick = (re: RegExp) => { const m = t.match(re); return m ? num(m[1].trim()) : null; };
  const who = t.match(/(?:aaj|kal)?\s*([a-z]+)\s+(?:bhai|ji|sir|thekedar|seth|bhaiya)?\s*(?:ke\s+(?:yahan|paas|saath|pas))/);
  const skip = ["aaj","kal","maine","main","usne","ek"];
  return {
    contractor: who && !skip.includes(who[1]) ? who[1][0].toUpperCase() + who[1].slice(1) : "",
    hours: pick(new RegExp(N + "\\s*(?:ghanta|ghante|ghanto|hours?|hr)")) ?? 0,
    agreed: pick(new RegExp(N + "\\s*(?:milna|mil\\s*na|dena|tay|fix|rate|mazdoori|dihadi)")) ?? 0,
    received: pick(new RegExp(N + "\\s*(?:diye|diya|mile|mila|received|paid|de\\s*diye)")) ?? 0,
  };
}
