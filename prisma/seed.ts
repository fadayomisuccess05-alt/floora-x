// import { PrismaClient } from "../app/generated/prisma/client";
// import { PrismaPg } from "@prisma/adapter-pg";

// const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
// const prisma = new PrismaClient({ adapter });

// const categories = [
//   { name: "Market Trends", slug: "market-trends", color: "#0B2545" },
//   { name: "Buying Guides", slug: "buying-guides", color: "#0F766E" },
//   { name: "Renting Tips", slug: "renting-tips", color: "#166534" },
//   { name: "Investment", slug: "investment", color: "#B45309" },
//   { name: "Legal & Compliance", slug: "legal-compliance", color: "#7F1D1D" },
//   { name: "Neighborhood Guides", slug: "neighborhood-guides", color: "#4C1D95" },
//   { name: "Agent Insights", slug: "agent-insights", color: "#083344" },
//   { name: "Property Management", slug: "property-management", color: "#365314" },
//   { name: "Finance & Mortgages", slug: "finance-mortgages", color: "#1D4ED8" },
//   { name: "Renovation & Design", slug: "renovation-design", color: "#C026D3" },
// ];

// async function main() {
//   console.log("🌱 Seeding blog categories...");

//   for (const cat of categories) {
//     const existing = await prisma.blogCategory.findUnique({ where: { slug: cat.slug } });
//     if (existing) {
//       console.log(`  ⏭️  ${cat.name} (${cat.slug}) already exists`);
//       continue;
//     }
//     await prisma.blogCategory.create({ data: cat });
//     console.log(`  ✅ Created ${cat.name} (${cat.slug})`);
//   }

//   console.log("🌱 Seed complete!");
// }

// main()
//   .catch((e) => {
//     console.error("❌ Seed failed:", e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });




import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from your .env file");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Market Trends", slug: "market-trends", color: "#0B2545" },
  { name: "Buying Guides", slug: "buying-guides", color: "#0F766E" },
  { name: "Renting Tips", slug: "renting-tips", color: "#166534" },
  { name: "Investment", slug: "investment", color: "#B45309" },
  { name: "Legal & Compliance", slug: "legal-compliance", color: "#7F1D1D" },
  { name: "Neighborhood Guides", slug: "neighborhood-guides", color: "#4C1D95" },
  { name: "Agent Insights", slug: "agent-insights", color: "#083344" },
  { name: "Property Management", slug: "property-management", color: "#365314" },
  { name: "Finance & Mortgages", slug: "finance-mortgages", color: "#1D4ED8" },
  { name: "Renovation & Design", slug: "renovation-design", color: "#C026D3" },
];

async function main() {
  console.log("🌱 Seeding blog categories...");

  for (const cat of categories) {
    const existing = await prisma.blogCategory.findUnique({
      where: { slug: cat.slug },
    });

    if (existing) {
      console.log(`⏭️ ${cat.name} already exists`);
      continue;
    }

    await prisma.blogCategory.create({ data: cat });
    console.log(`✅ Created ${cat.name}`);
  }

  console.log("🌱 Blog category seeding complete!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });