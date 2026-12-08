import { db } from "@/db";
import { bookings } from "@/db/schema";
import { SERVICES } from "@/lib/site";

export const dynamic = "force-dynamic";

const clean = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const name = clean(body.name, 100);
  const phone = clean(body.phone, 20).replace(/[^\d+\s-]/g, "");
  const email = clean(body.email, 150);
  const serviceSlug = clean(body.service, 60);
  const mode = clean(body.mode, 10);
  const preferredDate = clean(body.preferredDate, 10);
  const preferredSlot = clean(body.preferredSlot, 40);
  const message = clean(body.message, 1000);

  const service = SERVICES.find((s) => s.slug === serviceSlug);
  const digits = phone.replace(/\D/g, "");

  if (name.length < 2) return Response.json({ ok: false, error: "Please enter your name." }, { status: 400 });
  if (digits.length < 10 || digits.length > 13)
    return Response.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  if (!service) return Response.json({ ok: false, error: "Please choose a service." }, { status: 400 });
  if (mode !== "online" && mode !== "offline")
    return Response.json({ ok: false, error: "Please choose online or in-person." }, { status: 400 });

  if (preferredDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate))
      return Response.json({ ok: false, error: "Invalid date." }, { status: 400 });
    const d = new Date(`${preferredDate}T12:00:00`);
    if (Number.isNaN(d.getTime())) return Response.json({ ok: false, error: "Invalid date." }, { status: 400 });
    if (d.getDay() === 0 && mode === "offline")
      return Response.json(
        { ok: false, error: "Sundays are for online consultations only. Please pick another day or go online." },
        { status: 400 },
      );
  }

  try {
    const [row] = await db
      .insert(bookings)
      .values({
        name,
        phone,
        email: email || null,
        service: service.name,
        mode,
        preferredDate: preferredDate || null,
        preferredSlot: preferredSlot || null,
        message: message || null,
        amountInr: service.price,
      })
      .returning({ id: bookings.id });
    return Response.json({ ok: true, id: row.id, amount: service.price, service: service.name });
  } catch {
    return Response.json(
      { ok: false, error: "We could not save your booking right now. Please message us on WhatsApp." },
      { status: 500 },
    );
  }
}
