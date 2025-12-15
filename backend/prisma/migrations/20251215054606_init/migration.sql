-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'ADMIN_OPD', 'KEPALA_OPD', 'KEPALA_BIDANG', 'KEPALA_SEKSI', 'STAFF', 'ARSIPARIS', 'AUDITOR');

-- CreateEnum
CREATE TYPE "JenisNaskah" AS ENUM ('PERATURAN_DAERAH', 'PERATURAN_KEPALA_DAERAH', 'PERATURAN_BERSAMA', 'INSTRUKSI', 'SURAT_EDARAN', 'SOP', 'SURAT_DINAS', 'NOTA_DINAS', 'MEMORANDUM', 'SURAT_UNDANGAN', 'SURAT_KETERANGAN', 'SURAT_PERINTAH', 'SURAT_TUGAS', 'SURAT_KUASA', 'BERITA_ACARA', 'SKMT', 'SURAT_IZIN', 'PERJANJIAN', 'LAPORAN', 'TELAAHAN_STAF', 'PENGUMUMAN');

-- CreateEnum
CREATE TYPE "KategoriNaskah" AS ENUM ('ARAHAN', 'KORESPONDENSI', 'KHUSUS');

-- CreateEnum
CREATE TYPE "TingkatUrgensi" AS ENUM ('BIASA', 'SEGERA', 'SANGAT_SEGERA');

-- CreateEnum
CREATE TYPE "TingkatKeamanan" AS ENUM ('BIASA', 'TERBATAS', 'RAHASIA', 'SANGAT_RAHASIA');

-- CreateEnum
CREATE TYPE "SifatSurat" AS ENUM ('INTERNAL', 'EKSTERNAL');

-- CreateEnum
CREATE TYPE "StatusDokumen" AS ENUM ('DRAFT', 'MENUNGGU_PARAF', 'MENUNGGU_TANDA_TANGAN', 'MENUNGGU_PENOMORAN', 'TERKIRIM', 'DITERIMA', 'DISPOSISI', 'PROSES', 'SELESAI', 'ARSIP');

-- CreateEnum
CREATE TYPE "StatusDisposisi" AS ENUM ('BELUM_DIBACA', 'SUDAH_DIBACA', 'DIPROSES', 'SELESAI', 'DITERUSKAN');

-- CreateEnum
CREATE TYPE "JenisTTE" AS ENUM ('TERSERTIFIKASI', 'TIDAK_TERSERTIFIKASI');

-- CreateEnum
CREATE TYPE "NasibAkhirArsip" AS ENUM ('PERMANEN', 'MUSNAH');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "nip" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jabatan" TEXT NOT NULL,
    "pangkat" TEXT,
    "golongan" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'STAFF',
    "organization_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" TEXT NOT NULL,
    "kode_opd" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "singkatan" TEXT,
    "alamat" TEXT,
    "telepon" TEXT,
    "email" TEXT,
    "website" TEXT,
    "logo_url" TEXT,
    "parent_id" TEXT,
    "level" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "classifications" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT,
    "parent_id" TEXT,
    "retensi_aktif" INTEGER NOT NULL DEFAULT 2,
    "retensi_inaktif" INTEGER NOT NULL DEFAULT 5,
    "nasib_akhir" "NasibAkhirArsip" NOT NULL DEFAULT 'MUSNAH',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "classifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "nomor_surat" TEXT,
    "jenis_naskah" "JenisNaskah" NOT NULL,
    "kategori_naskah" "KategoriNaskah" NOT NULL,
    "perihal" TEXT NOT NULL,
    "tanggal_surat" TIMESTAMP(3) NOT NULL,
    "tanggal_terima" TIMESTAMP(3),
    "tingkat_urgensi" "TingkatUrgensi" NOT NULL DEFAULT 'BIASA',
    "tingkat_keamanan" "TingkatKeamanan" NOT NULL DEFAULT 'BIASA',
    "sifat_surat" "SifatSurat" NOT NULL DEFAULT 'INTERNAL',
    "classification_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "creator_id" TEXT NOT NULL,
    "penandatangan_id" TEXT,
    "status" "StatusDokumen" NOT NULL DEFAULT 'DRAFT',
    "lampiran_count" INTEGER NOT NULL DEFAULT 0,
    "file_path" TEXT,
    "file_size" BIGINT,
    "hash_dokumen" TEXT,
    "qr_code" TEXT,
    "tujuan" TEXT,
    "tembusan" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isi_surat" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_signatures" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "jenis_tte" "JenisTTE" NOT NULL,
    "level" TEXT NOT NULL,
    "sertifikat_id" TEXT,
    "signature_data" TEXT,
    "signed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip_address" TEXT,
    "metadata" JSONB,

    CONSTRAINT "document_signatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispositions" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "from_user_id" TEXT NOT NULL,
    "to_user_id" TEXT NOT NULL,
    "parent_id" TEXT,
    "instruksi" TEXT NOT NULL,
    "catatan" TEXT,
    "deadline" TIMESTAMP(3),
    "status" "StatusDisposisi" NOT NULL DEFAULT 'BELUM_DIBACA',
    "read_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dispositions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attachments" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "file_size" BIGINT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "hash_file" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_logs" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "detail" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "letter_numbers" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "nomor_terakhir" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "letter_numbers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_templates" (
    "id" TEXT NOT NULL,
    "jenis_naskah" "JenisNaskah" NOT NULL,
    "nama_template" TEXT NOT NULL,
    "kop_surat" JSONB,
    "format_body" JSONB,
    "format_footer" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disposition_templates" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "instruksi" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "disposition_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_nip_key" ON "users"("nip");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_key" ON "refresh_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_kode_opd_key" ON "organizations"("kode_opd");

-- CreateIndex
CREATE UNIQUE INDEX "classifications_kode_key" ON "classifications"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "documents_nomor_surat_key" ON "documents"("nomor_surat");

-- CreateIndex
CREATE INDEX "documents_nomor_surat_idx" ON "documents"("nomor_surat");

-- CreateIndex
CREATE INDEX "documents_organization_id_status_idx" ON "documents"("organization_id", "status");

-- CreateIndex
CREATE INDEX "documents_tanggal_surat_idx" ON "documents"("tanggal_surat");

-- CreateIndex
CREATE INDEX "dispositions_document_id_to_user_id_idx" ON "dispositions"("document_id", "to_user_id");

-- CreateIndex
CREATE INDEX "document_logs_document_id_timestamp_idx" ON "document_logs"("document_id", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "letter_numbers_organization_id_tahun_key" ON "letter_numbers"("organization_id", "tahun");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "classifications" ADD CONSTRAINT "classifications_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "classifications"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_classification_id_fkey" FOREIGN KEY ("classification_id") REFERENCES "classifications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_signatures" ADD CONSTRAINT "document_signatures_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_signatures" ADD CONSTRAINT "document_signatures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispositions" ADD CONSTRAINT "dispositions_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispositions" ADD CONSTRAINT "dispositions_from_user_id_fkey" FOREIGN KEY ("from_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispositions" ADD CONSTRAINT "dispositions_to_user_id_fkey" FOREIGN KEY ("to_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispositions" ADD CONSTRAINT "dispositions_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "dispositions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_logs" ADD CONSTRAINT "document_logs_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_logs" ADD CONSTRAINT "document_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letter_numbers" ADD CONSTRAINT "letter_numbers_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
