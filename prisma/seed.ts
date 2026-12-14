import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Mohanlal & Sons Exim database seed...");

  // 1. ROLES
  const superAdminRole = await prisma.role.upsert({
    where: { name: "SUPER_ADMIN" },
    update: {},
    create: {
      name: "SUPER_ADMIN",
      label: "Super Administrator",
      description: "Full system control across public catalog, CRM enquiries, and settings",
      permissions: ["*"],
    },
  });

  const salesManagerRole = await prisma.role.upsert({
    where: { name: "EXPORT_SALES_MANAGER" },
    update: {},
    create: {
      name: "EXPORT_SALES_MANAGER",
      label: "Export Sales Manager",
      description: "Commercial negotiation, proforma quotation issuance, and buyer CRM",
      permissions: [
        "products:read",
        "products:write",
        "enquiries:read",
        "enquiries:write",
        "certificates:read",
      ],
    },
  });

  const docOfficerRole = await prisma.role.upsert({
    where: { name: "DOCUMENTATION_OFFICER" },
    update: {},
    create: {
      name: "DOCUMENTATION_OFFICER",
      label: "Documentation Officer",
      description: "Customs paperwork, phytosanitary certificates, and packaging specs",
      permissions: ["certificates:read", "certificates:write", "enquiries:read"],
    },
  });

  console.log("✓ Roles seeded.");

  // 2. ADMIN USER (Secure Seed Configuration)
  const initialEmail =
    process.env.INITIAL_ADMIN_EMAIL || "admin@mohanlalexim.com";
  const initialPassword =
    process.env.INITIAL_ADMIN_PASSWORD || "Admin@Mohanlal2026!";

  const passwordHash = await bcrypt.hash(initialPassword, 10);
  const adminUser = await prisma.adminUser.upsert({
    where: { email: initialEmail },
    update: { passwordHash },
    create: {
      email: initialEmail,
      name: "Super Administrator",
      passwordHash,
      roleId: superAdminRole.id,
      isActive: true,
    },
  });

  console.log(`✓ Admin user provisioned: ${adminUser.email}`);
  if (!process.env.INITIAL_ADMIN_PASSWORD) {
    console.log(
      "  [SECURITY NOTICE] INITIAL_ADMIN_PASSWORD was not specified in environment. Seeded default developer credentials."
    );
  }

  // 3. PRODUCT CATEGORIES
  const categoriesData = [
    { name: "Fresh Garlic", slug: "garlic", description: "Export calibrated Indian white garlic bulbs.", order: 1, status: "Active" },
    { name: "Fresh Onion", slug: "onion", description: "Export cured red and white onions for sea transit.", order: 2, status: "Active" },
    { name: "Fresh Fruits", slug: "fruits", description: "Seasonal Indian table fruits including Bhagwa Pomegranate.", order: 3, status: "Active" },
    { name: "Fresh Vegetables", slug: "vegetables", description: "Export grade chillies, ginger, and wholesome fresh vegetables.", order: 4, status: "Active" },
    { name: "Dehydrated Products", slug: "dehydrated", description: "Planned food dehydration plant products (flakes, powder, minced).", order: 5, status: "Planned" },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const createdCat = await prisma.productCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, status: cat.status },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        displayOrder: cat.order,
        status: cat.status,
      },
    });
    categoryMap.set(cat.slug, createdCat.id);
  }

  console.log("✓ Categories seeded.");

  // 4. PRODUCTS
  const productsData = [
    {
      name: "Indian Fresh Garlic (White Bulbs)",
      slug: "fresh-indian-garlic",
      categorySlug: "garlic",
      shortDescription: "Superior export quality Indian white garlic with strong allicin aroma, firm cloves, and calibrated bulb diameter.",
      description: "Indian Fresh Garlic is renowned internationally for its intense pungency, medicinal allicin concentration, and solid cloves. Sourced directly from prime garlic-producing belts of Madhya Pradesh, Gujarat, and Rajasthan, our garlic undergoes meticulous post-harvest curing, soil removal, root clipping, and calibrated sizing to fulfill stringent international food quality standards.",
      origin: "India (Madhya Pradesh / Rajasthan / Gujarat)",
      variety: "Yamuna Safed (G-1), G-2, G-50, Ooty Garlic",
      sizeGrading: "40mm+, 45mm+, 50mm+, 55mm+ diameter",
      qualityParameters: "Clean white skin, free from soil, mechanical injury, fungus or sprouting; firm bulbs with well-developed cloves.",
      packagingOptions: ["5 kg, 10 kg, 20 kg, 25 kg Leno Mesh Bags", "10 kg / 20 kg Corrugated Master Cartons"],
      moq: "1 x 20ft Reefer Container (approx. 12-14 MT) or 1 x 40ft Reefer (approx. 26-28 MT)",
      containerCapacity: "26 to 28 Metric Tons in 40ft Reefer Container",
      seasonality: "Available throughout the year; Peak harvest February to June",
      storageTemperature: "-1°C to +1°C with relative humidity 65% to 70%",
      shelfLife: "Up to 6 months under proper ventilated cold storage",
      status: "Active",
      isPlanned: false,
      imageUrl: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1000&q=80",
    },
    {
      name: "Fresh Red Onion (Nashik Quality)",
      slug: "fresh-red-onion",
      categorySlug: "onion",
      shortDescription: "Export-grade Indian red onions known worldwide for their deep purple-red hue, strong pungency, and robust sea transit shelf life.",
      description: "Sourced from the renowned agricultural belts of Nashik, Pune, and Ahmednagar in Maharashtra, our Fresh Red Onions are globally prized by wholesalers, institutional caterers, and retail distributors.",
      origin: "India (Maharashtra - Nashik, Pune / Gujarat)",
      variety: "Nashik Red, Garwa, Agrifound Dark Red",
      sizeGrading: "35-45mm, 45-60mm, 55mm+ calibrated",
      qualityParameters: "Tight neck, dry intact outer skin, solid bulb texture, free from doubles, green sprouting, or rotting.",
      packagingOptions: ["10 kg, 20 kg, 25 kg, 50 kg Mesh Bags", "Jute / Gunny Bags upon specification"],
      moq: "1 x 40ft Container (approx. 28-29 MT)",
      containerCapacity: "28 to 29 Metric Tons in 40ft Ventilated / Reefer Container",
      seasonality: "Year-round availability across Kharif, Late Kharif, and Rabi crops",
      storageTemperature: "+0°C to +4°C in reefer containers or well-ventilated dry ambient transit",
      shelfLife: "Up to 60-90 days under controlled transit conditions",
      status: "Active",
      isPlanned: false,
      imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=1000&q=80",
    },
    {
      name: "Dehydrated Garlic Flakes, Minced & Powder",
      slug: "dehydrated-garlic-flakes-powder",
      categorySlug: "dehydrated",
      shortDescription: "Value-added processed garlic products manufactured in hygienic stainless steel dehydration lines for global food processors.",
      description: "As part of our planned value-added agro processing facilities, Mohanlal & Sons Exim is structuring advanced dehydration capacities to produce moisture-controlled garlic flakes (clove slices), chopped, minced, granules, and fine powder.",
      origin: "India (Gujarat / Madhya Pradesh)",
      variety: "A-Grade / Commercial Grade White Dehydrated Garlic",
      sizeGrading: "Flakes: 8-15mm | Chopped: 3-5mm | Powder: 100-120 mesh",
      qualityParameters: "Moisture < 6%, Total Ash < 4%, Acid Insoluble Ash < 0.5%",
      packagingOptions: ["20 kg / 25 kg Corrugated Cartons with inner double polyethylene liner"],
      moq: "1 x 40ft Container (approx. 18-20 MT)",
      containerCapacity: "18 to 20 Metric Tons in 40ft Dry Container",
      seasonality: "Planned production year-round",
      storageTemperature: "Cool dry ambient warehouse storage (< 25°C, < 60% RH)",
      shelfLife: "24 months in unopened original packaging",
      status: "Planned",
      isPlanned: true,
      imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80",
    },
  ];

  for (const prod of productsData) {
    const catId = categoryMap.get(prod.categorySlug)!;
    const product = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        shortDescription: prod.shortDescription,
        description: prod.description,
        status: prod.status,
        isPlanned: prod.isPlanned,
      },
      create: {
        name: prod.name,
        slug: prod.slug,
        categoryId: catId,
        shortDescription: prod.shortDescription,
        description: prod.description,
        origin: prod.origin,
        variety: prod.variety,
        sizeGrading: prod.sizeGrading,
        qualityParameters: prod.qualityParameters,
        packagingOptions: prod.packagingOptions,
        moq: prod.moq,
        containerCapacity: prod.containerCapacity,
        seasonality: prod.seasonality,
        storageTemperature: prod.storageTemperature,
        shelfLife: prod.shelfLife,
        status: prod.status,
        isPlanned: prod.isPlanned,
        images: {
          create: [
            {
              url: prod.imageUrl,
              altText: prod.name,
              isPrimary: true,
              displayOrder: 1,
            },
          ],
        },
      },
    });
  }

  console.log("✓ Products and images seeded.");

  // 5. ENQUIRIES & STATUS HISTORY
  const sampleEnquiry = await prisma.enquiry.upsert({
    where: { refNo: "MLE-RFQ-2026-9812" },
    update: {},
    create: {
      refNo: "MLE-RFQ-2026-9812",
      buyerName: "Ahmed Al-Mansoor",
      companyName: "Gulf Fresh Trading LLC",
      country: "United Arab Emirates",
      email: "ahmed@gulffreshtrade.ae",
      phone: "+971 50 892 4112",
      whatsapp: "+971 50 892 4112",
      productName: "Indian Fresh Garlic (White Bulbs)",
      quantity: "28 Metric Tons (2x40ft FCL)",
      packaging: "Leno Mesh Bags (20kg / 25kg)",
      destinationPort: "Jebel Ali Port, Dubai",
      message: "Urgent need for 50mm+ grade white garlic. Require CIF pricing with phytosanitary inspection certificates.",
      status: "New",
      internalNotes: "Verified importer in Dubai. Previous seasonal trading partner.",
      statusHistory: {
        create: [
          {
            previousStatus: "INITIAL",
            newStatus: "New",
            notes: "Inbound RFQ submitted via website",
          },
        ],
      },
    },
  });

  console.log("✓ Enquiries and audit history seeded.");

  // 6. CERTIFICATES
  const certs = [
    { title: "Import Export Code (IEC)", issuer: "DGFT, Ministry of Commerce & Industry, India", type: "Statutory", validity: "Lifetime Statutory License", order: 1 },
    { title: "APEDA Registration / RCMC", issuer: "APEDA, Govt of India", type: "Statutory", validity: "Active Commercial Cycle", order: 2 },
    { title: "FSSAI Central Food Safety License", issuer: "Food Safety and Standards Authority of India", type: "Food Safety", validity: "Annual Compliance Cycle", order: 3 },
    { title: "GST Registration Certificate", issuer: "GSTN, Ministry of Finance, India", type: "Tax / Corporate", validity: "Permanent Corporate GSTIN", order: 4 },
  ];

  for (const c of certs) {
    await prisma.certificate.create({
      data: {
        title: c.title,
        issuingAuthority: c.issuer,
        type: c.type,
        status: "Verified & On File",
        validityDetails: c.validity,
        displayOrder: c.order,
      },
    });
  }

  console.log("✓ Certificates seeded.");

  // 7. SITE SETTINGS
  const settings = [
    { key: "company_name", value: "Mohanlal & Sons Exim Private Limited", desc: "Legal entity name" },
    { key: "contact_phone", value: "+91 8871029820", desc: "Helpline phone number" },
    { key: "whatsapp_number", value: "+91 8871029820", desc: "Verified WhatsApp commercial desk" },
    { key: "business_hours", value: "8:00 AM to 8:00 PM IST", desc: "Commercial support operating hours" },
    { key: "official_email", value: "[To be provided]", desc: "Corporate email address placeholder" },
    { key: "registered_address", value: "[To be provided, India]", desc: "Registered office placeholder" },
    { key: "notification_email", value: "export@mohanlalexim.com", desc: "Inbound RFQ recipient address" },
  ];

  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value, description: s.desc },
    });
  }

  console.log("✓ Site settings seeded.");
  console.log("🚀 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
