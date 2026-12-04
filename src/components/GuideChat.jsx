import { useState } from "react";
import { askAI } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

// "Ask the guide": the AI answers questions using only this place's story.
export default function GuideChat({ place }) {
  const { t, lang } = useLang();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(question) {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    const history = messages
      .filter((m) => m.from === "me" || m.from === "guide")
      .slice(-6)
      .map((m) => `${m.from === "me" ? "Visitor" : "Guide"}: ${m.text}`)
      .join("\n");
    setMessages((m) => [...m, { from: "me", text: q }]);
    setBusy(true);
    const facts = [
      `Name: ${place.name?.en || place.name?.ar}`,
      place.founded ? `Founded: ${JSON.stringify(place.founded)}` : "",
      place.period ? `Period: ${place.period.en || place.period}` : "",
      place.location?.street ? `Street: ${place.location.street.en || place.location.street.ar || place.location.street}` : "",
      `Story: ${place.story?.en || place.story?.ar}`,
    ].filter(Boolean).join("\n");
    const prompt = `You are a friendly local guide in the Old City of Jerusalem, talking to a visitor standing at this place.
${facts}${history ? `\n\nConversation so far:\n${history}` : ""}
Answer the visitor's latest question in ${lang === "ar" ? "Arabic" : "English"}, in 2-3 short sentences.
Use ONLY the facts above. If they don't cover the question, say you don't know and suggest asking the owner.
Question: ${q}`;
    let answer = null, err = "";
    try {
      answer = await askAI(prompt);
    } catch (e) {
      err = String(e.message || e);
      console.error("AI request failed:", err);
    }
    // err = the AI call failed (bad key, quota, no internet); no err and no answer = no key set
    setMessages((m) => [...m, answer ? { from: "guide", text: answer.trim() } : { from: "off", text: err ? `${t("guideErr")} (${err})` : t("guideOff") }]);
    setBusy(false);
  }

  return (
    <section className="guide">
      <h2><Icon name="chat" /> {t("guideTitle")}</h2>
      <p className="hint">{t("guideSub")}</p>

      {messages.length > 0 && (
        <div className="chat" aria-live="polite">
          {messages.map((m, i) => <p key={i} className={`bubble ${m.from}`}>{m.text}</p>)}
          {busy && <p className="bubble guide dim">{t("guideThinking")}</p>}
        </div>
      )}

      <div className="chips">
        {["gq1", "gq2", "gq3"].map((k) => (
          <button key={k} className="chip" onClick={() => ask(t(k))} disabled={busy}>{t(k)}</button>
        ))}
      </div>

      <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <input id="guide-q" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("guidePh")} aria-label={t("guidePh")} />
        <button className="btn btn-navy" disabled={busy || !input.trim()} aria-label={t("guideSend")}><Icon name="send" size={18} /></button>
      </form>
    </section>
  );
}
