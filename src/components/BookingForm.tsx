import { useMemo, useRef, useState } from "react";
import { SERVICES, formatINR, whatsappLink } from "@/lib/site";
import WhatsAppIcon from "./WhatsAppIcon";

const SLOTS = ["Morning · 10 AM – 1 PM", "Evening · 4 PM – 7 PM"];

type Row = { label: string; value: string; placeholder: string };

/**
 * "Reserve your session": a WhatsApp message template that fills itself in as the form is answered.
 * Pressing the button opens WhatsApp with exactly that text, ready to send. No phone number or email is
 * asked for: WhatsApp already knows who is writing.
 */
export default function BookingForm({ id = "book" }: { id?: string }) {
  const [service, setService] = useState(SERVICES[3].slug);
  const [mode, setMode] = useState<"online" | "offline">("online");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  const today = useMemo(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }, []);

  const selected = SERVICES.find((s) => s.slug === service)!;
  const when = date ? new Date(`${date}T12:00:00`) : null;
  const isSunday = when ? when.getDay() === 0 : false;
  const prettyDate = when
    ? when.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : "";

  const rows: Row[] = [
    { label: "Name", value: name.trim(), placeholder: "your name" },
    { label: "Service", value: `${selected.name} (${formatINR(selected.price)})`, placeholder: "" },
    { label: "Mode", value: mode === "online" ? "Online (video / call)" : "In person, Alkapuri studio", placeholder: "" },
    { label: "Preferred date", value: prettyDate, placeholder: "flexible" },
    { label: "Preferred time", value: slot, placeholder: "" },
  ];
  const note = message.trim();

  /** the exact text that lands in WhatsApp (WhatsApp renders *word* as bold) */
  const text = [
    "Namaste Priti ji 🙏",
    "",
    "I would like to book an appointment.",
    "",
    ...rows.map((r) => `*${r.label}:* ${r.value || r.placeholder}`),
    ...(note ? [`*Birth details / note:* ${note}`] : []),
    "",
    "Please let me know the available slots. Thank you!",
  ].join("\n");

  function book() {
    setError("");
    if (name.trim().length < 2) {
      setError("Please tell us your name so the message is complete.");
      nameRef.current?.focus();
      return;
    }
    if (isSunday && mode === "offline") {
      setError("Sundays are for online consultations only. Please pick another day or switch to Online.");
      return;
    }
    const url = whatsappLink(text);
    const w = window.open(url, "_blank", "noopener,noreferrer");
    if (!w) window.location.href = url; // pop-up blocked: continue in this tab
  }

  const lab = "mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac";

  return (
    <div id={id} className="glass scroll-mt-28 rounded-3xl p-6 md:p-9">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow !text-[0.62rem]">Book a consultation</p>
          <h3 className="mt-2 font-display text-3xl text-white md:text-4xl">Reserve your session</h3>
        </div>
        <p className="rounded-full border border-cyan/30 bg-cyan/10 px-4 py-1.5 text-sm font-semibold text-cyan">
          {formatINR(selected.price)}
        </p>
      </div>
      <p className="mt-3 text-sm text-mist/85">
        Answer below and your message writes itself. One tap sends it to Priti ji on WhatsApp.
      </p>

      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className={lab}>Your name *</span>
          <input
            ref={nameRef}
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
          />
        </label>
        <label className="block">
          <span className={lab}>Service</span>
          <select className="field" value={service} onChange={(e) => setService(e.target.value)}>
            {SERVICES.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}: {formatINR(s.price)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className={lab}>Consultation mode</legend>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["online", "Online", "Video / phone call"],
              ["offline", "In person", "Alkapuri studio"],
            ] as const
          ).map(([v, t, s]) => (
            <button
              key={v}
              type="button"
              onClick={() => setMode(v)}
              aria-pressed={mode === v}
              className={`rounded-2xl border p-4 text-left transition-all ${
                mode === v
                  ? "border-cyan bg-cyan/10 shadow-[0_0_30px_-8px_rgba(34,211,238,0.6)]"
                  : "border-white/12 bg-black/20 hover:border-white/30"
              }`}
            >
              <span className="block text-sm font-semibold text-white">{t}</span>
              <span className="block text-xs text-mist/80">{s}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className={lab}>Preferred date</span>
          <input className="field [color-scheme:dark]" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="block">
          <span className={lab}>Preferred time</span>
          <select className="field" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {SLOTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {isSunday && (
        <p className="mt-4 rounded-xl border border-violet/40 bg-violet/10 px-4 py-3 text-xs text-lilac">
          Sunday sessions are online only{mode === "offline" ? ". Please switch to Online or choose another day." : "."}
        </p>
      )}

      <label className="mt-6 block">
        <span className={lab}>Birth details or a note (optional)</span>
        <textarea
          className="field min-h-24 resize-y"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Date, time & place of birth, or what you'd like guidance on"
        />
      </label>

      {/* the message, as it will arrive on WhatsApp */}
      <div className="mt-8">
        <p className={lab}>Your message · fills in as you type</p>
        <div className="rounded-2xl border border-[#25d366]/25 bg-[#07130f]/70 p-4 sm:p-5">
          <div className="rounded-2xl rounded-tl-md bg-[#0b2b21] px-4 py-4 text-[0.92rem] leading-relaxed text-[#e7fff3] shadow-inner sm:px-5">
            <p>Namaste Priti ji 🙏</p>
            <p className="mt-2">I would like to book an appointment.</p>
            <ul className="mt-3 space-y-1">
              {rows.map((r) => (
                <li key={r.label}>
                  <b className="font-semibold">{r.label}:</b>{" "}
                  {r.value ? (
                    <span className="text-[#7ff0b6]">{r.value}</span>
                  ) : (
                    <span className="text-[#e7fff3]/45">{r.placeholder}</span>
                  )}
                </li>
              ))}
              {note && (
                <li className="break-words">
                  <b className="font-semibold">Birth details / note:</b> <span className="text-[#7ff0b6]">{note}</span>
                </li>
              )}
            </ul>
            <p className="mt-3">Please let me know the available slots. Thank you!</p>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="button" onClick={book} className="btn btn-primary">
          <WhatsAppIcon className="h-5 w-5" />
          Book an appointment
        </button>
        <p className="text-xs text-mist/70">Opens WhatsApp with this message ready to send. Payment is requested only after your slot is confirmed.</p>
      </div>
    </div>
  );
}
