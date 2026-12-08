"use client";
// 결과 화면 "이 인생에 한마디": 이름 없이 40자. 서버가 켜져 있으면 한마디로 올리고, 어느 쪽이든 공유 글 맨 앞에 붙는다.
import { useRef, useState } from "react";
import { HELP } from "@/lib/life/help";
import { checkNote, NOTE_MAX } from "@/lib/voices/voices";
import { postNote, useVoices, type RunPayload } from "./api";

const MSG: Record<string, string> = {
  short: "두 글자 이상 써 주세요.",
  long: "40자까지 쓸 수 있습니다.",
  link: "링크, 전화번호, 이메일은 남길 수 없습니다.",
  ad: "광고나 홍보로 보이는 말은 남길 수 없습니다.",
  banned: "쓸 수 없는 말이 들어 있습니다. 조금 고쳐서 다시 남겨 주세요.",
  limit: "오늘은 세 번까지 남길 수 있습니다. 내일 다시 와 주세요.",
  done: "이 인생에는 이미 한마디를 남겼습니다.",
  dup: "같은 말이 이미 올라와 있습니다.",
  error: "지금은 남길 수 없습니다. 잠시 뒤 다시 해 보세요.",
};

/** run이 없으면(커스텀 판) 저장하지 않고 공유 글에만 붙인다 */
export function VoiceWrite({ run, early, onLine }: { run?: RunPayload; early: boolean; onLine: (line: string) => void }) {
  const v = useVoices();
  const store = !!run && v !== null; // 서버가 꺼졌거나 커스텀 판이면 공유 글에만
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [crisis, setCrisis] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const chips = early ? ["지켜보니", "다음 생에는", "작은 손이"] : ["살아 보니", "다시 태어나면", "그 갈림길에서"];

  const change = (t: string) => {
    setText(t);
    setMsg("");
    setCrisis(false);
    if (!store) { const c = checkNote(t); onLine(c.ok ? c.text : ""); }
  };
  const submit = async () => {
    const c = checkNote(text);
    if (!c.ok) { setCrisis(c.code === "crisis"); setMsg(c.code === "crisis" ? "이 말은 올리지 않았습니다. 혼자 견디기 힘들면 전화해 주세요." : MSG[c.code]); return; }
    if (!run) return;
    setBusy(true);
    const r = await postNote(run, c.text);
    setBusy(false);
    if (r === "ok") { setSaved(true); onLine(c.text); setMsg("남겼습니다. 공유할 때도 맨 앞에 붙습니다."); return; }
    if (r === "crisis") { setCrisis(true); setMsg("이 말은 올리지 않았습니다. 혼자 견디기 힘들면 전화해 주세요."); return; }
    setMsg(MSG[r] ?? MSG.error);
  };

  return (
    <section aria-labelledby="voice-h" className="flex flex-col gap-2 rounded-md border border-rule bg-sheet p-4">
      <h3 id="voice-h" className="text-base font-bold">이 인생에 한마디</h3>
      <p className="text-xs text-ink-2">
        {!store ? "공유할 때 맨 앞에 붙는 한 줄입니다. 어디에도 저장하지 않습니다." : early ? "이 삶을 지켜본 마음을 한 줄로 남겨 주세요. 이름 없이 첫 화면에 올라갑니다." : "살아 보고 든 생각을 한 줄로 남겨 주세요. 이름 없이 첫 화면에 올라갑니다."}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <button key={c} type="button" disabled={saved} onClick={() => { change(`${c} `); ref.current?.focus(); }} className="rounded-full border border-rule bg-paper px-3 py-1 text-xs font-bold disabled:opacity-50">{c}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          ref={ref}
          type="text"
          value={text}
          maxLength={NOTE_MAX}
          disabled={saved}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && store && !busy) submit(); }}
          placeholder="이름 없이 40자까지"
          aria-label="이 인생에 한마디"
          className="min-w-0 flex-1 rounded-md border-2 border-rule bg-paper px-2 py-2 text-base disabled:opacity-70"
        />
        {store && <button type="button" onClick={submit} disabled={saved || busy || !text.trim()} className="shrink-0 rounded-md border-2 border-[#1a1f26] bg-sign px-4 py-2 text-sm font-bold text-[#1a1f26] disabled:opacity-50">남기기</button>}
      </div>
      <div role="status" className="min-h-5 text-xs text-ink-2">
        {msg && <p>{msg}</p>}
        {crisis && <p className="mt-1 font-bold">{HELP.mind}</p>}
      </div>
    </section>
  );
}
