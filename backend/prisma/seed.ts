import { PrismaClient, UserRole, NasibAkhirArsip } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Seed Organizations (OPD)
  const sekretariatDaerah = await prisma.organization.create({
    data: {
      kodeOpd: '001',
      nama: 'Sekretariat Daerah',
      singkatan: 'SETDA',
      alamat: 'Jl. Pemuda No. 1',
      telepon: '(021) 1234567',
      email: 'setda@pemda.go.id',
      level: 1,
    },
  });

  const dinasPendidikan = await prisma.organization.create({
    data: {
      kodeOpd: '400',
      nama: 'Dinas Pendidikan',
      singkatan: 'DISDIK',
      alamat: 'Jl. Pendidikan No. 10',
      telepon: '(021) 2345678',
      email: 'disdik@pemda.go.id',
      level: 2,
      parentId: sekretariatDaerah.id,
    },
  });

  const dinasKesehatan = await prisma.organization.create({
    data: {
      kodeOpd: '401',
      nama: 'Dinas Kesehatan',
      singkatan: 'DINKES',
      alamat: 'Jl. Kesehatan No. 20',
      telepon: '(021) 3456789',
      email: 'dinkes@pemda.go.id',
      level: 2,
      parentId: sekretariatDaerah.id,
    },
  });

  console.log('✅ Organizations seeded');

  // Seed Classifications (Kode Klasifikasi Arsip - Permendagri 83/2022)
  const classifications = [
    // 000 - UMUM
    { kode: '000', nama: 'UMUM', deskripsi: 'Naskah dinas umum', retensiAktif: 2, retensiInaktif: 5, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '001', nama: 'Persuratan', deskripsi: 'Surat menyurat umum', parentKode: '000', retensiAktif: 1, retensiInaktif: 2, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '010', nama: 'Organisasi dan Tatalaksana', deskripsi: 'Struktur organisasi dan tata kerja', parentKode: '000', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '011', nama: 'Peraturan/Ketentuan', deskripsi: 'Peraturan internal', parentKode: '000', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '020', nama: 'Perencanaan', deskripsi: 'Dokumen perencanaan', parentKode: '000', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '030', nama: 'Laporan', deskripsi: 'Laporan kegiatan', parentKode: '000', retensiAktif: 2, retensiInaktif: 5, nasibAkhir: NasibAkhirArsip.MUSNAH },
    
    // 100 - PEMERINTAHAN
    { kode: '100', nama: 'PEMERINTAHAN', deskripsi: 'Urusan pemerintahan', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '100.1', nama: 'Kebijakan Pemerintahan', deskripsi: 'Kebijakan umum pemerintahan', parentKode: '100', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '110', nama: 'Otonomi Daerah', deskripsi: 'Urusan otonomi daerah', parentKode: '100', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '120', nama: 'Pemerintahan Umum', deskripsi: 'Urusan pemerintahan umum', parentKode: '100', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    
    // 200 - POLITIK
    { kode: '200', nama: 'POLITIK', deskripsi: 'Urusan politik', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '210', nama: 'Partai Politik', deskripsi: 'Hubungan dengan parpol', parentKode: '200', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '220', nama: 'Pemilihan Umum', deskripsi: 'Kegiatan pemilu', parentKode: '200', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    
    // 300 - KEAMANAN DAN KETERTIBAN
    { kode: '300', nama: 'KEAMANAN DAN KETERTIBAN', deskripsi: 'Urusan keamanan dan ketertiban', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '310', nama: 'Ketentraman', deskripsi: 'Urusan ketentraman', parentKode: '300', retensiAktif: 2, retensiInaktif: 5, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '320', nama: 'Perlindungan Masyarakat', deskripsi: 'Linmas', parentKode: '300', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    
    // 400 - KESEJAHTERAAN RAKYAT
    { kode: '400', nama: 'KESEJAHTERAAN RAKYAT', deskripsi: 'Urusan kesejahteraan rakyat', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '400.1', nama: 'Pendidikan', deskripsi: 'Urusan pendidikan', parentKode: '400', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '400.2', nama: 'Kesehatan', deskripsi: 'Urusan kesehatan', parentKode: '400', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '400.3', nama: 'Sosial', deskripsi: 'Urusan sosial', parentKode: '400', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '400.4', nama: 'Kebudayaan', deskripsi: 'Urusan kebudayaan', parentKode: '400', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '400.5', nama: 'Keagamaan', deskripsi: 'Urusan keagamaan', parentKode: '400', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    
    // 500 - PEREKONOMIAN
    { kode: '500', nama: 'PEREKONOMIAN', deskripsi: 'Urusan perekonomian', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '510', nama: 'Pertanian', deskripsi: 'Urusan pertanian', parentKode: '500', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '520', nama: 'Perikanan', deskripsi: 'Urusan perikanan', parentKode: '500', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '530', nama: 'Perdagangan', deskripsi: 'Urusan perdagangan', parentKode: '500', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '540', nama: 'Perindustrian', deskripsi: 'Urusan perindustrian', parentKode: '500', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    
    // 600 - PEKERJAAN UMUM
    { kode: '600', nama: 'PEKERJAAN UMUM', deskripsi: 'Urusan pekerjaan umum', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '610', nama: 'Jalan dan Jembatan', deskripsi: 'Infrastruktur jalan dan jembatan', parentKode: '600', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '620', nama: 'Pengairan', deskripsi: 'Urusan pengairan', parentKode: '600', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '630', nama: 'Tata Ruang', deskripsi: 'Penataan ruang', parentKode: '600', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    
    // 700 - PENGAWASAN
    { kode: '700', nama: 'PENGAWASAN', deskripsi: 'Urusan pengawasan', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '710', nama: 'Pengawasan Internal', deskripsi: 'Pengawasan internal', parentKode: '700', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '720', nama: 'Pengawasan Eksternal', deskripsi: 'Pengawasan eksternal', parentKode: '700', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    
    // 800 - KEPEGAWAIAN
    { kode: '800', nama: 'KEPEGAWAIAN', deskripsi: 'Urusan kepegawaian', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '810', nama: 'Formasi dan Pengadaan', deskripsi: 'Formasi dan pengadaan pegawai', parentKode: '800', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '820', nama: 'Mutasi', deskripsi: 'Mutasi pegawai', parentKode: '800', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '830', nama: 'Pembinaan', deskripsi: 'Pembinaan pegawai', parentKode: '800', retensiAktif: 3, retensiInaktif: 7, nasibAkhir: NasibAkhirArsip.MUSNAH },
    { kode: '840', nama: 'Kesejahteraan Pegawai', deskripsi: 'Kesejahteraan pegawai', parentKode: '800', retensiAktif: 5, retensiInaktif: 10, nasibAkhir: NasibAkhirArsip.PERMANEN },
    
    // 900 - KEUANGAN
    { kode: '900', nama: 'KEUANGAN', deskripsi: 'Urusan keuangan', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '910', nama: 'Anggaran', deskripsi: 'Penganggaran', parentKode: '900', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '920', nama: 'Perbendaharaan', deskripsi: 'Perbendaharaan', parentKode: '900', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '930', nama: 'Akuntansi', deskripsi: 'Akuntansi dan pelaporan', parentKode: '900', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
    { kode: '940', nama: 'Pendapatan Daerah', deskripsi: 'Pendapatan daerah', parentKode: '900', retensiAktif: 10, retensiInaktif: 20, nasibAkhir: NasibAkhirArsip.PERMANEN },
  ];

  const classificationMap = new Map<string, string>();
  
  for (const c of classifications) {
    const parentId = c.parentKode ? classificationMap.get(c.parentKode) : null;
    const created = await prisma.classification.create({
      data: {
        kode: c.kode,
        nama: c.nama,
        deskripsi: c.deskripsi,
        retensiAktif: c.retensiAktif,
        retensiInaktif: c.retensiInaktif,
        nasibAkhir: c.nasibAkhir,
        parentId: parentId,
      },
    });
    classificationMap.set(c.kode, created.id);
  }

  console.log('✅ Classifications seeded');

  // Seed Users
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.user.createMany({
    data: [
      {
        nip: '199001012020011001',
        email: 'superadmin@pemda.go.id',
        password: hashedPassword,
        nama: 'Super Administrator',
        jabatan: 'Administrator Sistem',
        role: UserRole.SUPER_ADMIN,
        organizationId: sekretariatDaerah.id,
      },
      {
        nip: '198505152010011001',
        email: 'sekda@pemda.go.id',
        password: hashedPassword,
        nama: 'Dr. H. Ahmad Sudirman, M.Si',
        jabatan: 'Sekretaris Daerah',
        pangkat: 'Pembina Utama Madya',
        golongan: 'IV/d',
        role: UserRole.KEPALA_OPD,
        organizationId: sekretariatDaerah.id,
      },
      {
        nip: '198712202012011002',
        email: 'kadisdik@pemda.go.id',
        password: hashedPassword,
        nama: 'Drs. Bambang Sutrisno, M.Pd',
        jabatan: 'Kepala Dinas Pendidikan',
        pangkat: 'Pembina Tingkat I',
        golongan: 'IV/b',
        role: UserRole.KEPALA_OPD,
        organizationId: dinasPendidikan.id,
      },
      {
        nip: '199003152015012001',
        email: 'kabid.paud@pemda.go.id',
        password: hashedPassword,
        nama: 'Siti Rahayu, S.Pd, M.Pd',
        jabatan: 'Kepala Bidang PAUD',
        pangkat: 'Pembina',
        golongan: 'IV/a',
        role: UserRole.KEPALA_BIDANG,
        organizationId: dinasPendidikan.id,
      },
      {
        nip: '199205102018011003',
        email: 'staff.disdik@pemda.go.id',
        password: hashedPassword,
        nama: 'Andi Wijaya, S.Kom',
        jabatan: 'Pengelola Sistem Informasi',
        pangkat: 'Penata Muda Tk.I',
        golongan: 'III/b',
        role: UserRole.STAFF,
        organizationId: dinasPendidikan.id,
      },
      {
        nip: '198808082012012001',
        email: 'arsiparis@pemda.go.id',
        password: hashedPassword,
        nama: 'Dewi Kartika, S.IP',
        jabatan: 'Arsiparis Ahli Muda',
        pangkat: 'Penata',
        golongan: 'III/c',
        role: UserRole.ARSIPARIS,
        organizationId: sekretariatDaerah.id,
      },
    ],
  });

  console.log('✅ Users seeded');

  // Seed Disposition Templates
  await prisma.dispositionTemplate.createMany({
    data: [
      { nama: 'Untuk ditindaklanjuti', instruksi: 'Mohon ditindaklanjuti sesuai ketentuan yang berlaku' },
      { nama: 'Untuk diproses', instruksi: 'Mohon diproses dan dilaporkan hasilnya' },
      { nama: 'Untuk diketahui', instruksi: 'Untuk diketahui dan menjadi perhatian' },
      { nama: 'Untuk diarsipkan', instruksi: 'Setelah selesai mohon diarsipkan' },
      { nama: 'Untuk dijadwalkan', instruksi: 'Mohon dijadwalkan dan dikoordinasikan pelaksanaannya' },
      { nama: 'Untuk dipelajari', instruksi: 'Mohon dipelajari dan disiapkan bahan tanggapannya' },
      { nama: 'Untuk dihadiri', instruksi: 'Mohon dihadiri atau diwakili' },
      { nama: 'Untuk koordinasi', instruksi: 'Mohon dikoordinasikan dengan unit terkait' },
      { nama: 'Segera', instruksi: 'Mohon segera ditindaklanjuti (prioritas)' },
      { nama: 'Untuk laporan', instruksi: 'Mohon disiapkan laporannya' },
    ],
  });

  console.log('✅ Disposition templates seeded');

  // Seed Document Templates (sesuai Lampiran Permendagri 1/2023)
  await prisma.documentTemplate.createMany({
    data: [
      {
        jenisNaskah: 'SURAT_DINAS',
        namaTemplate: 'Surat Dinas Resmi',
        kopSurat: {
          showLogo: true,
          showNamaInstansi: true,
          showAlamat: true,
          showTelepon: true,
          showEmail: true,
          showWebsite: true,
        },
        formatBody: {
          fields: ['nomor', 'sifat', 'lampiran', 'hal', 'kepada', 'isi', 'penutup'],
          alignment: 'justify',
        },
        formatFooter: {
          showTtd: true,
          showNamaPejabat: true,
          showNip: true,
          showTembusan: true,
        },
      },
      {
        jenisNaskah: 'NOTA_DINAS',
        namaTemplate: 'Nota Dinas Internal',
        kopSurat: {
          showLogo: false,
          showNamaInstansi: true,
          headerText: 'NOTA DINAS',
        },
        formatBody: {
          fields: ['kepada', 'dari', 'tanggal', 'nomor', 'sifat', 'hal', 'isi'],
          alignment: 'justify',
        },
        formatFooter: {
          showTtd: true,
          showNamaPejabat: true,
          showNip: true,
        },
      },
      {
        jenisNaskah: 'SURAT_UNDANGAN',
        namaTemplate: 'Surat Undangan Rapat',
        kopSurat: {
          showLogo: true,
          showNamaInstansi: true,
          showAlamat: true,
        },
        formatBody: {
          fields: ['nomor', 'lampiran', 'hal', 'kepada', 'isi', 'waktu', 'tempat', 'acara'],
          alignment: 'justify',
        },
        formatFooter: {
          showTtd: true,
          showNamaPejabat: true,
          showNip: true,
        },
      },
      {
        jenisNaskah: 'SURAT_TUGAS',
        namaTemplate: 'Surat Tugas',
        kopSurat: {
          showLogo: true,
          showNamaInstansi: true,
          headerText: 'SURAT TUGAS',
        },
        formatBody: {
          fields: ['nomor', 'dasar', 'menugaskan', 'nama', 'nip', 'pangkat', 'jabatan', 'untuk', 'waktu'],
          alignment: 'justify',
        },
        formatFooter: {
          showTtd: true,
          showNamaPejabat: true,
          showNip: true,
        },
      },
      {
        jenisNaskah: 'SURAT_KETERANGAN',
        namaTemplate: 'Surat Keterangan',
        kopSurat: {
          showLogo: true,
          showNamaInstansi: true,
          headerText: 'SURAT KETERANGAN',
        },
        formatBody: {
          fields: ['nomor', 'yang_bertanda_tangan', 'menerangkan', 'nama', 'data_diri', 'keterangan'],
          alignment: 'justify',
        },
        formatFooter: {
          showTtd: true,
          showNamaPejabat: true,
          showNip: true,
        },
      },
    ],
  });

  console.log('✅ Document templates seeded');
  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
