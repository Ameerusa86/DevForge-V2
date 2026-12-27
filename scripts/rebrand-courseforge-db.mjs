import { readFileSync } from "fs";
import { resolve } from "path";
import pg from "pg";

function loadEnvFile(filePath) {
  try {
    const content = readFileSync(filePath, "utf8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // ignore missing env files
  }
}

loadEnvFile(resolve(process.cwd(), ".env.local"));
loadEnvFile(resolve(process.cwd(), ".env"));

const connectionString =
  process.env.DIRECT_URL ||
  process.env.SUPABASE_DATABASE_URL ||
  process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ No database connection string found.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });

async function main() {
  console.log("🔌 Connecting to PostgreSQL...");
  await client.connect();

  // 1. Update contact_settings column default and any legacy support@devforge.com rows
  await client.query(`
    ALTER TABLE "contact_settings"
    ALTER COLUMN "email" SET DEFAULT 'support@courseforge.com';
  `);
  const contactRes = await client.query(`
    UPDATE "contact_settings"
    SET "email" = 'support@courseforge.com', "updatedAt" = NOW()
    WHERE LOWER("email") = 'support@devforge.com'
    RETURNING "id", "email";
  `);
  console.log(`✅ Updated ${contactRes.rowCount} contact_settings row(s).`);

  // 2. Update platform_setting JSON general.platformName & general.supportEmail
  const settingsRes = await client.query(`
    SELECT "id", "settings" FROM "platform_setting" WHERE "id" = 'default';
  `);
  if (settingsRes.rowCount > 0) {
    const current = settingsRes.rows[0].settings || {};
    const general = { ...(current.general || {}) };
    let changed = false;

    if (typeof general.platformName === "string" && /devforge/i.test(general.platformName)) {
      general.platformName = general.platformName.replace(/devforge/gi, "CourseForge");
      changed = true;
    }
    if (typeof general.supportEmail === "string" && /devforge\.com/i.test(general.supportEmail)) {
      general.supportEmail = general.supportEmail.replace(/devforge\.com/gi, "courseforge.com");
      changed = true;
    }

    if (changed) {
      await client.query(
        `UPDATE "platform_setting" SET "settings" = $1::jsonb, "updatedAt" = NOW() WHERE "id" = 'default';`,
        [JSON.stringify({ ...current, general })]
      );
      console.log("✅ Updated platform_setting 'default' JSON row.");
    } else {
      console.log("ℹ️ platform_setting 'default' already up to date (or customized).");
    }
  } else {
    console.log("ℹ️ No platform_setting 'default' row yet; code defaults will apply.");
  }

  // 3. Update any contact_faq rows mentioning DevForge
  const faqRes = await client.query(`
    UPDATE "contact_faq"
    SET
      "question" = REGEXP_REPLACE("question", 'DevForge', 'CourseForge', 'gi'),
      "answer" = REGEXP_REPLACE("answer", 'DevForge', 'CourseForge', 'gi'),
      "updatedAt" = NOW()
    WHERE "question" ~* 'DevForge' OR "answer" ~* 'DevForge'
    RETURNING "id";
  `);
  console.log(`✅ Updated ${faqRes.rowCount} contact_faq row(s).`);

  await client.end();
  console.log("🎉 CourseForge database rebrand sync complete.");
}

main().catch((err) => {
  console.error("❌ Database sync error:", err);
  process.exit(1);
});
