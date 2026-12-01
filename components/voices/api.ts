"use client";
// 한마디와 끝난 인생 기록을 서버(app/api)와 주고받는다. DB 접속은 서버만 한다.
import { useEffect, useState } from "react";
import type { Replay } from "@/lib/life/replay";

const DEVICE_KEY = "born-in-korea:device";
const REPORTED_KEY = "born-in-korea:reported";

/** 이 브라우저의 무작위 표시(이름이 아님). 서버는 해시로만 남긴다 */
export function deviceId(): string {
  try {
    let d = localStorage.getItem(DEVICE_KEY);
    if (!d) { d = crypto.randomUUID(); localStorage.setItem(DEVICE_KEY, d); }
    return d;
  } catch {
    return crypto.randomUUID();
  }
}

export interface VoiceNote { id: number; text: string; age: number; title: string }
export interface EndedLife { age: number; title: string; region: string }
export interface Voices { notes: VoiceNote[]; recent: EndedLife[]; total: number; top: string | null }
export interface RunPayload { seed: number; basis: "births" | "pop"; replay: Replay }

let cache: Promise<Voices | null> | null = null;
const subs = new Set<(v: Voices | null) => void>();
/** 목록을 한 번 받아 둔다. 꺼져 있거나 실패하면 null(화면은 그 칸을 숨긴다) */
export function loadVoices(fresh = false): Promise<Voices | null> {
  if (!cache || fresh) {
    cache = fetch("/api/voices", { cache: fresh ? "no-store" : "default" })
      .then((r) => r.json())
      .then((j) => (j && !j.off && Array.isArray(j.notes) ? (j as Voices) : null))
      .catch(() => null);
    if (fresh) cache.then((v) => subs.forEach((f) => f(v)));
  }
  return cache;
}

/** undefined는 받는 중, null은 꺼짐 */
export function useVoices(): Voices | null | undefined {
  const [v, setV] = useState<Voices | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    loadVoices().then((x) => { if (live) setV(x); });
    subs.add(setV); // 한마디를 남기면 새 목록으로 다시 그린다
    return () => { live = false; subs.delete(setV); };
  }, []);
  return v;
}

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, device: deviceId() }), keepalive: true });

export function postPlay(run: RunPayload): void {
  post("/api/plays", run).catch(() => {});
}

/** 성공이면 "ok", 아니면 서버가 준 까닭(limit, done, dup, short, link, banned, crisis, off, 그 밖은 error) */
export async function postNote(run: RunPayload, text: string): Promise<string> {
  try {
    const r = await post("/api/voices", { ...run, text });
    const j = await r.json();
    if (j.ok) { loadVoices(true); return "ok"; }
    return j.off ? "off" : typeof j.error === "string" ? j.error : "error";
  } catch {
    return "error";
  }
}

export function reportedIds(): number[] {
  try { return JSON.parse(localStorage.getItem(REPORTED_KEY) ?? "[]"); } catch { return []; }
}
export async function reportNote(id: number): Promise<void> {
  try { localStorage.setItem(REPORTED_KEY, JSON.stringify([...reportedIds(), id].slice(-200))); } catch { /* 저장이 막혀도 신고는 보낸다 */ }
  await post("/api/voices/report", { id }).catch(() => {});
}
