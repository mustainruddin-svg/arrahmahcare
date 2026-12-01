import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  console.log("Seeding 4 official categories & 9 official Ar Rahmah Care programs...");

  // 1. Update tagline in OrganizationSetting without overwriting QRIS or bank details
  await db.organizationSetting.updateMany({
    where: { id: "default" },
    data: {
      tagline: "Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan",
    },
  });

  // 2. Deactivate old sample categories so filter pills only show the 4 official categories
  await db.category.updateMany({
    where: {
      slug: { in: ["pendidikan", "kemanusiaan", "sarana-ibadah", "pangan-sosial"] },
    },
    data: { active: false },
  });

  // 3. Upsert the 4 official categories
  const catPekanan = await db.category.upsert({
    where: { slug: "pekanan" },
    update: {
      name: "Program Pekanan",
      description: "Program kepedulian sosial yang dilaksanakan secara rutin setiap pekan.",
      active: true,
      sortOrder: 1,
    },
    create: {
      slug: "pekanan",
      name: "Program Pekanan",
      description: "Program kepedulian sosial yang dilaksanakan secara rutin setiap pekan.",
      active: true,
      sortOrder: 1,
    },
  });

  const catBulanan = await db.category.upsert({
    where: { slug: "bulanan" },
    update: {
      name: "Program Bulanan",
      description: "Program pembinaan keislaman dan dukungan pendidikan berkelanjutan setiap bulan.",
      active: true,
      sortOrder: 2,
    },
    create: {
      slug: "bulanan",
      name: "Program Bulanan",
      description: "Program pembinaan keislaman dan dukungan pendidikan berkelanjutan setiap bulan.",
      active: true,
      sortOrder: 2,
    },
  });

  const catTahunan = await db.category.upsert({
    where: { slug: "tahunan" },
    update: {
      name: "Program Tahunan",
      description: "Program keagamaan dan kemanusiaan tahunan seperti Ramadan, Zakat Fitrah, dan Qurban.",
      active: true,
      sortOrder: 3,
    },
    create: {
      slug: "tahunan",
      name: "Program Tahunan",
      description: "Program keagamaan dan kemanusiaan tahunan seperti Ramadan, Zakat Fitrah, dan Qurban.",
      active: true,
      sortOrder: 3,
    },
  });

  const catInsidental = await db.category.upsert({
    where: { slug: "insidental" },
    update: {
      name: "Program Insidental",
      description: "Program bantuan berdasarkan kebutuhan mendesak, kondisi darurat, dan tanggap bencana.",
      active: true,
      sortOrder: 4,
    },
    create: {
      slug: "insidental",
      name: "Program Insidental",
      description: "Program bantuan berdasarkan kebutuhan mendesak, kondisi darurat, dan tanggap bencana.",
      active: true,
      sortOrder: 4,
    },
  });

  // 4. Archive old sample seed programs (keep DB rows intact for existing foreign keys)
  await db.program.updateMany({
    where: {
      slug: {
        in: [
          "beasiswa-siswa-yatim-dhuafa",
          "bantuan-pangan-bencana-darurat",
          "renovasi-sarana-musholla-sekolah",
          "sedekah-daging-keluarga-dhuafa",
        ],
      },
    },
    data: {
      status: "ARCHIVED",
      isFeatured: false,
    },
  });

  // 5. Upsert the 9 official programs from Program_Ar_Rahmah_Care_Untuk_Antigravity.md
  const officialPrograms = [
    {
      slug: "jumat-berkah",
      title: "Jumat Berkah",
      categoryId: catPekanan.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Gerakan berbagi makanan kepada masyarakat yang membutuhkan setiap hari Jumat.",
      beneficiaryDescription:
        "Pekerja harian, petugas kebersihan, masyarakat dhuafa, keluarga yang membutuhkan, dan kelompok lain yang ditetapkan berdasarkan hasil pendataan atau verifikasi lapangan.",
      usageOfFunds:
        "Penyediaan makanan siap santap, distribusi paket makanan melalui masjid atau komunitas setempat, serta koordinasi penyaluran.",
      body: `Gerakan Jumat Berkah Ar Rahmah Care — Berbagi di Hari Jumat, Menghadirkan Manfaat bagi Sesama.

Jumat Berkah adalah gerakan berbagi makanan kepada masyarakat yang membutuhkan. Melalui program rutin ini, Ar Rahmah Care mengajak masyarakat membangun kebiasaan bersedekah dan menghadirkan kebahagiaan sederhana bagi sesama.

### Latar Belakang
Sebagian masyarakat masih menghadapi keterbatasan dalam memenuhi kebutuhan pangan sehari-hari. Berbagi makanan menjadi salah satu bentuk kepedulian yang sederhana, langsung, dan dapat dilakukan secara bersama-sama. Program ini juga menjadi ruang partisipasi bagi donatur dan relawan untuk terlibat dalam kegiatan sosial secara rutin.

### Tujuan
- Membantu memenuhi kebutuhan makanan masyarakat yang membutuhkan.
- Menumbuhkan budaya sedekah dan kepedulian sosial.
- Mengajak donatur dan relawan terlibat dalam kegiatan berbagi secara konsisten.

### Bentuk Kegiatan
- Pembagian makanan siap santap.
- Distribusi paket makanan melalui masjid atau komunitas setempat.
- Pelibatan relawan dalam persiapan dan penyaluran.
- Dokumentasi serta laporan pelaksanaan.

### Alur Pelaksanaan
1. Menentukan lokasi dan kelompok penerima manfaat.
2. Menghimpun donasi dan menetapkan jumlah paket sesuai dana yang tersedia.
3. Menyiapkan makanan dan mengoordinasikan relawan.
4. Menyalurkan paket kepada penerima manfaat.
5. Mencatat realisasi penggunaan dana dan jumlah paket.
6. Menyampaikan dokumentasi serta laporan kepada donatur.

### Ajakan Partisipasi
Mari ambil bagian dalam Gerakan Jumat Berkah. Dukungan Anda membantu menghadirkan makanan dan kebahagiaan bagi saudara-saudara kita yang membutuhkan.`,
    },
    {
      slug: "pengajian-bulanan",
      title: "Pengajian Bulanan",
      categoryId: catBulanan.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Majelis pembinaan keislaman dan silaturahmi yang menguatkan kepedulian sosial.",
      beneficiaryDescription:
        "Masyarakat umum, keluarga, orang tua/wali murid, donatur, relawan, dan komunitas yang ingin mengikuti pembinaan keislaman.",
      usageOfFunds:
        "Penyelenggaraan majelis pembinaan keislaman, perlengkapan kegiatan, dan sosialisasi program sosial Ar Rahmah Care.",
      body: `Majelis Kebaikan Ar Rahmah Care — Menguatkan Iman, Menumbuhkan Kepedulian.

Pengajian Bulanan merupakan kegiatan pembinaan keislaman dan silaturahmi yang menjadi ruang belajar, berbagi inspirasi, serta menumbuhkan kepedulian terhadap persoalan sosial di sekitar kita.

### Latar Belakang
Kepedulian sosial perlu tumbuh bersama penguatan nilai keimanan. Melalui pengajian bulanan, Ar Rahmah Care ingin membangun komunitas yang tidak hanya bertumbuh dalam ilmu dan ibadah, tetapi juga tergerak untuk membantu sesama.

### Tujuan
- Menyediakan ruang pembinaan keislaman secara berkala.
- Mempererat silaturahmi masyarakat, donatur, dan relawan.
- Meningkatkan pemahaman tentang zakat, infak, sedekah, dan kepedulian sosial.
- Memperkenalkan program-program Ar Rahmah Care kepada masyarakat.

### Bentuk Kegiatan
- Kajian atau tausiah dengan tema keislaman.
- Pembahasan zakat, infak, sedekah, dan kepedulian sosial.
- Silaturahmi dan penguatan komunitas.
- Sosialisasi program sosial.
- Penggalangan dukungan untuk program tertentu secara sukarela dan transparan.

### Alur Pelaksanaan
1. Menentukan tema, pemateri, waktu, dan lokasi.
2. Menyiapkan publikasi dan pendaftaran peserta bila diperlukan.
3. Menyiapkan tempat, perlengkapan, dan petugas.
4. Melaksanakan pengajian.
5. Mendokumentasikan kegiatan dengan memperhatikan izin peserta.
6. Menyampaikan informasi kegiatan dan laporan singkat.

### Ajakan Partisipasi
Mari hadir dalam Majelis Kebaikan Ar Rahmah Care. Jadikan pertemuan ini sebagai sarana menambah ilmu, mempererat persaudaraan, dan memperluas manfaat bagi sesama.`,
    },
    {
      slug: "beasiswa-bulanan",
      title: "Beasiswa Bulanan",
      categoryId: catBulanan.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Bantuan pendidikan berkelanjutan bagi siswa dari keluarga yang membutuhkan dan memenuhi kriteria.",
      beneficiaryDescription:
        "Siswa yatim atau piatu, siswa dari keluarga dhuafa, siswa berprestasi dari keluarga yang membutuhkan, serta siswa yang berisiko terhambat atau putus sekolah karena kendala ekonomi (ditetapkan berdasarkan kriteria, kelengkapan data, dan hasil verifikasi).",
      usageOfFunds:
        "Bantuan biaya pendidikan, perlengkapan sekolah, bantuan kebutuhan belajar, serta pendampingan atau pembinaan sesuai kapasitas program.",
      body: `Beasiswa Sahabat Pendidikan Ar Rahmah — Bantu Pendidikan Hari Ini, Buka Peluang Masa Depan.

Beasiswa Sahabat Pendidikan Ar Rahmah merupakan bantuan pendidikan berkelanjutan bagi siswa dari keluarga yang membutuhkan dan memenuhi kriteria. Program ini diharapkan membantu siswa tetap bersekolah, belajar dengan baik, dan mengembangkan potensinya.

### Latar Belakang
Keterbatasan ekonomi dapat menjadi hambatan bagi anak untuk memperoleh pendidikan yang layak. Melalui program beasiswa, Ar Rahmah Care mengajak masyarakat bergotong royong menjaga keberlanjutan pendidikan anak-anak yang membutuhkan dukungan.

### Tujuan
- Membantu meringankan beban biaya pendidikan.
- Mendukung keberlanjutan sekolah penerima manfaat.
- Membantu pemenuhan kebutuhan pendidikan.
- Mendorong perkembangan akademik, karakter, dan keagamaan penerima manfaat.

### Bentuk Kegiatan
- Bantuan biaya pendidikan.
- Perlengkapan sekolah.
- Bantuan kebutuhan belajar.
- Pendampingan atau pembinaan sesuai kapasitas program.

### Alur Pelaksanaan
1. Menetapkan kriteria, persyaratan, dan mekanisme seleksi.
2. Menerima usulan atau pendaftaran calon penerima.
3. Memeriksa dokumen dan melakukan verifikasi kondisi.
4. Menetapkan penerima manfaat secara tertulis.
5. Menyalurkan bantuan sesuai peruntukan.
6. Memantau keberlanjutan sekolah dan perkembangan penerima.
7. Menyusun laporan berkala dengan menjaga kerahasiaan data anak.

### Ajakan Partisipasi
Jadilah Sahabat Pendidikan. Dukungan Anda membantu anak-anak yang membutuhkan agar tetap memiliki kesempatan untuk belajar dan meraih masa depan yang lebih baik.

### Catatan Penting
Jangan menampilkan nama lengkap, alamat, nomor identitas, kondisi keluarga secara rinci, atau foto anak tanpa persetujuan wali yang sah.`,
    },
    {
      slug: "zakat-fitrah",
      title: "Zakat Fitrah",
      categoryId: catTahunan.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Layanan penghimpunan dan penyaluran zakat fitrah sesuai ketentuan syariah.",
      beneficiaryDescription:
        "Muzaki (Muslim yang berkewajiban menunaikan zakat fitrah) dan Mustahik (penerima zakat yang termasuk golongan yang berhak sesuai ketentuan syariah).",
      usageOfFunds:
        "Penghimpunan, pendataan muzaki dan mustahik, serta penyaluran zakat fitrah kepada mustahik sesuai ketentuan syariah dan peraturan yang berlaku.",
      body: `Gerakan Zakat Fitrah Ar Rahmah Care — Tunaikan Zakat, Sempurnakan Kepedulian.

Gerakan Zakat Fitrah Ar Rahmah Care merupakan layanan penghimpunan dan penyaluran zakat fitrah pada bulan Ramadan. Pelaksanaannya memperhatikan ketentuan syariah, ketentuan nilai atau takaran yang berlaku, serta tata kelola zakat yang sesuai dengan peraturan.

### Latar Belakang
Zakat fitrah merupakan kewajiban bagi umat Islam yang memenuhi ketentuan. Pengelolaan yang tertib membantu memastikan zakat diterima, dicatat, dan disalurkan kepada mustahik sesuai ketentuan serta dalam waktu yang telah ditetapkan.

### Tujuan
- Memfasilitasi masyarakat dalam menunaikan zakat fitrah.
- Mengelola penerimaan zakat secara tertib dan akuntabel.
- Menyalurkan zakat kepada mustahik sesuai ketentuan.
- Membantu masyarakat yang membutuhkan menjelang Idulfitri.

### Bentuk Kegiatan
- Informasi dan edukasi zakat fitrah.
- Penerimaan zakat sesuai mekanisme resmi.
- Pendataan muzaki dan mustahik.
- Pengelolaan serta penyaluran zakat.
- Pelaporan penerimaan dan penyaluran.

### Alur Pelaksanaan
1. Memastikan legalitas, kewenangan, dan mekanisme pengelolaan zakat.
2. Menetapkan petugas dan prosedur penerimaan.
3. Mengumumkan ketentuan zakat sesuai keputusan otoritas yang berwenang.
4. Menerima dan mencatat zakat.
5. Memverifikasi data mustahik.
6. Menyalurkan zakat sesuai ketentuan dan batas waktu.
7. Melakukan rekonsiliasi serta menyampaikan laporan.

### Ajakan Partisipasi
Tunaikan zakat fitrah melalui pengelolaan yang tertib dan bertanggung jawab. Semoga zakat yang ditunaikan membawa keberkahan dan membantu saudara-saudara kita menyambut Idulfitri.

### Catatan Penting
Status kewenangan pengelola zakat, nilai zakat fitrah tahun berjalan berdasarkan ketetapan otoritas berwenang, lokasi, dan periode penerimaan akan diumumkan resmi setelah dikonfirmasi pengelola sesuai peraturan yang berlaku.`,
    },
    {
      slug: "ramadan-berbagi",
      title: "Ramadan Berbagi",
      categoryId: catTahunan.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Rangkaian program kepedulian selama Ramadan, mulai dari paket pangan hingga santunan.",
      beneficiaryDescription:
        "Keluarga dhuafa, anak yatim, masyarakat yang membutuhkan, dan kelompok penerima lain sesuai kriteria masing-masing kegiatan.",
      usageOfFunds:
        "Paket Ramadan (bahan pangan/sembako), Berbagi Buka Puasa, Santunan Yatim, Penyaluran Fidyah, Tebar Al-Qur'an dan perlengkapan ibadah, serta Zakat, Infak, dan Sedekah sesuai peruntukan.",
      body: `Ramadan Berbagi Ar Rahmah Care — Hadirkan Kebaikan, Luaskan Kebahagiaan di Bulan Ramadan.

Ramadan Berbagi merupakan rangkaian program sosial dan keagamaan Ar Rahmah Care selama bulan Ramadan. Program ini mengajak masyarakat berbagi melalui bantuan pangan, buka puasa, santunan, fidyah, dan kegiatan sosial lainnya sesuai kebutuhan serta ketentuan yang berlaku.

### Latar Belakang
Ramadan menjadi momentum untuk meningkatkan ibadah dan kepedulian. Melalui kampanye terpadu, Ar Rahmah Care mengajak masyarakat menyalurkan sebagian rezekinya agar manfaat Ramadan dapat dirasakan lebih luas.

### Tujuan
- Mengoptimalkan kepedulian dan sedekah masyarakat selama Ramadan.
- Membantu keluarga yang membutuhkan memenuhi kebutuhan pangan.
- Mendukung kegiatan berbagi buka puasa dan santunan.
- Memfasilitasi penyaluran fidyah sesuai ketentuan.
- Memperluas jangkauan penerima manfaat.

### Bentuk Kegiatan
- Paket Ramadan: bantuan bahan pangan atau sembako.
- Berbagi Buka Puasa: penyediaan makanan berbuka.
- Santunan Yatim: bantuan bagi anak yatim sesuai kriteria.
- Penyaluran Fidyah: pengelolaan dan penyaluran fidyah sesuai ketentuan syariah.
- Tebar Al-Qur'an dan Perlengkapan Ibadah: bantuan sarana ibadah sesuai kebutuhan.
- Zakat, Infak, dan Sedekah: penghimpunan serta penyaluran sesuai peruntukan dan ketentuan.

### Alur Pelaksanaan
1. Menentukan tema, jenis kegiatan, target, dan anggaran.
2. Menyiapkan proposal serta materi kampanye.
3. Membuka penghimpunan dana dengan pemisahan pencatatan berdasarkan peruntukan.
4. Memverifikasi penerima manfaat dan kebutuhan lapangan.
5. Melaksanakan distribusi setiap kegiatan.
6. Mencatat penerimaan, penggunaan, dan sisa dana.
7. Menyampaikan laporan program kepada donatur.

### Ajakan Partisipasi
Mari jadikan Ramadan sebagai kesempatan untuk memperluas manfaat. Setiap dukungan Anda membantu menghadirkan kebahagiaan dan meringankan beban saudara-saudara kita.`,
    },
    {
      slug: "qurban",
      title: "Qurban",
      categoryId: catTahunan.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Fasilitasi ibadah qurban dan distribusi manfaatnya kepada masyarakat.",
      beneficiaryDescription:
        "Peserta qurban (masyarakat yang ingin menunaikan ibadah qurban) dan penerima manfaat (masyarakat yang membutuhkan berdasarkan pendataan dan pemetaan distribusi).",
      usageOfFunds:
        "Pendaftaran peserta qurban, pengadaan hewan qurban yang memenuhi ketentuan syariah dan kesehatan, penyembelihan, pengemasan, serta distribusi daging.",
      body: `Qurban Peduli Negeri Ar Rahmah — Berbagi Qurban, Luaskan Kebahagiaan.

Qurban Peduli Negeri merupakan program fasilitasi ibadah qurban dan penyaluran manfaatnya kepada masyarakat. Program ini mengutamakan pemenuhan ketentuan syariah, kesehatan hewan, tata kelola penyembelihan, serta distribusi yang tertib dan tepat sasaran.

### Latar Belakang
Ibadah qurban menjadi momentum berbagi dan mempererat kepedulian sosial. Melalui pengelolaan yang terencana, manfaat qurban diharapkan dapat menjangkau masyarakat yang membutuhkan.

### Tujuan
- Memfasilitasi masyarakat dalam pelaksanaan ibadah qurban.
- Memastikan hewan qurban memenuhi ketentuan syariah dan kesehatan.
- Menyalurkan daging qurban kepada penerima manfaat.
- Mendorong keterlibatan relawan dan mitra dalam kegiatan sosial.

### Bentuk Kegiatan
- Pendaftaran peserta qurban.
- Pengadaan hewan qurban.
- Pemeriksaan kesehatan dan kelayakan hewan.
- Pelaksanaan penyembelihan.
- Pengemasan dan distribusi daging.
- Pelaporan pelaksanaan kepada peserta dan donatur.

### Alur Pelaksanaan
1. Membentuk panitia dan menetapkan SOP.
2. Menentukan mitra peternak serta spesifikasi hewan.
3. Membuka pendaftaran dan menyampaikan informasi biaya secara jelas.
4. Memverifikasi pembayaran dan data peserta.
5. Memastikan kelayakan hewan.
6. Melaksanakan penyembelihan sesuai syariah dan ketentuan kesehatan.
7. Mendistribusikan daging berdasarkan data penerima.
8. Menyampaikan laporan dan dokumentasi.

### Ajakan Partisipasi
Mari tunaikan ibadah qurban melalui pelaksanaan yang tertib dan bertanggung jawab. Semoga qurban menjadi ibadah yang membawa keberkahan dan manfaat bagi masyarakat.

### Catatan Penting
Harga hewan, jenis hewan tahun berjalan, dan lokasi penyembelihan akan diumumkan resmi setelah ditetapkan oleh panitia.`,
    },
    {
      slug: "beasiswa-insidental",
      title: "Beasiswa Insidental",
      categoryId: catInsidental.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Bantuan pendidikan untuk kondisi darurat yang berisiko menghambat atau menghentikan sekolah.",
      beneficiaryDescription:
        "Siswa yang mengalami kondisi khusus: kehilangan orang tua atau pencari nafkah, keluarga mengalami PHK atau penurunan pendapatan drastis, keluarga terdampak bencana atau musibah, atau kondisi darurat lain yang berdampak langsung terhadap keberlanjutan pendidikan.",
      usageOfFunds:
        "Pembayaran kebutuhan pendidikan yang mendesak, perlengkapan sekolah, bantuan transportasi atau kebutuhan belajar, dan bantuan lain yang disetujui berdasarkan hasil asesmen.",
      body: `Beasiswa Peduli Pendidikan — Hadir Saat Dibutuhkan, Menjaga Harapan Pendidikan.

Beasiswa Peduli Pendidikan merupakan bantuan pendidikan untuk siswa yang mengalami kondisi darurat atau perubahan keadaan keluarga yang berpotensi menghambat keberlanjutan sekolah. Bantuan diberikan berdasarkan pengajuan, asesmen, dan verifikasi kebutuhan.

### Latar Belakang
Kondisi keluarga dapat berubah sewaktu-waktu. Kehilangan orang tua, pemutusan hubungan kerja, musibah, atau keadaan ekonomi mendadak dapat membuat siswa kesulitan melanjutkan pendidikan. Program ini disiapkan sebagai bentuk kepedulian terhadap kebutuhan yang membutuhkan penanganan khusus.

### Tujuan
- Membantu siswa yang menghadapi hambatan pendidikan mendadak.
- Mencegah risiko putus sekolah akibat kondisi ekonomi.
- Memberikan dukungan berdasarkan kebutuhan yang terverifikasi.

### Bentuk Kegiatan
- Pembayaran kebutuhan pendidikan yang mendesak.
- Perlengkapan sekolah.
- Bantuan transportasi atau kebutuhan belajar.
- Bantuan lain yang disetujui berdasarkan hasil asesmen.

### Alur Pelaksanaan
1. Menerima pengajuan dari keluarga, sekolah, atau pihak yang mengetahui kondisi calon penerima.
2. Memeriksa kelengkapan informasi dan dokumen.
3. Melakukan asesmen kondisi dan kebutuhan.
4. Menetapkan keputusan bantuan berdasarkan ketersediaan dana.
5. Menyalurkan bantuan sesuai kebutuhan yang disetujui.
6. Melakukan tindak lanjut dan menyusun laporan kasus.

### Ajakan Partisipasi
Bantu hadirkan harapan bagi siswa yang sedang menghadapi masa sulit. Dukungan Anda dapat membantu mereka tetap melanjutkan pendidikan.

### Catatan Penting
Pengajuan tidak otomatis berarti bantuan disetujui. Keputusan ditetapkan setelah asesmen dan mempertimbangkan ketersediaan dana.`,
    },
    {
      slug: "bea-guru",
      title: "Bea Guru",
      categoryId: catInsidental.id,
      isFeatured: false,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Dukungan kesejahteraan dan peningkatan kapasitas guru yang memenuhi kriteria.",
      beneficiaryDescription:
        "Guru atau pendidik yang memenuhi kriteria program, berdasarkan kondisi, kebutuhan, dan hasil verifikasi (Program Insidental/Berdasarkan Kebutuhan).",
      usageOfFunds:
        "Bantuan kebutuhan dasar bagi guru yang membutuhkan, bantuan darurat bagi guru yang tertimpa musibah, dukungan biaya pelatihan atau peningkatan kompetensi, bantuan pendidikan/sertifikasi, dan apresiasi guru berdedikasi.",
      body: `Program Peduli dan Apresiasi Guru — Menguatkan Guru, Menjaga Kebermanfaatan Pendidikan.

Program Bea Guru merupakan bentuk kepedulian terhadap pendidik melalui bantuan kesejahteraan atau dukungan peningkatan kompetensi bagi guru yang memenuhi kriteria. Program ini diarahkan untuk membantu guru menghadapi kebutuhan khusus sekaligus mendukung peningkatan kualitas pendidikan.

### Latar Belakang
Guru memiliki peran penting dalam membangun kualitas generasi. Di sisi lain, sebagian guru dapat menghadapi kendala ekonomi atau membutuhkan dukungan untuk meningkatkan kompetensi. Ar Rahmah Care berupaya menghadirkan dukungan yang tepat berdasarkan kebutuhan dan kemampuan program.

### Tujuan
- Membantu guru yang mengalami kondisi ekonomi atau musibah tertentu.
- Mendukung peningkatan kompetensi dan profesionalitas guru.
- Memberikan apresiasi atas dedikasi pendidik.
- Menguatkan kepedulian masyarakat terhadap kesejahteraan guru.

### Bentuk Kegiatan
- Bantuan kebutuhan dasar bagi guru yang membutuhkan.
- Bantuan darurat bagi guru yang tertimpa musibah.
- Dukungan biaya pelatihan atau peningkatan kompetensi.
- Bantuan pendidikan atau sertifikasi sesuai kriteria.
- Apresiasi bagi guru berdedikasi berdasarkan mekanisme yang ditetapkan.

### Alur Pelaksanaan
1. Menetapkan kriteria dan jenis bantuan.
2. Menerima usulan atau pengajuan calon penerima.
3. Memverifikasi identitas, status pendidik, dan kebutuhan.
4. Menentukan bentuk dan nilai bantuan sesuai ketersediaan dana.
5. Menyalurkan bantuan atau memfasilitasi pelatihan.
6. Memantau manfaat dan menyusun laporan.

### Ajakan Partisipasi
Guru yang kuat akan membantu melahirkan generasi yang lebih baik. Mari bersama menghadirkan kepedulian dan dukungan bagi para pendidik yang membutuhkan.

### Catatan Penting
Program ini bukan pengganti kewajiban penggajian atau tanggung jawab pemberi kerja. Bantuan diberikan berdasarkan kriteria program dan ketersediaan dana.`,
    },
    {
      slug: "bantuan-bencana",
      title: "Bantuan Bencana",
      categoryId: catInsidental.id,
      isFeatured: true,
      status: "PUBLISHED",
      targetAmount: 0,
      locationLabel: null,
      coverImage: null,
      summary:
        "Bantuan kemanusiaan bagi masyarakat terdampak bencana atau musibah.",
      beneficiaryDescription:
        "Masyarakat yang terdampak bencana atau musibah dan telah diverifikasi melalui koordinasi dengan pihak setempat atau mitra kemanusiaan.",
      usageOfFunds:
        "Makanan dan air bersih, paket kebutuhan pokok, pakaian dan perlengkapan dasar yang layak, kebutuhan darurat sesuai asesmen, serta dukungan pemulihan pascabencana.",
      body: `Ar Rahmah Care Tanggap Bencana — Bergerak Bersama, Membantu Sesama.

Ar Rahmah Care Tanggap Bencana merupakan program bantuan kemanusiaan bagi masyarakat yang terdampak bencana alam atau musibah. Program ini berfokus pada verifikasi kebutuhan, penghimpunan bantuan, koordinasi dengan pihak terkait, dan distribusi yang aman serta tepat sasaran.

### Latar Belakang
Bencana dapat menyebabkan masyarakat kehilangan tempat tinggal, akses pangan, air bersih, dan kebutuhan dasar lainnya. Respons yang cepat perlu disertai koordinasi dan verifikasi agar bantuan sesuai dengan kondisi lapangan serta tidak menambah risiko bagi penerima maupun relawan.

### Tujuan
- Membantu memenuhi kebutuhan dasar masyarakat terdampak.
- Menggerakkan donatur dan relawan untuk aksi kemanusiaan.
- Menyalurkan bantuan berdasarkan kebutuhan yang terverifikasi.
- Mendukung proses pemulihan sesuai kapasitas program.

### Bentuk Kegiatan
- Makanan dan air bersih.
- Paket kebutuhan pokok.
- Pakaian dan perlengkapan dasar yang layak.
- Kebutuhan darurat sesuai asesmen.
- Dukungan pemulihan pascabencana sesuai kemampuan dan kebutuhan.

### Alur Pelaksanaan
1. Menerima informasi kejadian dari sumber yang dapat diverifikasi.
2. Mengonfirmasi lokasi, kondisi, dan kebutuhan melalui pihak setempat atau mitra.
3. Menetapkan aktivasi program dan penanggung jawab.
4. Membuka donasi khusus dengan informasi tujuan yang jelas.
5. Menghimpun dan mencatat bantuan.
6. Menyalurkan bantuan melalui jalur yang aman dan terkoordinasi.
7. Mendokumentasikan distribusi dengan menghormati privasi dan martabat korban.
8. Menyampaikan laporan penggunaan dana dan hasil kegiatan.

### Ajakan Partisipasi
Saat saudara kita tertimpa musibah, kepedulian kita dapat menjadi kekuatan untuk bangkit. Mari bergerak bersama membantu masyarakat terdampak melalui Ar Rahmah Care Tanggap Bencana.

### Catatan Penting
Relawan tidak boleh memasuki wilayah berbahaya tanpa koordinasi dan arahan pihak berwenang. Hindari publikasi identitas atau foto korban yang dapat merendahkan martabat atau membahayakan privasi mereka.`,
    },
  ];

  for (const prog of officialPrograms) {
    await db.program.upsert({
      where: { slug: prog.slug },
      update: prog,
      create: prog,
    });
  }

  console.log("Done! 4 categories and 9 official programs are live in PostgreSQL.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
