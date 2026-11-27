import type { Entry } from "./wage";
const K = "kaamsuno.entries.v1"; // offline-first: lives on device; sync endpoint comes later
export function load(): Entry[] { try { return JSON.parse(localStorage.getItem(K) || "[]"); } catch { return []; } }
export function save(e: Entry[]) { try { localStorage.setItem(K, JSON.stringify(e)); } catch {} }
