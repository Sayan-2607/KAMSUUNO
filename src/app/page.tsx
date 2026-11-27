"use client";
import { useEffect, useRef, useState } from "react";
import { Entry, inr, pendingOf, pendingByContractor, totalPending } from "@/lib/wage";
import { Draft, parseSpeech } from "@/lib/parse";
import { load, save } from "@/lib/store";

const LANGS = [["hi-IN", "हिन्दी"], ["bn-IN", "বাংলা"], ["or-IN", "ଓଡ଼ିଆ"], ["en-IN", "English"]];

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [lang, setLang] = useState("hi-IN");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [listening, setListening] = useState(false);
  const [answer, setAnswer] = useState("");
  const rec = useRef<any>(null);

  useEffect(() => { setEntries(load()); if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);

  const speak = (s: string) => { try { const u = new SpeechSynthesisUtterance(s); u.lang = lang; speechSynthesis.speak(u); } catch {} };

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported in this browser. Type below instead."); return; }
    if (listening) { rec.current?.stop(); return; }
    const r = new SR(); r.lang = lang; r.interimResults = false;
    r.onresult = (e: any) => { const t = e.results[0][0].transcript; setText(t); review(t); };
    r.onend = () => setListening(false);
    rec.current = r; setListening(true); r.start();
  }

  function review(t = text) {
    const d = parseSpeech(t); setDraft(d);
    const p = Math.max(0, d.agreed - d.received);
    speak(`${d.contractor || "Contractor"}, ${d.hours} ghanta. ${p} rupaye baaki hain. Save karoon?`);
  }

  function commit() {
    if (!draft || !draft.contractor.trim()) { alert("Contractor ka naam likhein / Enter contractor name"); return; }
    const e: Entry = { id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), note: text, ...draft };
    const next = [e, ...entries]; setEntries(next); save(next); setDraft(null); setText(""); speak("Save ho gaya.");
  }

  function ask(kind: "due" | "where" | "hours") {
    const list = Object.entries(pendingByContractor(entries));
    if (kind === "due") setAnswer(list.length ? list.map(([k, v]) => `${k}: ${inr(v)}`).join(" · ") + ` — total ${inr(totalPending(entries))}` : "Koi payment baaki nahi hai.");
    else if (kind === "where") setAnswer([...new Set(entries.map(e => e.contractor))].join(", ") || "Abhi koi record nahi.");
    else setAnswer(`Total ${entries.reduce((a, e) => a + e.hours, 0)} ghante recorded.`);
  }

  const set = (k: keyof Draft, v: string) => setDraft(d => d && ({ ...d, [k]: k === "contractor" ? v : Math.max(0, parseInt(v || "0", 10) || 0) }));

  return (
    <main>
      <h1>KaamSuno</h1>
      <p className="tag">Your work. Your wages. Your proof.</p>

      <div className="owed" aria-live="polite"><span>Total baaki / pending</span><b>{inr(totalPending(entries))}</b></div>

      <select aria-label="Language" value={lang} onChange={e => setLang(e.target.value)}>{LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
      <button className="mic" aria-pressed={listening} onClick={listen}>{listening ? "Sun raha hoon… (rokne ke liye dabayein)" : "🎤 Aaj ka kaam bolein"}</button>
      <textarea rows={3} placeholder="Ya yahan likhein: Aaj Ramesh bhai ke yahan 9 ghanta kaam kiya. Saat sau milna tha, abhi sirf 300 diye." value={text} onChange={e => setText(e.target.value)} />
      <button className="btn" onClick={() => review()} disabled={!text.trim()}>Samjho</button>

      {draft && (
        <section className="draft" aria-label="Confirm record">
          <p><b>{draft.contractor || "?"}</b> · {draft.hours} ghanta · baaki <span className="due">{inr(Math.max(0, draft.agreed - draft.received))}</span></p>
          <input aria-label="Contractor" placeholder="Contractor" value={draft.contractor} onChange={e => set("contractor", e.target.value)} />
          <div className="row">
            <label>Ghante<input inputMode="numeric" value={draft.hours} onChange={e => set("hours", e.target.value)} /></label>
            <label>Milna tha ₹<input inputMode="numeric" value={draft.agreed} onChange={e => set("agreed", e.target.value)} /></label>
            <label>Mila ₹<input inputMode="numeric" value={draft.received} onChange={e => set("received", e.target.value)} /></label>
          </div>
          <div className="row"><button className="btn go" onClick={commit}>Haan, save karo</button><button className="btn" onClick={() => setDraft(null)}>Cancel</button></div>
        </section>
      )}

      <h2>Work Memory</h2>
      <div className="row">
        <button className="btn" onClick={() => ask("due")}>Kitna baaki?</button>
        <button className="btn" onClick={() => ask("where")}>Kahan kaam kiya?</button>
        <button className="btn" onClick={() => ask("hours")}>Kitne ghante?</button>
      </div>
      {answer && <p aria-live="polite"><b>{answer}</b></p>}

      <h2>Kaam Timeline</h2>
      {entries.length === 0 && <p className="note">Abhi koi record nahi. Upar mic dabakar pehla din record karein.</p>}
      {entries.map(e => (
        <div className="log" key={e.id}>
          <div><b>{e.contractor}</b><br /><span className="note">{e.date} · {e.hours} ghanta</span></div>
          <div style={{ textAlign: "right" }}>{pendingOf(e) > 0 ? <span className="due">{inr(pendingOf(e))} baaki</span> : <span className="ok">Poora mila</span>}<br /><span className="note">{inr(e.received)} / {inr(e.agreed)}</span></div>
        </div>
      ))}
      <p className="note">KaamSuno wahi record karta hai jo aap batate hain. Yeh akela koi saboot nahi hai. Data aapke phone par rehta hai.</p>
    </main>
  );
}
