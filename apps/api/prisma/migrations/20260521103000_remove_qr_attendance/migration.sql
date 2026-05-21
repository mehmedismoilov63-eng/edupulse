-- Remove QR-based attendance entirely. Manual attendance only.
ALTER TABLE "attendances" DROP COLUMN IF EXISTS "isQrScanned";
ALTER TABLE "attendances" DROP COLUMN IF EXISTS "scannedAt";

ALTER TABLE "centers" DROP COLUMN IF EXISTS "qrAttendance";

DROP TABLE IF EXISTS "qr_sessions";
