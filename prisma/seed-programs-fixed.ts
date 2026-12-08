import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const FIXED_SLUGS = [
  "infaq-jumat-berkah-makanan-bergizi",
  "infaq-beasiswa-yatim-duafa",
  "bantuan-kelompok-usaha-kecil",
  "infaq-kemanusiaan-dunia-islam",
  "program-kampus-relawan",
  "ramadhan-berbagi-buka-puasa",
  "ramadhan-bingkisan-keluarga-dhuafa",
  "ramadhan-kado-lebaran-anak-yatim",
  "ramadhan-program-itikaf",
  "qurban-berkah",
  "tanggap-bencana-penanggulangan-bencana",
  "bantuan-biaya-pengobatan-dhuafa",
];

async function main() {
  console.log("Replacing categories & programs with the 12 fixed Ar-Rahmah Care programs...");

  // 1. Deactivate all old categories
  await db.category.updateMany({
    where: {
      slug: {
        notIn: [
          "rutin-pemberdayaan",
          "ramadhan-rahmah",
          "idul-adha-qurban",
          "insidental-respons",
        ],
      },
    },
    data: { active: false },
  });

  // 2. Upsert the 4 official program clusters
  const catRutin = await db.category.upsert({
    where: { slug: "rutin-pemberdayaan" },
    update: {
      name: "Program Rutin & Pemberdayaan",
      description: "Klaster Program Rutin & Pemberdayaan Berkelanjutan",
      active: true,
      sortOrder: 1,
    },
    create: {
      slug: "rutin-pemberdayaan",
      name: "Program Rutin & Pemberdayaan",
      description: "Klaster Program Rutin & Pemberdayaan Berkelanjutan",
      active: true,
      sortOrder: 1,
    },
  });

  const catRamadhan = await db.category.upsert({
    where: { slug: "ramadhan-rahmah" },
    update: {
      name: "Ramadhan Rahmah",
      description: 'Klaster Peak Season Ramadhan ("Ramadhan Rahmah, Saling Sayang Selalu")',
      active: true,
      sortOrder: 2,
    },
    create: {
      slug: "ramadhan-rahmah",
      name: "Ramadhan Rahmah",
      description: 'Klaster Peak Season Ramadhan ("Ramadhan Rahmah, Saling Sayang Selalu")',
      active: true,
      sortOrder: 2,
    },
  });

  const catQurban = await db.category.upsert({
    where: { slug: "idul-adha-qurban" },
    update: {
      name: "Qurban Berkah",
      description: 'Klaster Peak Season Idul Adha ("Qurban Berkah Arrahmah Care")',
      active: true,
      sortOrder: 3,
    },
    create: {
      slug: "idul-adha-qurban",
      name: "Qurban Berkah",
      description: 'Klaster Peak Season Idul Adha ("Qurban Berkah Arrahmah Care")',
      active: true,
      sortOrder: 3,
    },
  });

  const catInsidental = await db.category.upsert({
    where: { slug: "insidental-respons" },
    update: {
      name: "Insidental & Respons Cepat",
      description: "Klaster Program Insidental & Respons Cepat",
      active: true,
      sortOrder: 4,
    },
    create: {
      slug: "insidental-respons",
      name: "Insidental & Respons Cepat",
      description: "Klaster Program Insidental & Respons Cepat",
      active: true,
      sortOrder: 4,
    },
  });

  // 3. Replace existing programs safely:
  //    - Archive programs that already have ledger records (donations or disbursements)
  //    - Delete empty legacy programs so admin & catalog stay clean
  const oldPrograms = await db.program.findMany({
    where: { slug: { notIn: FIXED_SLUGS } },
    include: {
      _count: { select: { donations: true, disbursements: true } },
    },
  });

  for (const old of oldPrograms) {
    if (old._count.donations > 0 || old._count.disbursements > 0) {
      await db.program.update({
        where: { id: old.id },
        data: { status: "ARCHIVED", isFeatured: false },
      });
      console.log(`Archived legacy program with ledger history: ${old.slug}`);
    } else {
      await db.program.delete({ where: { id: old.id } });
      console.log(`Deleted unused legacy program: ${old.slug}`);
    }
  }

  // 4. Upsert the 12 fixed programs
  const fixedPrograms = [
    // ── KLASTER 1: RUTIN & PEMBERDAYAAN ──
    {
      slug: "infaq-jumat-berkah-makanan-bergizi",
      title: "Infaq Jumat Berkah & Jumat Berbagi Makanan Bergizi",
      categoryId: catRutin.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar & Sekitarnya",
      coverImage: "/programs/infaq-jumat-berkah-makanan-bergizi.jpg",
      summary:
        "Gerakan rutin mingguan setiap hari Jumat dengan infak fleksibel dan paket makanan bergizi Rp25.000/porsi untuk pekerja harian, dhuafa, lansia, dan santri.",
      beneficiaryDescription:
        "Pekerja sektor informal/harian, keluarga prasejahtera, lansia duafa, musafir, serta santri/jamaah masjid di Makassar dan sekitarnya.",
      usageOfFunds:
        "Paket donasi Rp25.000/porsi: Rp20.000 DSS untuk paket nasi, lauk berprotein, sayur, serta air mineral; Rp5.000 DOP untuk distribusi dan publikasi. Infaq Jumat Berkah nominal bebas dialokasikan sebagai dana sosial fleksibel untuk santunan cepat dan penambahan kuota.",
      body: `Gerakan rutin mingguan setiap hari Jumat yang memadukan dua skema kebaikan di Makassar dan sekitarnya.

### Dua Skema Program
- Infaq Jumat Berkah: infak rutin dengan nominal bebas sebagai dana sosial fleksibel untuk santunan cepat dan penambahan kuota penerima manfaat.
- Jumat Berbagi Makanan Bergizi: paket donasi ditetapkan sebesar Rp25.000/porsi.

### Rincian Alokasi Paket (Rp25.000/porsi)
- Rp20.000 (DSS): pengadaan paket nasi, lauk berprotein, sayur, serta air mineral.
- Rp5.000 (DOP): operasional distribusi dan publikasi kegiatan.

### Sasaran Penerima Manfaat
- Pekerja sektor informal dan pekerja harian.
- Keluarga prasejahtera dan lansia duafa.
- Musafir serta santri dan jamaah masjid di Makassar dan sekitarnya.`,
    },
    {
      slug: "infaq-beasiswa-yatim-duafa",
      title: "Program Infaq Beasiswa Yatim dan Duafa",
      categoryId: catRutin.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar & Daerah Binaan",
      coverImage: "/programs/infaq-beasiswa-yatim-duafa.jpg",
      summary:
        "Program jaminan keberlanjutan akses pendidikan bagi siswa yatim dan duafa jalur internal Arrahmah maupun daerah binaan berdasarkan asesmen lapangan SPARK.",
      beneficiaryDescription:
        "Jalur Internal (siswa yatim/duafa aktif di SDIT, SMPIT, dan SMAIT Arrahmah) dan Jalur Eksternal (anak yatim/duafa usia sekolah di daerah binaan).",
      usageOfFunds:
        "Donasi bersifat fleksibel (infak pendidikan) yang dialokasikan untuk subsidi SPP/iuran sekolah, seragam, buku, alat tulis, dan perlengkapan belajar berdasarkan RAB penyaluran serta hasil asesmen lapangan SPARK.",
      body: `Program jaminan keberlanjutan akses pendidikan untuk memutus rantai kemiskinan antar-generasi.

### Dua Jalur Penerima Manfaat
- Jalur Internal: siswa yatim/duafa aktif di SDIT, SMPIT, dan SMAIT Arrahmah.
- Jalur Eksternal: anak yatim/duafa usia sekolah di daerah binaan.

### Bentuk Alokasi Bantuan
- Subsidi SPP atau iuran sekolah.
- Seragam sekolah, buku, alat tulis, dan perlengkapan belajar.
- Penyaluran ditetapkan berdasarkan RAB penyaluran dan hasil asesmen lapangan tim SPARK.

### Skema Donasi
Donasi bersifat fleksibel (infak pendidikan) sesuai kemampuan dan keikhlasan donatur.`,
    },
    {
      slug: "bantuan-kelompok-usaha-kecil",
      title: "Program Bantuan Kelompok Usaha Kecil",
      categoryId: catRutin.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar & Sekitarnya",
      coverImage: "/programs/bantuan-kelompok-usaha-kecil.jpg",
      summary:
        "Pemberdayaan ekonomi produktif berupa hibah peralatan produksi, bahan baku awal, dan pendampingan usaha mikro beranggotakan 3–10 orang duafa.",
      beneficiaryDescription:
        "Kelompok usaha mikro beranggotakan 3–10 orang dari kalangan duafa atau kepala keluarga rentan.",
      usageOfFunds:
        "Skema alokasi 80% DSS (modal/aset usaha berupa hibah produktif peralatan produksi dan bahan baku awal, bukan pinjaman berbunga) dan 20% DOP (survei, pelatihan, serta pendampingan pembukuan sederhana).",
      body: `Program pemberdayaan ekonomi produktif untuk mentransformasi mustahik menjadi munfiq dengan menyasar kelompok usaha mikro beranggotakan 3–10 orang dari kalangan duafa atau kepala keluarga rentan.

### Bentuk Bantuan & Integrasi Ekosistem
- Hibah produktif (bukan pinjaman berbunga) berupa peralatan produksi dan bahan baku awal.
- Pendampingan pembukuan sederhana untuk menjaga keberlanjutan usaha.
- Mengintegrasikan kelompok kuliner binaan sebagai mitra penyedia paket Jumat Berkah maupun Buka Puasa.

### Skema Alokasi Dana
- 80% DSS (Dana Sosial Salur): modal dan aset usaha kelompok berdasarkan RAB kebutuhan kelompok.
- 20% DOP (Dana Operasional Program): survei kelayakan, pelatihan keterampilan, dan pendampingan berkala.`,
    },
    {
      slug: "infaq-kemanusiaan-dunia-islam",
      title: "Infaq Kemanusiaan Dunia Islam",
      categoryId: catRutin.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Lintas Batas (Mitra Terverifikasi)",
      coverImage: "/programs/infaq-kemanusiaan-dunia-islam.jpg",
      summary:
        "Payung penghimpunan solidaritas lintas batas bagi umat Islam terdampak konflik dan krisis kemanusiaan di Palestina, Suriah, Yaman, Rohingya, dan Sudan.",
      beneficiaryDescription:
        "Masyarakat Muslim yang terdampak konflik, blokade, dan krisis kemanusiaan di Palestina, Suriah, Yaman, Rohingya, Sudan, dan wilayah minoritas Muslim lainnya.",
      usageOfFunds:
        "Disalurkan melalui mitra penyalur terverifikasi untuk bantuan pangan dan air bersih, layanan medis darurat, hunian/perlengkapan musim dingin (winter aid), serta dukungan psikososial anak.",
      body: `Payung penghimpunan solidaritas lintas batas bagi umat Islam yang terdampak konflik, blokade, dan krisis kemanusiaan di Palestina, Suriah, Yaman, Rohingya, Sudan, serta wilayah minoritas Muslim lainnya.

### Pendekatan Kampanye & Penyaluran
- Penamaan kampanye dirancang adaptif sesuai situasi terkini (respons darurat konflik, momentum musiman, maupun solidaritas rutin).
- Nominal donasi bersifat bebas/fleksibel dan disalurkan melalui mitra penyalur terverifikasi.

### Fokus Bantuan
- Bantuan pangan dan akses air bersih.
- Layanan medis darurat.
- Hunian sementara dan perlengkapan musim dingin (winter aid).
- Dukungan psikososial anak-anak terdampak krisis.`,
    },
    {
      slug: "program-kampus-relawan",
      title: "Program Kampus Relawan",
      categoryId: catRutin.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar",
      coverImage: "/programs/program-kampus-relawan.jpg",
      summary:
        "Program kaderisasi dan pengembangan SDM internal untuk mencetak korps relawan SPARK yang berintegritas, berempati, dan terampil di lapangan.",
      beneficiaryDescription:
        "Calon dan anggota korps relawan SPARK Ar-Rahmah Care.",
      usageOfFunds:
        "Didukung melalui alokasi pendanaan internal dan infak pengembangan kerelawanan untuk kelas orientasi nilai, simulasi teknis lapangan, dan praktik terbimbing (field practicum).",
      body: `Program kaderisasi dan pengembangan SDM internal untuk mencetak korps relawan SPARK yang berintegritas, berempati, dan terampil.

### Kurikulum & Tahapan Pembinaan
1. Kelas orientasi nilai kerelawanan dan amanah kemanusiaan.
2. Simulasi teknis lapangan: asesmen kebutuhan, distribusi logistik, storytelling beretika, dan perlindungan anak.
3. Praktik terbimbing (field practicum) pada program penyaluran Ar-Rahmah Care.

### Dukungan Pendanaan
Program ini didukung melalui alokasi pendanaan internal serta infak pengembangan kerelawanan.`,
    },

    // ── KLASTER 2: PEAK SEASON RAMADHAN ──
    {
      slug: "ramadhan-berbagi-buka-puasa",
      title: "Program Berbagi Buka Puasa",
      categoryId: catRamadhan.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar & Sekitarnya",
      coverImage: "/programs/ramadhan-berbagi-buka-puasa.jpg",
      summary:
        "Pilar utama Ramadhan 1448 H menghadirkan hidangan ifthar bergizi (takjil + makanan berat) seharga Rp35.000/paket dari H-1 Ramadhan hingga H-1 Idulfitri.",
      beneficiaryDescription:
        "Keluarga prasejahtera, lansia duafa, pekerja harian, musafir, dan santri panti/pesantren.",
      usageOfFunds:
        "Nilai paket donasi Rp35.000/paket (takjil dan makanan berat lengkap): Rp28.000 (80% DSS) untuk pengadaan makanan dan Rp7.000 (20% DOP) untuk operasional distribusi serta pengemasan.",
      body: `Pilar utama Ramadhan 1448 H (Februari–Maret 2027) dalam klaster "Ramadhan Rahmah, Saling Sayang Selalu" yang menghadirkan hidangan ifthar bergizi mulai H-1 Ramadhan hingga H-1 Idulfitri.

### Nilai Paket & Rincian Alokasi
- Paket Donasi: Rp35.000/paket (terdiri dari takjil dan makanan berat lengkap).
- Rp28.000 (80% DSS): pengadaan makanan ifthar bergizi.
- Rp7.000 (20% DOP): operasional distribusi serta pengemasan.

### Sasaran Penerima Manfaat
Keluarga prasejahtera, lansia duafa, pekerja harian, musafir, dan santri panti asuhan atau pesantren.`,
    },
    {
      slug: "ramadhan-bingkisan-keluarga-dhuafa",
      title: "Program Bingkisan Keluarga Dhuafa",
      categoryId: catRamadhan.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar & Daerah Binaan",
      coverImage: "/programs/ramadhan-bingkisan-keluarga-dhuafa.jpg",
      summary:
        "Paket ketahanan pangan menjelang Idulfitri senilai Rp350.000/paket berisi sembako dan pelengkap hari raya yang disalurkan H-10 hingga H-2 Lebaran.",
      beneficiaryDescription:
        "Keluarga duafa, lansia, janda, dan pekerja berpenghasilan tidak tetap.",
      usageOfFunds:
        "Paket bingkisan bernilai donasi Rp350.000/paket: Rp280.000 (80% DSS) untuk bahan pangan pokok (beras, minyak goreng, gula, tepung/mi) serta pelengkap hari raya; Rp70.000 (20% DOP) untuk survei, logistik, dan dokumentasi.",
      body: `Program ketahanan pangan menjelang Idulfitri yang disalurkan pada H-10 hingga H-2 Lebaran untuk meringankan beban rumah tangga penerima manfaat.

### Nilai Paket & Rincian Alokasi
- Paket Donasi: Rp350.000/paket berisi beras, minyak goreng, gula, tepung/mi, dan pelengkap hari raya.
- Rp280.000 (80% DSS): pengadaan isi paket bahan pangan pokok.
- Rp70.000 (20% DOP): survei kelayakan, logistik pengiriman, dan dokumentasi.

### Waktu Penyaluran & Sasaran
Disalurkan pada H-10 hingga H-2 Lebaran kepada keluarga duafa, lansia, janda, dan pekerja berpenghasilan tidak tetap.`,
    },
    {
      slug: "ramadhan-kado-lebaran-anak-yatim",
      title: "Program Kado Lebaran Anak Yatim",
      categoryId: catRamadhan.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Sekolah Arrahmah, Binaan & Panti Mitra",
      coverImage: "/programs/ramadhan-kado-lebaran-anak-yatim.jpg",
      summary:
        "Aksi memuliakan anak yatim prasejahtera dengan paket kado Rp175.000/anak berisi pakaian muslim baru atau perlengkapan ibadah dan kue Lebaran.",
      beneficiaryDescription:
        "Anak yatim dan yatim piatu prasejahtera (jalur sekolah Arrahmah, daerah binaan, serta panti/komunitas mitra).",
      usageOfFunds:
        "Paket donasi Rp175.000/paket: Rp140.000 (80% DSS) untuk pengadaan pakaian muslim baru atau perlengkapan ibadah dan bingkisan kue Lebaran sesuai usia/ukuran anak; Rp35.000 (20% DOP) untuk asesmen ukuran dan distribusi.",
      body: `Aksi memuliakan anak yatim dan yatim piatu prasejahtera menjelang Idulfitri yang disalurkan pada H-10 hingga H-2 Lebaran.

### Nilai Paket & Rincian Alokasi
- Paket Donasi: Rp175.000/paket berisi pakaian muslim baru atau perlengkapan ibadah serta bingkisan kue Lebaran sesuai usia dan ukuran anak.
- Rp140.000 (80% DSS): pengadaan kado Lebaran anak yatim.
- Rp35.000 (20% DOP): asesmen ukuran anak dan distribusi.

### Sasaran Penerima Manfaat
Anak yatim dan yatim piatu prasejahtera dari jalur sekolah Arrahmah, daerah binaan, serta panti atau komunitas mitra.`,
    },
    {
      slug: "ramadhan-program-itikaf",
      title: "Program I'tikaf",
      categoryId: catRamadhan.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Masjid & Lokasi Binaan",
      coverImage: "/programs/ramadhan-program-itikaf.jpg",
      summary:
        "Layanan pendukung kekhusyukan sepuluh malam terakhir Ramadhan untuk kebutuhan sahur, kudapan malam, kebersihan ibadah, dan perlengkapan mu'takif.",
      beneficiaryDescription:
        "Jamaah, santri, pemuda, dan warga yang melaksanakan i'tikaf di masjid atau lokasi binaan pada malam ke-21 hingga akhir Ramadhan.",
      usageOfFunds:
        "Paket donasi I'tikaf maupun infak fleksibel untuk membiayai konsumsi sahur, minuman hangat/kudapan malam, kebersihan area ibadah, serta perlengkapan penunjang mu'takif dengan pengelolaan transparan berbasis DSS dan DOP.",
      body: `Layanan pendukung kekhusyukan ibadah pada sepuluh malam terakhir Ramadhan (malam ke-21 hingga akhir Ramadhan) bagi jamaah, santri, pemuda, dan warga di masjid atau lokasi binaan.

### Ruang Lingkup Layanan & Penggunaan Dana
- Konsumsi sahur bagi peserta i'tikaf (mu'takif).
- Minuman hangat dan kudapan malam.
- Kebersihan area ibadah serta perlengkapan penunjang mu'takif.

### Skema Pengelolaan
Menghimpun paket donasi I'tikaf maupun infak fleksibel dengan pengelolaan transparan berbasis DSS (Dana Sosial Salur) dan DOP (Dana Operasional Program).`,
    },

    // ── KLASTER 3: PEAK SEASON IDUL ADHA ──
    {
      slug: "qurban-berkah",
      title: "Klaster Program Qurban Berkah",
      categoryId: catQurban.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 450000000,
      locationLabel: "Daerah Binaan & Wilayah Terpencil",
      coverImage: "/programs/qurban-berkah.jpg",
      summary:
        "Fasilitasi ibadah qurban syar'i standar ASUH dengan 4 pilihan paket all-in (Sapi Rp15jt, Kambing Rp3jt, 1/7 Sapi Rp2,3jt, Tabungan Qurban Rp380rb).",
      beneficiaryDescription:
        "Masyarakat daerah binaan, santri penghafal Al-Qur'an, dan warga di wilayah terpencil.",
      usageOfFunds:
        "Target penghimpunan proyeksi Rp450.000.000 (12 ekor sapi, 40 ekor kambing, dan 39 bagian 1/7 sapi). Seluruh paket bersifat all-in: hewan syar'i standar ASUH, perawatan, penyembelihan, kemasan, distribusi, dan laporan dokumentasi personal maksimal H+7.",
      body: `Puncak penghimpunan kedua dalam klaster "Qurban Berkah Arrahmah Care" yang memfasilitasi ibadah qurban syar'i berstandar ASUH (Aman, Sehat, Utuh, Halal) untuk didistribusikan ke daerah binaan, santri penghafal Al-Qur'an, dan wilayah terpencil.

### Target Proyeksi Program
- Proyeksi Penghimpunan: Rp450.000.000
- Target Hewan: 12 ekor sapi, 40 ekor kambing, dan 39 bagian 1/7 sapi.

### Pilihan Paket All-In
1. Qurban Sapi (1 Ekor Utuh): Rp15.000.000
2. Qurban Kambing (1 Ekor): Rp3.000.000
3. Qurban 1/7 Sapi (Patungan): Rp2.300.000 / bagian
4. Tabungan Qurban (Desember 2026 – Hari H): Rp380.000 / setoran (konversi 6–8 kali setoran menjadi paket 1/7 Sapi atau Kambing menjelang Idul Adha)

### Jaminan Layanan All-In
Harga sudah termasuk pengadaan hewan, perawatan, penyembelihan syar'i, pengemasan higienis, distribusi tepat sasaran, serta laporan dokumentasi personal maksimal H+7.`,
    },

    // ── KLASTER 4: INSIDENTAL & RESPONS CEPAT ──
    {
      slug: "tanggap-bencana-penanggulangan-bencana",
      title: "Program Insidental Tanggap Bencana dan Penanggulangan Bencana",
      categoryId: catInsidental.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Sulawesi Selatan & Sekitarnya",
      coverImage: "/programs/tanggap-bencana-penanggulangan-bencana.jpg",
      summary:
        "Jalur respons kemanusiaan cepat (aktivasi maksimal 24 jam pasca-kejadian) untuk banjir, longsor, angin kencang, kebakaran, dan darurat sosial.",
      beneficiaryDescription:
        "Masyarakat terdampak bencana banjir, tanah longsor, angin kencang, kebakaran, atau darurat sosial di Sulawesi Selatan dan sekitarnya.",
      usageOfFunds:
        "Nominal donasi bebas/fleksibel untuk kebutuhan fase tanggap darurat (life-saving: makanan siap santap, air bersih, obat/sanitasi, selimut) hingga pemulihan awal (early recovery).",
      body: `Jalur respons kemanusiaan situasional saat terjadi banjir, longsor, angin kencang, kebakaran, atau darurat sosial di Sulawesi Selatan dan sekitarnya.

### Mekanisme Aktivasi Cepat
Kampanye darurat diaktifkan maksimal 24 jam pasca-kejadian berdasarkan asesmen lapangan terverifikasi.

### Prioritas Penyaluran
- Fase Tanggap Darurat (Life-Saving): makanan siap santap, air bersih, obat-obatan/sanitasi, dan selimut.
- Fase Pemulihan Awal (Early Recovery): dukungan pemulihan pasca-kejadian sesuai asesmen kebutuhan.

### Skema Donasi
Nominal donasi bebas/fleksibel sesuai kemampuan donatur.`,
    },
    {
      slug: "bantuan-biaya-pengobatan-dhuafa",
      title: "Program Insidental Bantuan Biaya Pengobatan Dhuafa",
      categoryId: catInsidental.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: "Makassar & Fasilitas Kesehatan Rujukan",
      coverImage: "/programs/bantuan-biaya-pengobatan-dhuafa.jpg",
      summary:
        "Dukungan biaya medis dan non-medis selektif bagi pasien duafa, lansia, atau tulang punggung keluarga berdasarkan verifikasi tim SPARK.",
      beneficiaryDescription:
        "Pasien duafa, lansia, atau tulang punggung keluarga yang terhambat biaya medis maupun non-medis setelah melalui verifikasi lapangan tim SPARK.",
      usageOfFunds:
        "Disalurkan langsung ke fasilitas kesehatan/apotek/vendor resmi untuk obat dan alkes di luar tanggungan, tindakan medis, transportasi rujukan, hingga nutrisi pemulihan.",
      body: `Dukungan kesehatan selektif dan empatik bagi pasien duafa, lansia, atau tulang punggung keluarga yang terhambat biaya medis maupun non-medis.

### Cakupan Bantuan
- Obat-obatan dan alat kesehatan di luar tanggungan jaminan kesehatan.
- Tindakan medis yang dibutuhkan berdasarkan rujukan.
- Transportasi rujukan pasien serta nutrisi pemulihan.

### Mekanisme Penyaluran Amanah
Penghimpunan dilakukan melalui kampanye insidental per kasus maupun pos dana insidental (nominal bebas), dan bantuan disalurkan langsung ke fasilitas kesehatan, apotek, atau vendor resmi berdasarkan verifikasi lapangan tim SPARK.`,
    },
  ];

  for (const prog of fixedPrograms) {
    await db.program.upsert({
      where: { slug: prog.slug },
      update: prog,
      create: prog,
    });
  }

  console.log("Successfully seeded 4 clusters and 12 fixed programs with cover images.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
