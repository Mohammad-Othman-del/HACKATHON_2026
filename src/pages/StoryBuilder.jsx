import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { askAI, parseJSON, addCustomPlace, slugify, photoToDataUrl, fileToDataUrl } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

const SHOP_CATEGORIES = ["crafts", "food", "shops"];

// Used when the AI isn't connected, so the flow can still be shown
function demoStory(name, notes) {
  return {
    name: { ar: name, en: name },
    story: {
      ar: notes,
      en: "(Sample translation. Add an AI key for a real one.)",
    },
  };
}

export default function StoryBuilder() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("crafts");
  const [founded, setFounded] = useState("");
  const [notes, setNotes] = useState("");
  const [audioUrl, setAudioUrl] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const recorderRef = useRef(null);
  const speechRef = useRef(null);

  async function startRecording() {
    setMsg("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const reader = new FileReader();
        reader.onload = () => setAudioUrl(reader.result); // saved as text so it survives a reload
        reader.readAsDataURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
      };
      rec.start();
      recorderRef.current = rec;

      // Live Arabic speech-to-text (Chrome and Edge)
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        const sr = new SR();
        sr.lang = "ar";
        sr.continuous = true;
        sr.onresult = (e) => {
          const text = Array.from(e.results).slice(e.resultIndex).map((r) => r[0].transcript).join(" ");
          setNotes((n) => (n ? n + " " : "") + text);
        };
        sr.onerror = () => {};
        sr.start();
        speechRef.current = sr;
      } else {
        setMsg(t("noSpeech"));
      }
      setRecording(true);
    } catch {
      setMsg(t("micDenied"));
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    speechRef.current?.stop();
    setRecording(false);
  }

  async function generate() {
    if (!name.trim() || !notes.trim()) return setMsg(t("needFields"));
    setLoading(true);
    setMsg("");
    const prompt = `A shop owner in the Old City of Jerusalem told us about their place.
Place name: ${name}
Founded: ${founded || "unknown"}
Owner's words (may be informal Arabic): """${notes}"""
Write a warm, short story (80-120 words) about the place for visitors, using ONLY facts from the owner's words. Do not invent dates, names or events.
Write it in Arabic and English, and give the place name in both.
Reply with JSON only, no extra text:
{"name":{"ar":"","en":""},"story":{"ar":"","en":""}}`;

    let parsed = null;
    let live = false;
    try {
      const text = await askAI(prompt, { json: true });
      if (text) {
        parsed = parseJSON(text);
        live = true;
      }
    } catch {}
    if (live && !parsed?.story) {
      setMsg(t("badReply"));
    } else {
      if (!parsed) {
        parsed = demoStory(name, notes);
        setMsg(t("demoStory"));
      }
      setResult(parsed);
      setStep(3);
    }
    setLoading(false);
  }

  async function pickPhotos(e) {
    const files = [...e.target.files];
    e.target.value = "";
    try {
      const urls = await Promise.all(files.map((f) => photoToDataUrl(f)));
      setPhotos((p) => [...p, ...urls]);
    } catch {}
  }
  async function pickAudio(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (f) try { setAudioUrl(await fileToDataUrl(f)); } catch {}
  }

  function publish() {
    const id = slugify(result.name?.en || name);
    const place = {
      id,
      type: "shop",
      category,
      name: result.name,
      founded: founded ? Number(founded) || founded : null,
      story: result.story,
      image: photos[0] || null,
      photos,
      audio: audioUrl,
      custom: true,
    };
    // if the recording is too big for browser storage, save the story without it
    // then drop the audio, then the extra photos, until it fits
    if (!addCustomPlace(place) && !addCustomPlace({ ...place, audio: null })) {
      addCustomPlace({ ...place, audio: null, image: null, photos: [] });
    }
    navigate(`/place/${id}`);
  }

  return (
    <main>
      <section className="panel">
        <h1>{t("builderTitle")}</h1>
        <p className="lead">{t("builderSub")}</p>

        <ol className="stepper">
          {["b1", "b2", "b3"].map((k, i) => (
            <li key={k} className={step === i + 1 ? "now" : step > i + 1 ? "done" : ""}>
              <span>{step > i + 1 ? <Icon name="check" size={14} /> : i + 1}</span> {t(k)}
            </li>
          ))}
        </ol>

        {step === 1 && (
          <>
            <label htmlFor="shop-name">{t("shopName")}</label>
            <input id="shop-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("shopNamePh")} />

            <label htmlFor="shop-kind">{t("kind")}</label>
            <select id="shop-kind" value={category} onChange={(e) => setCategory(e.target.value)}>
              {SHOP_CATEGORIES.map((c) => <option key={c} value={c}>{t("cat_" + c)}</option>)}
            </select>

            <label htmlFor="shop-year">{t("foundedYear")}</label>
            <input id="shop-year" value={founded} onChange={(e) => setFounded(e.target.value)} placeholder="1950" inputMode="numeric" dir="ltr" />

            <button className="btn btn-navy wide" onClick={() => (name.trim() ? (setMsg(""), setStep(2)) : setMsg(t("needFields")))}>
              {t("step")} 2: {t("b2")}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="record">
              {recording ? (
                <button className="btn btn-rec live" onClick={stopRecording}><Icon name="stop" size={18} /> {t("stopRec")}</button>
              ) : (
                <button className="btn btn-rec" onClick={startRecording}><Icon name="mic" size={18} /> {t("record")}</button>
              )}
              {recording && <span className="rec-dot">{t("recording")}</span>}
              <label className="btn btn-line">
                <Icon name="plus" size={18} /> {t("uploadAudio")}
                <input type="file" accept="audio/*" hidden onChange={pickAudio} />
              </label>
              {audioUrl && !recording && <audio controls src={audioUrl} />}
            </div>

            <label>{t("photosOpt")}</label>
            <div className="album">
              {photos.map((src, i) => (
                <button key={i} type="button" className="album-item" aria-label={t("removePhoto")} onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}>
                  <img src={src} alt="" />
                </button>
              ))}
              <label className="album-item album-add">
                <Icon name="image" size={26} /> <small>{t("addPhotos")}</small>
                <input type="file" accept="image/*" multiple hidden onChange={pickPhotos} />
              </label>
            </div>

            <label htmlFor="shop-notes">{t("ownerNotes")}</label>
            <textarea id="shop-notes" rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <p className="hint">{t("ownerNotesHint")}</p>

            <div className="row">
              <button className="btn btn-line" onClick={() => setStep(1)}>{t("b1")}</button>
              <button className="btn btn-gold grow" onClick={generate} disabled={loading}>
                <Icon name="sparkle" size={18} /> {loading ? t("writing") : t("writeStory")}
              </button>
            </div>
          </>
        )}

        {step === 3 && result && (
          <div className="preview">
            <h2>{t("preview")}</h2>
            {[["ar", "rtl", "عربي"], ["en", "ltr", "English"]].map(([k, dir, label]) => (
              <div key={k} dir={dir} lang={k} className="preview-card">
                <small>{label}</small>
                <strong>{result.name?.[k]}</strong>
                <p>{result.story?.[k]}</p>
              </div>
            ))}
            <div className="row">
              <button className="btn btn-line" onClick={() => setStep(2)}>{t("b2")}</button>
              <button className="btn btn-gold grow" onClick={publish}><Icon name="check" size={18} /> {t("publish")}</button>
            </div>
          </div>
        )}

        {msg && <p className="note warn" role="alert">{msg}</p>}
      </section>
    </main>
  );
}
