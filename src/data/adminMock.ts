export interface AdminProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  sizeGrading: string;
  moq: string;
  origin: string;
  status: "Active" | "Planned" | "Seasonal Low" | "Draft";
  updatedAt: string;
  image: string;
}

export const ADMIN_PRODUCTS: AdminProductItem[] = [
  {
    id: "prod-1",
    name: "Indian Fresh Garlic (White Bulbs)",
    slug: "fresh-indian-garlic",
    category: "Fresh Garlic",
    categorySlug: "garlic",
    sizeGrading: "40mm+, 50mm+",
    moq: "1 x 40ft Reefer (28 MT)",
    origin: "Madhya Pradesh / Rajasthan",
    status: "Active",
    updatedAt: "14 Nov 2026",
    image: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-2",
    name: "Fresh Red Onion (Nashik Quality)",
    slug: "fresh-red-onion",
    category: "Fresh Onion",
    categorySlug: "onion",
    sizeGrading: "45-60mm, 55mm+",
    moq: "1 x 40ft Reefer (29 MT)",
    origin: "Maharashtra (Nashik)",
    status: "Active",
    updatedAt: "13 Nov 2026",
    image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-3",
    name: "Fresh White Onion",
    slug: "fresh-white-onion",
    category: "Fresh Onion",
    categorySlug: "onion",
    sizeGrading: "40-60mm",
    moq: "1 x 40ft Reefer (28 MT)",
    origin: "Gujarat (Mahuva)",
    status: "Active",
    updatedAt: "10 Nov 2026",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-4",
    name: "Fresh Indian Pomegranate (Bhagwa)",
    slug: "fresh-pomegranate-bhagwa",
    category: "Fresh Fruits",
    categorySlug: "fruits",
    sizeGrading: "180g - 400g+ (Counts 8-15)",
    moq: "1 x 40ft Reefer (18 MT)",
    origin: "Maharashtra (Solapur)",
    status: "Active",
    updatedAt: "08 Nov 2026",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-5",
    name: "Fresh Indian Mangoes (Alphonso & Kesar)",
    slug: "fresh-alphonso-kesar-mango",
    category: "Fresh Fruits",
    categorySlug: "fruits",
    sizeGrading: "200g - 350g (Counts 9-12)",
    moq: "1 x 40ft Reefer (18 MT)",
    origin: "Maharashtra / Gujarat",
    status: "Seasonal Low",
    updatedAt: "05 Nov 2026",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-6",
    name: "Fresh Green Chilli (G4 Variety)",
    slug: "fresh-green-chilli",
    category: "Fresh Vegetables",
    categorySlug: "vegetables",
    sizeGrading: "6-10cm Length",
    moq: "Road / Reefer Container (12 MT)",
    origin: "Andhra Pradesh / Gujarat",
    status: "Active",
    updatedAt: "04 Nov 2026",
    image: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-7",
    name: "Fresh Whole Ginger",
    slug: "fresh-ginger-whole",
    category: "Fresh Vegetables",
    categorySlug: "vegetables",
    sizeGrading: "100g+, 150g+",
    moq: "1 x 40ft Reefer (25 MT)",
    origin: "Karnataka / Kerala",
    status: "Active",
    updatedAt: "02 Nov 2026",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-8",
    name: "Dehydrated Garlic Flakes & Powder",
    slug: "dehydrated-garlic-flakes-powder",
    category: "Dehydrated Products",
    categorySlug: "dehydrated",
    sizeGrading: "Flakes, Minced, Powder (100 mesh)",
    moq: "1 x 40ft Container (18 MT)",
    origin: "Gujarat / MP",
    status: "Planned",
    updatedAt: "28 Oct 2026",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "prod-9",
    name: "Dehydrated Red & White Onion Flakes",
    slug: "dehydrated-red-onion-flakes",
    category: "Dehydrated Products",
    categorySlug: "dehydrated",
    sizeGrading: "Kibbled 8-20mm, Powder",
    moq: "1 x 40ft Container (15 MT)",
    origin: "Gujarat (Mahuva)",
    status: "Planned",
    updatedAt: "25 Oct 2026",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80",
  },
];

export interface AdminCategoryItem {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  description: string;
  status: "Active" | "Planned";
}

export const ADMIN_CATEGORIES: AdminCategoryItem[] = [
  {
    id: "cat-1",
    name: "Fresh Garlic",
    slug: "garlic",
    productCount: 1,
    description: "Export calibrated Indian white garlic bulbs.",
    status: "Active",
  },
  {
    id: "cat-2",
    name: "Fresh Onion",
    slug: "onion",
    productCount: 2,
    description: "Export cured red and white onions for sea transit.",
    status: "Active",
  },
  {
    id: "cat-3",
    name: "Fresh Fruits",
    slug: "fruits",
    productCount: 2,
    description: "Seasonal Indian table fruits including Bhagwa Pomegranate and Mangoes.",
    status: "Active",
  },
  {
    id: "cat-4",
    name: "Fresh Vegetables",
    slug: "vegetables",
    productCount: 2,
    description: "Export grade chillies, ginger, and wholesome fresh vegetables.",
    status: "Active",
  },
  {
    id: "cat-5",
    name: "Dehydrated Products",
    slug: "dehydrated",
    productCount: 2,
    description: "Planned food dehydration plant products (flakes, powder, minced).",
    status: "Planned",
  },
];

export interface AdminEnquiryDetail {
  id: string;
  refNo: string;
  buyerName: string;
  companyName: string;
  country: string;
  email: string;
  phone: string;
  whatsapp?: string;
  product: string;
  quantity: string;
  packaging: string;
  destinationPort: string;
  message: string;
  status: "New" | "Contacted" | "Quotation Sent" | "Under Discussion" | "Converted" | "Closed";
  createdAt: string;
  internalNotes?: string;
}

export const ADMIN_ENQUIRIES: AdminEnquiryDetail[] = [
  {
    id: "enq-101",
    refNo: "MLE-RFQ-2026-9812",
    buyerName: "Ahmed Al-Mansoor",
    companyName: "Gulf Fresh Trading LLC",
    country: "United Arab Emirates",
    email: "ahmed@gulffreshtrade.ae",
    phone: "+971 50 892 4112",
    whatsapp: "+971 50 892 4112",
    product: "Indian Fresh Garlic (White Bulbs)",
    quantity: "28 Metric Tons (2x40ft FCL)",
    packaging: "Leno Mesh Bags (20kg / 25kg)",
    destinationPort: "Jebel Ali Port, Dubai",
    message: "Urgent need for 50mm+ grade white garlic. Require CIF pricing with phytosanitary inspection certificates. Target arrival before Ramadan.",
    status: "New",
    createdAt: "15 Nov 2026, 09:30 AM",
    internalNotes: "Verified buyer in Dubai. Quoted previous season with good track record.",
  },
  {
    id: "enq-102",
    refNo: "MLE-RFQ-2026-9810",
    buyerName: "Jean-Paul Laurent",
    companyName: "Europe Agro Import SAS",
    country: "France",
    email: "jp.laurent@euroagro.fr",
    phone: "+33 1 45 89 20 11",
    whatsapp: "+33 6 12 34 56 78",
    product: "Fresh Red Onion (Nashik Quality)",
    quantity: "56 Metric Tons (2x40ft FCL)",
    packaging: "Corrugated Fiber Cartons (10kg / 20kg)",
    destinationPort: "Marseille / Le Havre Port",
    message: "Seeking Nashik Red Onions 45-60mm. Need residue analysis testing for European MRL compliance.",
    status: "Quotation Sent",
    createdAt: "14 Nov 2026, 03:15 PM",
    internalNotes: "Formal proforma sent on CIF Le Havre terms. Follow up scheduled on Thursday.",
  },
  {
    id: "enq-103",
    refNo: "MLE-RFQ-2026-9805",
    buyerName: "Kenji Sato",
    companyName: "Tokyo Agri Wholesalers Co.",
    country: "Japan",
    email: "k.sato@tokyoagri.jp",
    phone: "+81 3 5555 0192",
    product: "Dehydrated Garlic Flakes & Powder",
    quantity: "14 Metric Tons",
    packaging: "20kg Cartons with inner poly liner",
    destinationPort: "Yokohama Port",
    message: "Technical inquiry for upcoming dehydrated garlic line. Requesting microbial analysis specification sheet.",
    status: "Under Discussion",
    createdAt: "13 Nov 2026, 11:45 AM",
    internalNotes: "Planned product inquiry. Sent preliminary dehydration plant spec sheet.",
  },
  {
    id: "enq-104",
    refNo: "MLE-RFQ-2026-9799",
    buyerName: "Carlos Mendez",
    companyName: "Iberian Foods Importadora",
    country: "Spain",
    email: "cmendez@iberianfoods.es",
    phone: "+34 91 234 5678",
    product: "Indian Fresh Garlic (White Bulbs)",
    quantity: "28 Metric Tons",
    packaging: "10kg Corrugated Master Cartons",
    destinationPort: "Valencia Port",
    message: "Confirmed order for 1x40ft Reefer container. Contract execution underway.",
    status: "Converted",
    createdAt: "11 Nov 2026, 05:20 PM",
    internalNotes: "LC opened with bank. Container booking placed with Maersk Line.",
  },
  {
    id: "enq-105",
    refNo: "MLE-RFQ-2026-9790",
    buyerName: "Fahad Al-Otaibi",
    companyName: "Riyadh Wholesale Produce Est.",
    country: "Saudi Arabia",
    email: "fahad@riyadhproduce.sa",
    phone: "+966 50 112 3344",
    whatsapp: "+966 50 112 3344",
    product: "Fresh Red Onion (Nashik Quality)",
    quantity: "84 Metric Tons (3x40ft FCL)",
    packaging: "25kg Red Mesh Bags",
    destinationPort: "Jeddah Islamic Port",
    message: "Regular seasonal supply contract inquiry for weekly dispatches.",
    status: "Contacted",
    createdAt: "09 Nov 2026, 02:00 PM",
    internalNotes: "Discussed via WhatsApp. Buyer requested revised CIF price based on Mundra port loading.",
  },
  {
    id: "enq-106",
    refNo: "MLE-RFQ-2026-9781",
    buyerName: "Somchai Prasert",
    companyName: "Bangkok Fresh Import Co.",
    country: "Thailand",
    email: "somchai@bkkfresh.co.th",
    phone: "+66 2 789 0123",
    product: "Fresh Indian Pomegranate (Bhagwa)",
    quantity: "18 Metric Tons",
    packaging: "3.5kg molded tray cartons",
    destinationPort: "Bangkok Port (Klong Toey)",
    message: "End of season inquiry closed. Resuming negotiations for next crop cycle in September.",
    status: "Closed",
    createdAt: "01 Nov 2026, 10:10 AM",
    internalNotes: "Deal deferred to next harvest window.",
  },
];

export interface AdminCertificateItem {
  id: string;
  name: string;
  issuer: string;
  type: "Statutory" | "Food Safety" | "Tax / Corporate" | "Per Consignment";
  status: "Verified & On File" | "Renewed" | "Active";
  expiry: string;
}

export const ADMIN_CERTIFICATES: AdminCertificateItem[] = [
  {
    id: "cert-1",
    name: "Import Export Code (IEC)",
    issuer: "DGFT, Ministry of Commerce & Industry, India",
    type: "Statutory",
    status: "Verified & On File",
    expiry: "Lifetime Statutory License",
  },
  {
    id: "cert-2",
    name: "APEDA Registration / RCMC",
    issuer: "APEDA, Govt of India",
    type: "Statutory",
    status: "Verified & On File",
    expiry: "Active Commercial Cycle",
  },
  {
    id: "cert-3",
    name: "FSSAI Central Food Safety License",
    issuer: "Food Safety and Standards Authority of India",
    type: "Food Safety",
    status: "Verified & On File",
    expiry: "Annual Compliance Cycle",
  },
  {
    id: "cert-4",
    name: "GST Registration Certificate",
    issuer: "GSTN, Ministry of Finance, India",
    type: "Tax / Corporate",
    status: "Active",
    expiry: "Permanent Corporate GSTIN",
  },
  {
    id: "cert-5",
    name: "Phytosanitary Health Certificate Format",
    issuer: "Plant Quarantine Division (DPPQS)",
    type: "Per Consignment",
    status: "Active",
    expiry: "Issued Consignment-wise",
  },
  {
    id: "cert-6",
    name: "Standard Export Fumigation Protocol",
    issuer: "Accredited Agency (NSPM-15 / Phosphine)",
    type: "Per Consignment",
    status: "Active",
    expiry: "Issued Consignment-wise",
  },
];

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Export Sales Manager" | "Documentation Officer" | "Quality Lead";
  status: "Active" | "Inactive";
  lastLogin: string;
}

export const ADMIN_USERS: AdminUserItem[] = [
  {
    id: "usr-1",
    name: "Super Administrator",
    email: "admin@mohanlalexim.com",
    role: "Super Admin",
    status: "Active",
    lastLogin: "Today, 10:45 AM",
  },
  {
    id: "usr-2",
    name: "Commercial Sales Director",
    email: "export@mohanlalexim.com",
    role: "Export Sales Manager",
    status: "Active",
    lastLogin: "Yesterday, 04:30 PM",
  },
  {
    id: "usr-3",
    name: "Senior Documentation Officer",
    email: "docs@mohanlalexim.com",
    role: "Documentation Officer",
    status: "Active",
    lastLogin: "13 Nov 2026",
  },
  {
    id: "usr-4",
    name: "QC & Packhouse Inspector",
    email: "quality@mohanlalexim.com",
    role: "Quality Lead",
    status: "Active",
    lastLogin: "12 Nov 2026",
  },
];
