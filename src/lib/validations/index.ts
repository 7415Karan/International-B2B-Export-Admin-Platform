import { z } from "zod";

// ==============================================================================
// 1. ADMIN AUTHENTICATION VALIDATION
// ==============================================================================

export const AdminLoginSchema = z.object({
  email: z.string().email("Please provide a valid email address").trim().toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type AdminLoginInput = z.infer<typeof AdminLoginSchema>;

// ==============================================================================
// 2. PRODUCT CATEGORY VALIDATION
// ==============================================================================

export const CategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters").trim(),
  slug: z.string().min(2, "Slug must be at least 2 characters").trim(),
  description: z.string().optional(),
  displayOrder: z.number().int().default(0),
  status: z.enum(["Active", "Planned"]).default("Active"),
});

export type CategoryInput = z.infer<typeof CategorySchema>;

// ==============================================================================
// 3. PRODUCT & GALLERY IMAGE VALIDATION
// ==============================================================================

export const ProductImageInputSchema = z.object({
  id: z.string().optional(),
  url: z.string().url("Valid image URL is required"),
  cloudinaryPublicId: z.string().nullable().optional(),
  altText: z
    .string()
    .max(250, "Image ALT text must be 250 characters or fewer")
    .optional(),
  isPrimary: z.boolean().default(false),
  displayOrder: z.number().int().min(0).default(0),
});

export type ProductImageInput = z.infer<typeof ProductImageInputSchema>;

export const ProductSchema = z
  .object({
    name: z.string().min(2, "Product name must be at least 2 characters").trim(),
    slug: z.string().min(2, "Product slug must be at least 2 characters").trim(),
    categoryId: z.string().min(1, "Please select a valid category"),
    shortDescription: z.string().min(10, "Short description must be at least 10 characters"),
    description: z.string().min(20, "Detailed description must be at least 20 characters"),
    origin: z.string().trim().min(2, "Origin details are required (min 2 characters)"),
    variety: z.string().trim().min(2, "Variety / Cultivar is required (min 2 characters)"),
    sizeGrading: z
      .string()
      .trim()
      .min(2, "Size calibration is required (min 2 characters, e.g. 40mm+ or Grade A)"),
    qualityParameters: z.string().min(5, "Quality parameters are required"),
    packagingOptions: z.array(z.string()).min(1, "At least one packaging option is required"),
    moq: z.string().min(2, "Minimum Order Quantity (MOQ) is required"),
    containerCapacity: z.string().min(2, "Container capacity is required"),
    seasonality: z.string().min(2, "Seasonality information is required"),
    storageTemperature: z.string().min(2, "Storage / transit temperature is required"),
    shelfLife: z.string().min(2, "Estimated shelf life is required"),
    status: z.enum(["Active", "Planned", "Seasonal Low", "Draft"]).default("Active"),
    isPlanned: z.boolean().default(false),
    imageUrl: z.string().url("Valid image URL is required").optional(),
    images: z
      .array(ProductImageInputSchema)
      .max(8, "A product gallery supports up to 8 images")
      .optional(),
  })
  .refine(
    (data) => (data.images && data.images.length > 0) || Boolean(data.imageUrl),
    {
      message: "At least one product image is required",
      path: ["images"],
    }
  );

export type ProductInput = z.infer<typeof ProductSchema>;

// ==============================================================================
// 4. B2B ENQUIRY / RFQ VALIDATION
// ==============================================================================

export const EnquirySubmissionSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").trim(),
  companyName: z.string().min(2, "Company name must be at least 2 characters").trim(),
  country: z.string().min(2, "Country of incorporation is required").trim(),
  email: z.string().email("Valid commercial email address is required").trim().toLowerCase(),
  phone: z.string().min(6, "Contact phone number is required").trim(),
  whatsapp: z.string().optional(),
  productId: z.string().optional(),
  productName: z.string().min(2, "Product of interest is required"),
  quantity: z.string().min(1, "Required quantity (MT / Containers) is required"),
  packaging: z.string().min(2, "Preferred packaging option is required"),
  destinationPort: z.string().min(2, "Destination country & discharge port is required"),
  message: z.string().min(5, "Please provide additional specification details"),
});

export type EnquirySubmissionInput = z.infer<typeof EnquirySubmissionSchema>;

export const EnquiryStatusUpdateSchema = z.object({
  status: z.enum([
    "New",
    "Contacted",
    "Quotation Sent",
    "Under Discussion",
    "Converted",
    "Closed",
  ]),
  internalNotes: z.string().optional(),
});

export type EnquiryStatusUpdateInput = z.infer<typeof EnquiryStatusUpdateSchema>;

// ==============================================================================
// 5. CERTIFICATE VALIDATION
// ==============================================================================

export const CertificateSchema = z.object({
  title: z.string().min(2, "Title is required").trim(),
  issuingAuthority: z.string().min(2, "Issuing authority is required").trim(),
  type: z.enum(["Statutory", "Food Safety", "Tax / Corporate", "Per Consignment"]),
  status: z.string().default("Verified & On File"),
  validityDetails: z.string().min(2, "Validity details are required"),
  fileUrl: z.string().optional().nullable(),
  cloudinaryPublicId: z.string().optional().nullable(),
});

export type CertificateInput = z.infer<typeof CertificateSchema>;

// ==============================================================================
// 6. SITE SETTINGS VALIDATION
// ==============================================================================

export const SiteSettingsSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required"),
  phone: z.string().trim().min(5, "Valid contact phone is required"),
  whatsapp: z.string().trim().min(5, "Valid WhatsApp number is required"),
  businessHours: z.string().trim().min(3, "Business hours are required"),
  officialEmail: z.string().trim().min(2, "Official email or placeholder is required"),
  registeredAddress: z.string().trim().min(2, "Registered address or placeholder is required"),
  notificationEmail: z.string().trim().email("Notification email must be a valid email address"),
  defaultCurrency: z.string().trim().min(1),
  defaultUnit: z.string().trim().min(1),
  whatsappWelcomeMsg: z.string().trim().min(5),
  googleMapsEmbedUrl: z.string().trim().optional().default(""),
  googleMapsLink: z.string().trim().optional().default(""),
  cinNumber: z.string().trim().optional().default(""),
  showLeadership: z.union([z.boolean(), z.string()]).optional().default("true"),
  leadershipProfilesJson: z.string().optional(),
  exportTargetRegionsJson: z.string().optional(),
  indianSeaportsJson: z.string().optional(),
  roadCorridorsNote: z.string().trim().optional(),
});

export type SiteSettingsInput = z.infer<typeof SiteSettingsSchema>;

// ==============================================================================
// 7. ADMIN USER MANAGEMENT VALIDATION
// ==============================================================================

export const CreateAdminUserSchema = z.object({
  name: z.string().min(2, "Administrator full name must be at least 2 characters").trim(),
  email: z.string().email("Valid corporate email address required").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Security password must be at least 8 characters long")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[0-9]/, "Password must include at least one number"),
  role: z.enum([
    "SUPER_ADMIN",
    "EXPORT_SALES_MANAGER",
    "DOCUMENTATION_OFFICER",
    "QUALITY_LEAD",
    "Super Admin",
    "Export Sales Manager",
    "Documentation Officer",
    "Quality Lead",
  ]),
});

export type CreateAdminUserInput = z.infer<typeof CreateAdminUserSchema>;

export const UpdateAdminUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z
    .enum([
      "SUPER_ADMIN",
      "EXPORT_SALES_MANAGER",
      "DOCUMENTATION_OFFICER",
      "QUALITY_LEAD",
      "Super Admin",
      "Export Sales Manager",
      "Documentation Officer",
      "Quality Lead",
    ])
    .optional(),
  isActive: z.boolean().optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[0-9]/, "Password must include at least one number")
    .optional(),
});

export type UpdateAdminUserInput = z.infer<typeof UpdateAdminUserSchema>;

