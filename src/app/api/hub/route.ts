import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";

/**
 * Read-only summary for the owner's private site hub (a separate dashboard that shows all of
 * Sudasun's websites on one page). GET /api/hub with "Authorization: Bearer <token>".
 *
 * Only the SHA-256 fingerprint of the token is kept here, so this file reveals nothing; the token
 * itself lives only in the hub's server secrets. To change it: make a new random token, put it in
 * the hub (SIAM_TOKEN) and paste its SHA-256 hex below.
 *
 * Returns counts plus the latest book changes; never names, emails, passwords or 2FA data.
 * Every call wakes the Neon database, so the hub reads this at most every 10-15 minutes.
 */
const TOKEN_SHA256 = "e8774b1b1b3797d71ac5970988cafd75a367f771169b14a9f997eca7f82d052a";

function allowed(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return false;
  const given = createHash("sha256").update(auth.slice(7)).digest();
  return timingSafeEqual(given, Buffer.from(TOKEN_SHA256, "hex"));
}

export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!allowed(request)) return Response.json({ error: "Not allowed." }, { status: 401, headers });

  const now = new Date();
  const since = new Date(now.getTime() - 14 * 86_400_000);
  const [books, borrowed, overdue, recent, loginBlocks, staff, twoStep] = await Promise.all([
    db.book.count(),
    db.book.count({ where: { status: "BORROWED" } }),
    db.book.findMany({
      where: { status: "BORROWED", dueDate: { lt: now } },
      select: { code: true, title: true, dueDate: true },
      orderBy: { dueDate: "asc" },
      take: 20,
    }),
    db.book.findMany({
      where: { updatedAt: { gte: since } },
      select: { code: true, title: true, status: true, dueDate: true, createdAt: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
    // Login limiter rows still counting: someone typed wrong staff passwords recently.
    db.loginThrottle.count({ where: { resetAt: { gt: now }, count: { gte: 3 } } }),
    db.user.count(),
    db.user.count({ where: { totpEnabledAt: { not: null } } }),
  ]);

  return Response.json(
    {
      generatedAt: now.toISOString(),
      books,
      borrowed,
      available: books - borrowed,
      overdue,
      recent: recent.map((b) => ({
        code: b.code,
        title: b.title,
        status: b.status,
        dueDate: b.dueDate,
        updatedAt: b.updatedAt,
        created: b.updatedAt.getTime() - b.createdAt.getTime() < 60_000,
      })),
      loginBlocks,
      staff: { accounts: staff, twoStep },
    },
    { headers },
  );
}
