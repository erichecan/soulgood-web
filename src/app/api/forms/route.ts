import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db/prisma";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const runtime = "nodejs";

const validKinds = new Set(["contact", "venue", "membership", "newsletter"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rateWindowMs = 15 * 60 * 1000;
const rateLimit = 5;

function value(input: unknown, maxLength: number) {
  return typeof input === "string" ? input.trim().slice(0, maxLength) : "";
}

function validEmail(email: string) {
  return email.length <= 254 && emailPattern.test(email);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 12_000) return NextResponse.json({ ok: false }, { status: 413 });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ ok: false }, { status: 400 });
  const data = body as Record<string, unknown>;

  const kind = value(data.kind, 20);
  const trap = value(data.website, 200);
  if (!validKinds.has(kind)) return NextResponse.json({ ok: false }, { status: 400 });
  if (trap) return NextResponse.json({ ok: true });

  const email = value(data.email, 254).toLowerCase();
  const consent = data.consent === true || data.consent === "true";
  if (!validEmail(email) || !consent) return NextResponse.json({ ok: false }, { status: 400 });

  const cloudflare = await getCloudflareContext({ async: true });
  const clientIp = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHmac("sha256", cloudflare.env.AUTH_SECRET ?? "soulgood-form-rate-limit")
    .update(clientIp)
    .digest("hex");
  const prisma = await getPrisma();
  const cutoff = new Date(Date.now() - rateWindowMs);
  const [recentSubmissions, recentSubscriptions] = await Promise.all([
    prisma.formSubmission.count({ where: { ipHash, createdAt: { gte: cutoff } } }),
    prisma.newsletterSubscriber.count({ where: { ipHash, createdAt: { gte: cutoff } } }),
  ]);
  if (recentSubmissions + recentSubscriptions >= rateLimit) {
    return NextResponse.json({ ok: false }, { status: 429, headers: { "Retry-After": "900" } });
  }

  const now = new Date();
  try {
    if (kind === "newsletter") {
      const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
      if (existing?.unsubscribedAt) {
        await prisma.newsletterSubscriber.update({
          where: { email },
          data: { consentAt: now, createdAt: now, unsubscribedAt: null, ipHash },
        });
      } else if (!existing) {
        await prisma.newsletterSubscriber.create({ data: { email, consentAt: now, ipHash } });
      }
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const name = value(data.name, 100);
    const message = value(data.message, 5000);
    const phone = value(data.phone, 60) || null;
    const topic = value(data.topic, 80) || null;
    if (name.length < 1 || message.length < 5) return NextResponse.json({ ok: false }, { status: 400 });

    await prisma.formSubmission.create({
      data: { kind, topic: kind === "contact" ? topic : null, name, email, phone, message, consentAt: now, ipHash },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
