-- AlterTable: Update default contact support email for CourseForge rebrand
ALTER TABLE "contact_settings" ALTER COLUMN "email" SET DEFAULT 'support@courseforge.com';
