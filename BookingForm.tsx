import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SERVICES, SITE, formatINR, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./WhatsAppFloat";

type Result = { id: number; amount: number; service: string };

const SLOTS = ["Morning · 10 AM – 1 PM", "Evening · 4 PM – 7 PM"];

export default function BookingForm({ id = "book" }: { id?: string }) {
  const [service, setService] = useState(SERVICES[3].slug);
  const [mode, setMode] = useState<"online" | "offline">("online");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const [params] = useSearchParams();
  useEffect(() => {
    const s = params.get("service");
    if (s && SERVICES.some((x) => x.slug === s)) setService(s);
  }, [params]);

  const today = useMemo(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }, []);

  const selected = SERVICES.find((s) => s.slug === service)!;
  const isSunday = date ? new Date(`${date}T12:00:00`).getDay() === 0 : false;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (name.trim().length < 2) return setError("Please enter your name.");
    if (digits.length < 10 || digits.length > 13) return setError("Please enter a valid phone number.");
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    setLoading(true);
    // Static site: no server round-trip. We generate a reference and hand the request over to WhatsApp.
    await new Promise((r) => setTimeout(r, 650));
    const id = Math.floor(10000 + Math.random() * 89999);
    try {
      const prev = JSON.parse(localStorage.getItem("sav-bookings") || "[]");
      localStorage.setItem(
        "sav-bookings",
        JSON.stringify([...prev, { id, name, phone, email, service, mode, date, slot, message }].slice(-20)),
      );
    } catch {
      /* storage unavailable: ignore */
    }
    setResult({ id, amount: selected.price, service: selected.name });
    setLoading(false);
  }

  if (result) {
    const msg = `Namaste Priti ji, I am ${name}. I have requested a booking (Ref #SAV-${result.id}) for ${result.service} (${formatINR(
      result.amount,
    )}), ${mode === "online" ? "online" : "in person at Alkapuri"}${date ? `, on ${date}` : ""}, ${slot}. Please confirm availability.`;
    return (
      <div id={id} className="glass scroll-mt-28 rounded-3xl p-8 text-center md:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan to-violet text-2xl text-[#05031a]">
          ✓
        </div>
        <h3 className="mt-5 font-display text-3xl text-white">Request received, {name.split(" ")[0]}</h3>
        <p className="mt-2 text-sm text-mist/88">
          Booking reference <span className="font-semibold text-cyan">#SAV-{result.id}</span> · {result.service} ·{" "}
          {formatINR(result.amount)}
        </p>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-mist/88">
          Tap below to confirm your slot on WhatsApp. After confirmation, pay via UPI / Google Pay to{" "}
          <span className="text-white">{SITE.payment.upiNumber}</span> and share the screenshot.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={whatsappLink(msg)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <WhatsAppIcon className="h-5 w-5" /> Confirm on WhatsApp
          </a>
          <button type="button" className="btn btn-ghost" onClick={() => setResult(null)}>
            New booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <form id={id} onSubmit={submit} className="glass scroll-mt-28 rounded-3xl p-6 md:p-9" noValidate>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow !text-[0.62rem]">Book a consultation</p>
          <h3 className="mt-2 font-display text-3xl text-white md:text-4xl">Reserve your session</h3>
        </div>
        <p className="rounded-full border border-cyan/30 bg-cyan/10 px-4 py-1.5 text-sm font-semibold text-cyan">
          {formatINR(selected.price)}
        </p>
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Full name *</span>
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" required />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Phone / WhatsApp *</span>
          <input
            className="field"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            inputMode="tel"
            autoComplete="tel"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Email (optional)</span>
          <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Service *</span>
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
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Consultation mode *</legend>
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
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Preferred date</span>
          <input className="field [color-scheme:dark]" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">Preferred time</span>
          <select className="field" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {SLOTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {isSunday && (
        <p className="mt-4 rounded-xl border border-violet/40 bg-violet/10 px-4 py-3 text-xs text-lilac">
          Sunday sessions are online only
          {mode === "offline" ? ". Please switch to Online or choose another day." : "."}
        </p>
      )}

      <label className="mt-6 block">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-lilac">
          Birth details or message (optional)
        </span>
        <textarea
          className="field min-h-28 resize-y"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Date, time & place of birth, or a short note about what you'd like guidance on"
        />
      </label>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={loading} className="btn btn-primary disabled:opacity-60">
          {loading ? "Sending…" : "Request booking"}
        </button>
        <a
          href={whatsappLink(`Namaste Priti ji, I'd like to book ${selected.name} (${formatINR(selected.price)}).`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost"
        >
          <WhatsAppIcon className="h-5 w-5 text-[#25d366]" /> Or book on WhatsApp
        </a>
      </div>
      <p className="mt-4 text-xs text-mist/70">
        Your details are used only to arrange your consultation. Payment is requested after your slot is confirmed.
      </p>
    </form>
  );
}
