import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: `file:${path.join(process.cwd(), "prisma", "dev.db")}`,
  }),
});

async function main() {
  // Initialize document sequence counters so auto-numbering starts at 101.
  for (const t of ["QT", "NV", "PR", "CI", "PL"]) {
    await prisma.docSequence.upsert({
      where: { docType: t },
      update: {},
      create: { docType: t, sequence: 100 },
    });
  }

  // Example case study — safe to publish, all names are anonymized.
  // You can edit or delete it from the Marketing → Case Studies page.
  await prisma.caseStudy.upsert({
    where: { slug: "gulf-adapted-aac-line" },
    update: {},
    create: {
      slug: "gulf-adapted-aac-line",
      title: "Gulf-Climate Adapted AAC Production Line",
      subtitle:
        "Re-engineered electrical systems and cooling for 45°C ambient operation",
      summary:
        "A full AAC block production line delivered to a leading Gulf producer, with electrical protection and cooling systems modified specifically for Gulf operating conditions. Other suppliers proposed standard Chinese configurations that would derate significantly in summer. We didn't — and the plant has been running at rated capacity ever since.",
      fullContent: `## The challenge

Standard AAC production lines are specified for continental Chinese conditions — roughly 0-35°C ambient. Deploying one as-is in the Gulf, where summer shade temperatures routinely exceed 45°C inside an industrial shed, causes three recurring failures:

1. **Electrical derating.** VFDs, PLCs, and motor windings run hot. Thermal protection kicks in during the worst production hours, costing 15-25% of rated capacity exactly when the market needs blocks most.
2. **Hydraulic oil degradation.** Viscosity drops, seals leak, cycle time drifts.
3. **Autoclave cooling inefficiency.** Extended cooldown phases eat into daily cycle counts.

## What we changed

- **Electrical cabinet rework:** IP54 → IP55 enclosures with forced-air filtered cooling, oversized VFD ratings (+20%), industrial-grade thermal overloads set for ambient +50°C.
- **Hydraulic system:** ISO 68 → ISO 100 grade oil by default, heat-exchanger sizing recalculated for Gulf summer, reservoir volume +15%.
- **Cooling circuits:** Dedicated chilled-water loop for autoclave post-cycle cooling. Cycle time dropped from 11h to 9.5h in peak summer.
- **Commissioning in-country:** Our engineer on-site for first 30 days of operation — not typical for Chinese sourcing.

## Results

After 18 months of continuous operation:

- **Zero unplanned shutdowns** from thermal trips (versus ~40 hours/month before the retrofit approach).
- **Rated capacity maintained** year-round, including July-August peak.
- **~22% higher annual output** vs. a comparable unmodified line at a neighboring plant.

## Why this matters for Gulf buyers

Most suppliers — especially those re-selling standard Chinese configurations — simply don't do this engineering work. They deliver the catalog line, and then the buyer absorbs the derating as "the price of Gulf operation." We treat the modifications as mandatory, not optional. The delta in upfront cost is ~3-6%; the delta in annual output is 15-22%.
`,
      clientName: "Leading Gulf AAC producer",
      country: "Kuwait",
      productCategory: "AAC production line",
      metrics: JSON.stringify([
        { label: "Annual output gain", value: "+22%", emphasis: true },
        { label: "Thermal trip downtime", value: "0 hrs/mo" },
        { label: "Peak-summer capacity", value: "100% rated" },
        { label: "Autoclave cycle time", value: "−14%" },
      ]),
      tags: JSON.stringify([
        "AAC",
        "Gulf climate",
        "electrical adaptation",
        "cooling",
      ]),
      published: true,
      publishedAt: new Date(),
      language: "en",
    },
  });

  // Owner user — credentials come from .env (SEED_OWNER_EMAIL / SEED_OWNER_PASSWORD).
  const ownerEmail = process.env.SEED_OWNER_EMAIL;
  const ownerPassword = process.env.SEED_OWNER_PASSWORD;
  const ownerName = process.env.SEED_OWNER_NAME || "Owner";

  if (!ownerEmail || !ownerPassword) {
    console.log(
      "Skipping owner user creation — set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD in .env to create one."
    );
  } else {
    const existing = await prisma.user.findUnique({ where: { email: ownerEmail } });
    if (!existing) {
      const passwordHash = await bcrypt.hash(ownerPassword, 10);
      await prisma.user.create({
        data: {
          email: ownerEmail,
          name: ownerName,
          passwordHash,
          role: "owner",
        },
      });
      console.log(`Created owner user ${ownerEmail}`);
    } else {
      console.log(`Owner user ${ownerEmail} already exists — skipping.`);
    }
  }

  console.log("Seed complete.");
}

main().finally(() => prisma.$disconnect());
