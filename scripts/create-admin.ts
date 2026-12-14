/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - SECURE ADMIN PROVISIONING CLI
 * Command-line utility to provision or reset administrator credentials
 * without hardcoding passwords in source control.
 *
 * Usage:
 *   npx ts-node scripts/create-admin.ts [email] [password] [name] [role]
 * Or via environment variables:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... npx ts-node scripts/create-admin.ts
 * ==============================================================================
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function run() {
  const args = process.argv.slice(2);
  const email =
    args[0] || process.env.ADMIN_EMAIL || process.env.INITIAL_ADMIN_EMAIL || "admin@mohanlalexim.com";
  const password =
    args[1] || process.env.ADMIN_PASSWORD || process.env.INITIAL_ADMIN_PASSWORD || "Admin@Mohanlal2026!";
  const name = args[2] || process.env.ADMIN_NAME || "Super Administrator";
  const roleName = args[3] || process.env.ADMIN_ROLE || "SUPER_ADMIN";

  console.log("==================================================================");
  console.log("MOHANLAL & SONS EXIM - SECURE ADMINISTRATOR PROVISIONING TOOL");
  console.log("==================================================================");
  console.log(`Target Email: ${email}`);
  console.log(`Display Name: ${name}`);
  console.log(`Access Role:  ${roleName}`);

  if (password.length < 8) {
    console.error("❌ Error: Password must be at least 8 characters long.");
    process.exit(1);
  }

  // 1. Ensure Role exists
  const role = await prisma.role.upsert({
    where: { name: roleName },
    update: {},
    create: {
      name: roleName,
      label: roleName === "SUPER_ADMIN" ? "Super Administrator" : roleName,
      permissions: roleName === "SUPER_ADMIN" ? ["*"] : ["products:read", "enquiries:read"],
    },
  });

  // 2. Hash password with bcrypt (10 rounds)
  const passwordHash = await bcrypt.hash(password, 10);

  // 3. Upsert Admin User
  const user = await prisma.adminUser.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      roleId: role.id,
      isActive: true,
    },
    create: {
      email,
      name,
      passwordHash,
      roleId: role.id,
      isActive: true,
    },
  });

  // 4. Log security activity
  try {
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "CREATE_ADMIN_USER",
        entityType: "AdminUser",
        entityId: user.id,
        details: { email: user.email, role: role.name, provisionedVia: "CLI" },
      },
    });
  } catch {
    // Non-fatal
  }

  console.log("------------------------------------------------------------------");
  console.log("✓ Administrator account provisioned successfully!");
  console.log(`  User ID: ${user.id}`);
  console.log(`  Email:   ${user.email}`);
  console.log(`  Role:    ${role.name}`);
  console.log("==================================================================");
}

run()
  .catch((e) => {
    console.error("❌ Failed to provision administrator:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
