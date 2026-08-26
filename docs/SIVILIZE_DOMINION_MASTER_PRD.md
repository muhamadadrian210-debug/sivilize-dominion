# PART A: SIVILIZE DOMINION — MASTER PRD

## 1. Product Vision
Sivilize Dominion adalah game 3D board strategy kompetitif terkemuka di dunia yang mengintegrasikan progresi geografis dunia nyata, menciptakan ekosistem kompetitif yang mendalam mulai dari tingkat kota hingga kejuaraan dunia, dengan ekonomi dan strategi yang berfokus pada interaksi pemain. Sivilize Dominion adalah IP ORIGINAL milik Sivilize Corp Indonesia, dirancang sebagai produk premium, *esports-ready*, dan tidak memiliki kaitan dengan properti intelektual lain seperti Monopoly.

## 2. Product Goals
- Membangun ekosistem multiplayer kompetitif berbasis *Global Geographic Engine* yang nyata.
- Menghadirkan permainan papan 3D premium lintas platform (Mobile & Desktop) menggunakan Flutter dan Firebase.
- Menciptakan keseimbangan ekonomi in-game yang adil, dinamis, dan terbebas dari unsur *pay-to-win*.
- Menyiapkan infrastruktur fundamental untuk skalabilitas dari ratusan hingga jutaan pemain.

## 3. Target Users
- Pemain game strategi dan *board game* (usia 13-35).
- Penggemar esports dan ranah kompetitif yang mencari gameplay taktis ekonomi.
- Pemain sosial yang menggemari interaksi *trading*, investasi, dan kompetisi lokal.

## 4. Personas
- **The Strategist:** Pemain yang fokus pada penguasaan wilayah, probabilitas, dan menjuarai turnamen (*competitive-driven*).
- **The Trader:** Pemain sosial yang memanfaatkan fitur *loan*, *rental*, dan *trading* untuk mengumpulkan keuntungan maksimal.
- **The Local Hero:** Pemain kasual-kompetitif yang berambisi memuncaki *Leaderboard* di kota kelahirannya.

## 5. User Stories
- Sebagai pemain kompetitif, saya ingin bisa lolos kualifikasi dari tingkat Kota hingga Global agar bisa diakui sebagai juara dunia.
- Sebagai pemain mobile, saya ingin bermain di HP saat di luar rumah, lalu melanjutkan dengan akun yang sama di PC saya.
- Sebagai pengusaha in-game, saya ingin meminjamkan uang saya ke pemain yang butuh dana darurat untuk mendapatkan keuntungan bunga.

## 6. Core Game Loop
LOGIN -> HOME -> MATCHMAKING -> MATCH -> ROLL DICE / ACTION -> MOVEMENT -> PROPERTY / EVENT INTERACTION -> ECONOMY (LOAN/TRADE/RENT) -> NEXT TURN -> MATCH END -> RESULT -> RATING/RANKING CALCULATION -> PROGRESSION.

## 7. Game Rules
- **Kondisi Menang:** Menjadi pemain terakhir yang tidak bangkrut, atau memiliki total kekayaan aset dan uang tunai tertinggi saat batas waktu (turns/waktu) habis.
- **Kebangkrutan:** Pemain dinyatakan kalah jika tidak mampu membayar hutang atau biaya sewa meskipun telah menjual atau menggadaikan seluruh aset.
- **Server Authority:** Seluruh hasil lemparan dadu, transaksi, dan pergerakan mutlak dihitung oleh server, tidak bisa dimanipulasi oleh klien.

## 8. Gameplay
Pemain mengontrol token, melempar dadu, bergerak melintasi 3D Board, membeli properti, meningkatkan level bangunan, membayar sewa, menarik kartu *Opportunity/Community Fund*, bernegosiasi dengan pemain lain, dan bertahan hidup dari *World Events*.

## 9. 3D Board
- Papan permainan direpresentasikan sebagai *miniature world/city* 3D yang premium dan tersistematis.
- Dilengkapi kamera dinamis, animasi pergerakan, VFX, *lighting*, dan model *landmark*.

## 10. Property
- **Sistem:** Properti memiliki Property ID, Location ID, Base Value, Current Value, Rent, dan Upgrade Level.
- **Visual:** Perubahan bentuk bangunan nyata secara visual (Land -> House -> Building -> Complex -> Landmark).
- Properti bisa dibeli, dijual, atau disewakan.

## 11. Economy
- **Struktur:** Uang tunai adalah penggerak utama. Pendapatan diperoleh dari putaran papan, sewa, bunga, dan *events*. Pengeluaran mencakup pajak, sewa, dan pemeliharaan properti.
- Ekonomi dikalkulasikan murni di server menggunakan mekanisme *ledger* yang ketat.

## 12. Loan
- Pemain dapat meminjamkan uang ke pemain lain secara *real-time*.
- Harus menentukan *lender, borrower, principal, interest, duration,* dan *due date*.
- Jika gagal bayar, terjadi penyitaan aset otomatis.

## 13. Rental
- Pemain dapat menyewakan properti mereka ke pemain lain dalam batas waktu tertentu.
- Sistem mengotomatisasi penagihan dan pembatalan sewa jika *tenant* bangkrut.

## 14. Trading
- Sistem negosiasi *real-time* di mana pemain dapat menukar aset (uang, properti, kartu). Divalidasi secara asinkron oleh server.

## 15. Opportunity Cards
Kartu kejadian yang memberikan efek acak terkait pergerakan, bonus/penalti mendadak, atau modifikasi nilai strategis di atas papan.

## 16. Community Fund Cards
Kartu makro-ekonomi yang memberikan dampak subsidi komunal, pajak ekstra, pembayaran dividen, atau kompensasi kerugian antar-pemain.

## 17. World Events
Kejadian berskala global di dalam sesi *Match* (contoh: *Economic Boom, Market Crash, Natural Disaster*) yang dapat mengubah nilai sewa atau pergerakan di seluruh/sebagian *board*. Dirancang dengan parameter stabil agar tak merusak integritas kompetitif e-sports.

## 18. Geography
- Mengadopsi peta geografis dunia nyata, diimplementasikan secara dinamis (*data-driven*).
- Menentukan identitas wilayah kompetitif dari setiap pemain.

## 19. Global Countries
Sistem harus mampu memuat data negara-negara di dunia (Indonesia, Filipina, Malaysia, dst.), meskipun rilis tahap awal (*MVP*) dilakukan secara bertahap.

## 20. Administrative Hierarchy
Hierarki administratif bersifat modular (contoh: Oebobo -> Kupang -> NTT -> Indonesia vs Barangay -> Municipality -> Province -> Philippines).

## 21. Local Competition
Turnamen dan *leaderboard* pada tingkat hierarki terendah (Misal: tingkat Kecamatan/Desa).

## 22. City Competition
Kompetisi dan papan peringkat khusus untuk mempertemukan pemenang-pemenang lokal dalam satu Kota.

## 23. Regional Competition (Sub-National)
Bisa berupa kompetisi di level Provinsi atau Wilayah (Region) di dalam negara tersebut.

## 24. National Competition
Kompetisi tingkat negara, menentukan sang *National Champion*.

## 25. Continental Competition
Kejuaraan benua (Asia, Eropa, Amerika, dll.) yang mempertemukan perwakilan tingkat Regional (seperti Southeast Asia, East Asia).

## 26. Global Competition
Sivilize Dominion Global Championship, mempertemukan para elit dari setiap benua, menentukan pemain nomor 1 di dunia.

## 27. Matchmaking
Sistem perjodohan berbasis *Rating*, *Region*, *Latency*, dan tipe pertandingan. Mencari lawan secara radius (Local -> City -> Province -> Country) sebelum memperluas radius jika tidak ditemukan pemain.

## 28. Ranked
Mode kompetitif utama. Menghasilkan *Rating* (MMR) yang memengaruhi peringkat, promosi, dan kualifikasi turnamen.

## 29. Rating
Formula matematis tertutup yang menimbang *win/loss*, posisi penempatan akhir dalam pertandingan (*Placement*), performa konsistensi, dan bobot level turnamen.

## 30. Leaderboard
Daftar peringkat waktu-nyata yang terbagi dari level *Local* hingga *Global*. Mengakomodasi *historical ranking* dan *peak ranking*.

## 31. Seasons
Siklus kompetisi temporal (misal: setiap 8 minggu). Menampilkan *soft reset* pada Rating, pencatatan statistik musim sebelumnya, serta hadiah musiman.

## 32. Promotion
Kenaikan jenjang kompetitif, dicapai melalui ambang batas poin peringkat (Ranked) atau kualifikasi tahap turnamen (*playoffs*).

## 33. Relegation
Penurunan kasta bagi pemain yang tidak memenuhi kuota performa minimal (Direct Relegation) atau gagal di zona *Relegation Playoff*. Sistem inaktivitas (*Rank Decay*) juga berlaku.

## 34. Championship
Event resmi berkala (Official Daily/Weekly/Seasonal) yang diadakan otomatis oleh sistem berdasarkan wilayah.

## 35. Tournament
*Engine* pendaftaran otomatis, pengaturan kelompok braket (*Seeding*), penyisihan, hingga final, yang bisa diadopsi ke semua tingkatan geografis.

## 36. Spectator
Mode pengamat resmi yang menampilkan paparan *board*, pengatur waktu, uang (jika format e-sports mengizinkan), dan informasi pergerakan dadu untuk siaran *broadcasting*.

## 37. Social
Pemain bisa mencari teman lintas-platform, mengirim pesan (*chat*), melakukan *invite*, serta saling memeriksa profil peringkat. Tersedia *Block*, *Report*, dan privasi profil.

## 38. Profile
Halaman presentasi pemain, WAJIB *Landscape* pada perangkat mobile. Berisi Username, Avatar, Bendera, Home Region, Current/Peak Rank, Rating, Win Rate, dan jejak Turnamen.

## 39. Shop
Toko dalam-game, WAJIB *Landscape*. Menjual murni item kosmetik seperti Avatar, Dadu, Token Skin, Board Theme, dan Emote.

## 40. Monetization
Game mengusung *Free-to-Play* dengan pendanaan kosmetik & *Seasonal Pass*. Sama sekali tidak boleh memperdagangkan *competitive advantage* (Tidak Pay-To-Win).

## 41. News
Tampilan informasi WAJIB *Portrait* di mobile. Memuat pembaruan berita, sorotan pemain (*player spotlight*), *patch notes*, dan agenda esports.

## 42. Tournament Browsing
Daftar dan struktur penelusuran braket turnamen. WAJIB *Portrait* di mobile.

## 43. Notifications
Integrasi *Firebase Cloud Messaging* untuk pembaruan *Relegation*, jadwal *Championship*, tagihan *Loan*, dll.

## 44. Admin
Dashboard untuk manajemen konten yang *data-driven*, memfasilitasi moderasi aktivitas janggal (*anti-scam*) dan pengaturan properti/turnamen.

## 45. Firebase
Ekosistem backend sentral: Authentication, Firestore, Cloud Functions, Messaging, Analytics, dan Crashlytics.

## 46. Firestore
Skema data mencakup *Users, Countries, Geography, Properties, Matches, Transactions, Cards, Leaderboards,* dan *Tournaments*.

## 47. Cloud Functions
Bertanggung jawab atas *Server Logic*: Eksekusi *matchmaking*, pergerakan, deduplikasi tindakan, dan validasi transaksi.

## 48. Authentication
Single Sign-On tersentralisasi untuk satu ID akun universal lintas (Android, iOS, Windows, macOS).

## 49. Security
Firebase Security Rules ketat, pembatasan *rate limiting*, serta sistem *anti-duplicate-transaction*.

## 50. Anti-Cheat
Sistem pencegahan asimetri *game-state*. Mendeteksi algoritma bot, pergerakan di luar jangkauan dadu, saldo yang tak wajar, dan mencegah modifikasi klien desktop.

## 51. Server Authority
Server adalah sumber kebenaran tunggal (*Source of Truth*).

## 52. Network
Komunikasi dua arah berbasis sinkronisasi pendengar waktu nyata (*real-time listener*) Firebase, lengkap dengan protokol perlindungan integritas transaksi.

## 53. Reconnect
Mekanisme pengingat '*Connection Lost*' yang akan memuat kembali sinkronisasi mutakhir *Game State* (Rollback/Resume) pada rentang *Grace Period*.

## 54. Flutter Architecture
Kerangka utama aplikasi yang memaksimalkan pembagian *Shared Codebase* bagi seluruh platform.

## 55. 3D Architecture
Pendekatan 3D grafis premium; direkomendasikan pengujian plugin Flutter (Flutter GPU, Flame 3D, atau *native texture view*) demi bayangan dinamis dan performa tinggi yang tak dapat ditangani sekadar UI Flutter standar.

## 56. Mobile
Ekspektasi sentuh agresif (*Pinch, Zoom, Swipe, Tap*). Hemat penggunaan memori sistem, *Landscape* terkunci pada sebagian besar fitur.

## 57. Desktop
Pengalaman layar besar (*Fullscreen, Windowed*). Resposif mendatar, mendukung sepenuhnya navigasi *Mouse* & *Keyboard* pintas (ESC, Space, Tab). Bukan sekadar versi *mobile* yang diperbesar.

## 58. Android
Dukungan penuh sebagai rilis MVP awal, terhubung *CI/CD pipeline* untuk penerbitan APK/AAB.

## 59. iOS
Didukung untuk memastikan cakupan audiens premium; rilis segera pada fase transisi Beta.

## 60. Windows
Target distribusi *Desktop MVP*; ideal untuk kancah *esports* dan *spectator mode*.

## 61. macOS
Dukungan Apple ekosistem; satu basis kode lintas *desktop*.

## 62. Linux Future Support
Platform alternatif pada masa depan bila kelayakan bisnis terpenuhi (FUTURE IMPLEMENTATION).

## 63. Orientation
- Mobile: Secara tegas mengunci *Landscape* (Home, Gameplay, Ranked, Profile, Shop, dll). Mengunci *Portrait* (News & Tournament Browsing).
- Desktop: Fleksibilitas rotasi via layout *Responsive*.

## 64. Localization
Lebih dari terjemahan UI, sistem mendukung penyesuaian denominasi mata uang, pemformatan zona waktu (*timezones*), dan lokalisasi nomenklatur jenjang administratif geografis.

## 65. Global Data Pipeline
Mekanisme *Importer -> Normalizer -> Validator -> Database* untuk menarik data provinsi dan kota dari peta dunia sebenarnya.

## 66. Analytics
Integrasi sentral (Firebase Analytics) guna mendeteksi kecenderungan DAU/MAU, *churn rate*, preferensi mode permainan, serta durasi tunggu antar *match*.

## 67. Crash Reporting
Penerapan instrumen pemantau kelumpuhan piranti lunak (*Firebase Crashlytics*).

## 68. Performance
Tenggat kecepatan mematok 60 FPS pada devais memadai, manajemen aset memori efisien. (LOW, MEDIUM, HIGH, ULTRA settings di Desktop).

## 69. Scalability
Arsitektur perancangan modular yang menoleransi kelonjakan mendadak dari ratusan menuju jutaan pemain, terkhusus efisiensi kuota baca-tulis (*read/write*) Firestore.

## 70. Cost
Memanfaatkan *tier* gratis dan layanan kode terbuka (Firebase Free Tier, GitHub) sebagai bantalan pertama. Tidak membutuhkan AWS di tahap MVP, tetapi memberikan mitigasi pembengkakan biaya Cloud saat produksi besar.

## 71. Testing
Metode pengujian berlapis yang mencakup: Unit, Widget, Integration, Game Logic, dan Network Security.

## 72. CI/CD
Tatakelola *build pipeline* sentral yang otomatis (*Automated Build Pipeline*) ke Play Store, App Store, serta *Executable Build* PC.

## 73. Deployment
Kebijakan rilis adaptif: MVP -> Alpha -> Beta -> Global Launch.

## 74. Risks
- Performa visualisasai 3D Flutter kurang optimal. (Mitigasi: Technical Prototype 3D awal).
- Biaya Firebase melambung akibat pembacaan *match real-time*. (Mitigasi: Optimalisasi simpanan transaksi *batch*).
- Penipuan *Loan/Rental* antar pemain kolusif. (Mitigasi: Regulasi asimetri nilai pasar & rate limit).

## 75. Acceptance Criteria
*GIVEN* seorang pemain lolos seleksi lokal Kota Kupang *WHEN* fase Championship NTT dibuka *THEN* sistem secara otomatis menerbitkan tiket akses pendaftaran braket turnamen provinsi ke *inbox* mereka.

## 76. Definition of Done
Kode fungsional di lintas sistem OS, teruji (*Tested*), terdokumentasi aman (*Secure*), stabil di batas kapasitas analitik (*Scalable*), dan adaptif ke dalam struktur UI tanpa mengintervensi fondasi platform yang berbeda.

## 77. Full Product Roadmap
- Fase 0 (Riset 3D & Desain Arsitektur)
- Fase 1 (Prototyping Inti)
- Fase 2 (Minimal Viable Product - MVP)
- Fase 3 (Closed Alpha)
- Fase 4 (Beta / Perluasan iOS & macOS)
- Fase 5 (Peluncuran Komersil Produksi)
- Fase 6 (Ekspansi Global Dunia)
- Fase 7 (Ekosistem Esports Penuh)

## 78. Development Batch Plan
Bagian ini akan didefinisikan secara khusus pada PART B. (Lihat di bawah).

---

# PART B: SIVILIZE DOMINION — DEVELOPMENT EXECUTION PLAN

Rencana Eksekusi Pengembangan dibagi ke dalam rangkaian Batch yang diurutkan murni berdasarkan **DEPENDENCY** sistem, di mana subsistem paling fundamental harus selesai terlebih dahulu.

### BATCH 1: Foundation & Architecture Blueprint
- **Isi:** Setup Repository Flutter, Inisialisasi Firebase (Firestore, Functions, Auth), Setup CI/CD, Pembentukan Arsitektur Client (State Management), Riset *Technical Feasibility* 3D Flutter, Struktur Navigasi Dasar.
- **Dependency:** -
- **Acceptance Criteria:** Klien Flutter berhasil di-*build* untuk Android & Windows. Koneksi *Auth* berhasil menghubungkan *dummy user* ke Firestore.

### BATCH 2: Core Gameplay Mechanics & 3D Prototyping
- **Isi:** *Dice Engine*, Algoritma pergerakan token (*Movement Validation*), Pengaturan petak dasar di server, dan prototipe visualisasi 3D Papan Permainan (*3D Board Prototype*).
- **Dependency:** Membutuhkan BATCH 1 (Server Auth & State Management).
- **Acceptance Criteria:** Pemain dapat masuk ke papan 3D, melempar dadu, bergerak sesuai algoritma yang divalidasi mutlak oleh *Cloud Functions*.

### BATCH 3: Property & Base Economy
- **Isi:** Pembelian properti, peningkatan level properti (Land->Landmark), *Income/Expense Engine*, Pembayaran Sewa (*Rent*), Modul Bank, Kebangkrutan.
- **Dependency:** Membutuhkan BATCH 2 (Movement). Pemain harus bisa berhenti di sebuah petak terlebih dahulu sebelum membeli/menyewa.
- **Acceptance Criteria:** Saldo pemain bertambah/berkurang berdasarkan kejadian petak properti secara *Server Authoritative*. Perubahan visual properti terjadi di klien.

### BATCH 4: Advanced Economy & Cards
- **Isi:** *Loan System*, *Rental System*, *Trading System*, *Opportunity Card*, *Community Fund Card*, serta dasar-dasar kemunculan *World Events*.
- **Dependency:** Membutuhkan BATCH 3 (Properti dan Uang). Tidak ada *Loan/Rental* jika konsep uang atau hak milik tidak ada.
- **Acceptance Criteria:** Pemain A bisa memberikan pinjaman uang dengan bunga kepada Pemain B dan memengaruhi *cashflow* masing-masing melalui sinkronisasi server.

### BATCH 5: Geographic Data Engine
- **Isi:** *Global Data Pipeline*, Normalisasi wilayah administratif (Negara->Provinsi->Kota->Kecamatan), pemilihan *Player Home Region*, Integrasi hierarki ke profil pengguna.
- **Dependency:** Membutuhkan BATCH 1 (Auth & Database).
- **Acceptance Criteria:** Database Firestore diisi dengan data geografis parsial, dan pengguna baru dapat menentukan identitas regional mereka tanpa duplikasi eror.

### BATCH 6: Multiplayer & Matchmaking
- **Isi:** *Matchmaking Queue*, *Lobby*, sinkronisasi multipemain waktu nyata (*real-time match listener*), penanganan *Offline/Reconnect*, penanganan penalti jika meninggalkan permainan (*Abandon Penalty*).
- **Dependency:** Membutuhkan BATCH 2 (Game Mechanics) dan BATCH 5 (Geographic Engine untuk *filtering region*).
- **Acceptance Criteria:** 4 perangkat (2 Android, 2 Windows) dapat bertanding secara paralel dalam *room* yang sama, sinkron, dengan *fallback* koneksi terputus.

### BATCH 7: Competitive System (Ranked & Leaderboard)
- **Isi:** *Rating Formula (MMR)*, *Rank Progression*, Sistem *Promotion/Relegation*, Sinkronisasi Klasemen *Leaderboard* berdasarkan hierarki geografis (Lokal s.d Global), Konfigurasi *Seasons*.
- **Dependency:** Membutuhkan BATCH 6 (Menang/Kalah dari Multiplayer). Poin hanya bisa dihitung jika sesi multipemain telah stabil.
- **Acceptance Criteria:** Hasil *Match* memengaruhi *Rating* pemain secara proporsional. Tampilan *Leaderboard* provinsi ter-update *real-time*.

### BATCH 8: Tournament & Championship Engine
- **Isi:** Registrasi turnamen, penyusunan *Bracket (Seeding)*, *Local/City/National Championship*, Penjadwalan event resmi berkala (*Scheduler Cloud Functions*).
- **Dependency:** Membutuhkan BATCH 7 (Ranked System) untuk menentukan kelayakan pemain, serta BATCH 5 (Geographic Engine) untuk membagi bagan wilayah kompetisi.
- **Acceptance Criteria:** Kejuaraan level lokal tercipta otomatis, pendaftar yang memiliki syarat minimum dimasukkan ke braket *knock-out*, hingga lahir juara.

### BATCH 9: Social, Profile & Observer
- **Isi:** Layar Profil Premium (*Landscape*), Sistem Teman (*Add Friend, Chat, Invite*), Modus Tonton (*Spectator/Observer Mode*).
- **Dependency:** Membutuhkan BATCH 6 (Lobby Multiplayer) dan BATCH 7 (Data Rating Peringkat).
- **Acceptance Criteria:** Klien desktop dapat memasuki *match* yang sedang berlangsung sebagai pihak pengamat (*Spectator*). Pemain bisa melihat statistik rinci pemain lain.

### BATCH 10: Shop, Customization & Monetization
- **Isi:** Antarmuka *Shop*, Pembelian Mata Uang Virtual, *Skin/Cosmetics* (Avatar, Token, Board Themes), Integrasi *Payment Gateway*.
- **Dependency:** Tidak menghalangi *core game*, namun harus setelah fungsionalitas visualisasinya (BATCH 2 & BATCH 9) selesai.
- **Acceptance Criteria:** Pemain bisa membeli *Token Skin* dengan mata uang berbayar tanpa intervensi fungsionalitas statistik dalam permainan.

### BATCH 11: Polish, Security & Administration
- **Isi:** Deteksi kecurangan asimetri (*Anti-Cheat*), Dasbor *Admin Panel*, Push Notifications, Integrasi Firebase Analytics & Crashlytics, Sistem Lokalisasi (Multi-bahasa & Mata uang).
- **Dependency:** Menyempurnakan keseluruhan BATCH 1 hingga BATCH 10.
- **Acceptance Criteria:** Log aktivitas pemain mencurigakan tertangkap algoritma *anti-cheat*. Data telemetri mengalir ke Analytics. Admin mampu melakukan sanksi/pengubahan konfigurasi properti via panel *web*.

### BATCH 12: Production Expansion (Beta to Global)
- **Isi:** Penyusunan sistem bagi iOS & macOS, Optimalisasi Layar Sentuh (*Mobile UI Polish*) dan *Keyboard/Mouse* Desktop, Perluasan Data Hierarki Geografi (*Worldwide dataset*), Kesiapan infrastruktur Esports *LAN*.
- **Dependency:** Infrastruktur inti MVP harus teruji matang (BATCH 1-11 selesai tanpa fatal eror).
- **Acceptance Criteria:** Permainan dapat diakses via iPhone/Macbook, data lokasi global terakomodir stabil, memfasilitasi jalannya *Sivilize Dominion Global Championship*.

---

# PART C: DYNAMIC 3D LOCATION ENCOUNTER SYSTEM

## 79. System Overview
Sivilize Dominion harus memiliki sistem visual yang membuat setiap wilayah terasa hidup dan memiliki identitas geografisnya sendiri. Ketika player mendarat atau memasuki sebuah wilayah tertentu, game tidak hanya menampilkan nama wilayah, melainkan menampilkan:
- Cinematic 3D transition
- Landmark / tempat terkenal
- Lingkungan khas wilayah
- Arsitektur khas
- Elemen budaya dan visual lokal
- Properti yang tersedia
- Pilihan tindakan ekonomi

Sistem ini berlaku dari tingkat lokal (kelurahan/desa) hingga regional/dunia.

## 80. Location Encounter Flow
1. **Gameplay pauses** (temporarily) ketika pemain berhenti di suatu petak (misal: NTT).
2. **Camera zoom & cinematic transition** dari papan utama menuju environment 3D bertema spesifik (misal: NTT).
3. **Landmark muncul** beserta informasi nama wilayah (NUSA TENGGARA TIMUR, Indonesia).
4. **Action menu muncul** yang memungkinkan pemain untuk memilih:
   - BUY LAND (Beli tanah)
   - BUILD (Bangun properti)
   - RENT (Sewa properti)
   - EXPLORE (Lihat lokasi secara bebas)
5. **Kembali ke Board** setelah transaksi/eksplorasi selesai.

## 81. Landmark Presentation
Setiap lokasi memiliki *visual signature*. Landmark tidak harus berupa replika 1:1. Menggunakan:
- Stylized representation
- Inspired environment
- Recognizable silhouette
- Culturally relevant architecture
- Fictionalized representation (jika diperlukan)
Tujuannya adalah memberikan identitas geografis (Geographic Identity) tanpa melanggar hak cipta arsitektural.

## 82. Dynamic Location Database
Location data disimpan secara dinamis dengan parameter:
- `location_id`, `name`, `type`, `country_id`, `region_id`, `parent_id`, `latitude`, `longitude`
- `visual_theme`, `environment_theme`, `architecture_theme`
- `landmarks[]`, `ambient_elements[]`, `property_types[]`, `available_actions[]`
- `economic_modifier`, `property_modifier`, `rent_modifier`
- `unlock_status`, `season_availability`

## 83. Location Visual Profile
Terdiri dari komponen modular: Environment Theme, Architecture Theme, Landmark Set, Ambient VFX, Lighting Profile, Weather Profile, Music/Ambience, Property Style, NPC Activity, Special Events.

## 84. Property Interaction System
Aksi dinamis yang bergantung pada *ownership*, modal, dan status game (BUY LAND, BUILD, RENT, TRADE, UPGRADE, EXPLORE, SKIP).
- **BUILD SYSTEM:** Transformasi visual bertahap (Tanah Kosong -> House -> Multi-story Building -> Commercial Complex -> Landmark Property). Transaksi divalidasi mutlak oleh *Server-Side*.

## 85. Explore Mode & Animation
- Fitur *Explore* memicu pergerakan kamera sinematik untuk melihat aset 3D lokal, namun tidak memberikan *competitive advantage*.
- *Arrival Animation* harus cepat (2-5 detik) dan dapat di-skip pada *Competitive Mode*. Sinematik panjang hanya berlaku untuk momen pencapaian (Unlock Country/Major Event).

## 86. Country-Scale Location System & Global Pipeline
- Mendukung hierarki seluruh dunia yang fleksibel (misal: Indonesia [Provinsi->Kota] vs USA [State->County->City]).
- Pipa data sepenuhnya *Data-Driven*: GEOGRAPHIC DATABASE -> LOCATION METADATA -> VISUAL PROFILE -> LANDMARK/PROPERTY DATABASE -> 3D ASSET MAPPING -> GAME.
- Dilarang keras menggunakan logika *hard-coded* untuk masing-masing negara/provinsi.

## 87. 3D Asset System & Legal Policy
- Penggunaan **Modular Assets** (Tropical, Coastal, Urban, Mountain, Desert Pack) yang dicampur dengan aset lokal untuk mengejar keseimbangan antara Identitas Lokal, Skala Global, dan Performa.
- Seluruh replika landmark tunduk pada *Legal Review* (menghindari pelanggaran Trademark/Copyright). Gunakan pendekatan *stylized* untuk keamanan IP.

## 88. Location Economy & Events
- Modifier ekonomi berdasarkan identitas (*Tourism Region, Urban Region*, dll) yang harus tetap *balanced*.
- Dukungan *Server-Controlled Events* (Tourism Boom, Market Crash, Local Festival) yang secara dinamis memengaruhi nilai properti/sewa.

## 89. Progression & Performance
- **Discovery & Collection:** Pemain membuka entri *Location Collection* yang persisten seiring mereka menjelajahi dunia.
- **Performance:** Memuat seluruh dunia secara bersamaan **DILARANG KERAS**. Wajib menggunakan *Asset Streaming, LOD, Occlusion Culling, Texture Compression, Object Pooling,* dan *Lazy Loading*. Aset di-*unload* saat keluar dari lokasi. Terdapat pengaturan *Quality Tiers* (Low, Medium, High, Ultra) tanpa mengubah mekanik game.

## 90. Global Visual Consistency
Menerapkan **GLOBAL ART DIRECTION + LOCAL VISUAL IDENTITY**. UI, efek pencahayaan, tipografi, dan bahasa animasi harus tetap memiliki garis merah visual yang koheren di seluruh dunia agar terasa seperti satu permainan Sivilize Dominion yang premium.

---

# PART D: 3D GRAPHICS QUALITY REQUIREMENT

## 91. Maximum Quality Principle
Sivilize Dominion HARUS memprioritaskan kualitas visual 3D tertinggi yang secara teknis memungkinkan. Prinsip utama: **QUALITY > SIMPLICITY**. Jika ada pilihan antara solusi sederhana/mudah vs solusi kompleks dengan hasil visual superior, maka **PILIH SOLUSI SUPERIOR**, meskipun membutuhkan *engineering* lebih rumit. Targetnya adalah **PREMIUM AAA-INSPIRED 3D BOARD GAME**, bukan sekadar UI yang diberi *shadow* atau model *low-poly* asal jadi.

## 92. 3D Environment & Material System
Setiap lokasi wajib menampilkan *3D terrain, buildings, landmarks, roads, vegetation*, pencahayaan dinamis, *shadows, reflections*, dan *ambient animation* (awan, angin, air). Wajib menggunakan **Physically-Based Rendering (PBR)** yang mencakup *albedo, metallic, roughness, normal maps,* dan *ambient occlusion*.

## 93. Dynamic World & Audio-Visual Immersion
Dunia harus terasa hidup dengan *NPC/background population*, pergerakan kendaraan, efek cuaca, dan transisi siang/malam. Diikuti dengan desain *Audio* spasial yang menyesuaikan identitas lokasi (misal: *coastal ambience* untuk wilayah pantai, *traffic ambience* untuk urban), memanfaatkan *procedural audio systems* untuk menghemat ukuran aplikasi.

## 94. 3D Asset Quality & Optimization
Prioritas aset adalah **HIGH DETAIL ASSET**. Kualitas visual dipertahankan melalui optimisasi berat seperti:
- Multiple LOD Levels (LOD 0 hingga LOD 4/Billboard) yang beradaptasi dengan jarak kamera.
- *Mesh simplification, Texture compression & streaming, Asset streaming, Occlusion culling, Batching, Instancing,* dan *GPU memory management*.

## 95. Camera, Animation, & VFX System
- **Camera:** Interpolasi halus, *cinematic camera*, rotasi, dan *focus target* (Landmark/Property).
- **Animation:** Memiliki fase antisipasi, aksi, reaksi, dan penyelesaian (tidak sekadar bergerak linear kaku).
- **VFX:** Efek visual berkualitas tinggi harus sinkron dengan *gameplay feedback* (contoh: *dice roll, purchase, world event*).

## 96. Hardware Adaptation & Graphics Settings
- Terdapat pengaturan kustomisasi kualitas: LOW, MEDIUM, HIGH, ULTRA, EXTREME.
- **EXTREME** akan membuka *highest texture, shadow, advanced lighting,* dan *draw distance* maksimal.
- Desktop (Windows/macOS) ditargetkan untuk visual *fidelity* tertinggi (resolusi 4K, 120+ FPS).
- Mobile melakukan rendering adaptif berskala tanpa harus men- *downgrade* desain inti menjadi seolah "low-end 3D".

## 97. 3D Rendering Technology Decision
Meskipun Flutter adalah rangka utama aplikasi, rendering 3D **BOLEH/DIWAJIBKAN** untuk menggunakan teknologi native integratif jika *Impeller* Flutter tidak memadai untuk mencapai level AAA. Evaluasi penggunaan: OpenGL ES, Vulkan, Metal, DirectX, WebGPU, atau *external 3D engine integration*. Flutter akan bertugas menangani *UI Shell* (Menu, Akun, Shop), sedangkan teknologi 3D akan memegang *viewport* permainan utama.

## 98. 3D Technical Prototype (Quality Gate)
Sebelum membangun keseluruhan dunia, **WAJIB dibuat 3D Technical Prototype** yang lulus serangkaian *benchmark* (di *low-end* hingga *high-end* mobile/desktop). Jika prototipe terlihat murahan, maka desain dikembalikan ke *Technical Design*. Dilarang menurunkan target visual hanya untuk mengejar *deadline*.

## 99. Primary Design Conclusion
Jika terdapat konflik antara SIMPLE vs BETTER, selalu pilih **BETTER**. Tujuan akhir: Pemain yang masuk wilayah baru harus terkagum oleh perubahan visual instan, tata cahaya, dan detail arsitektur yang terasa hidup, sambil tetap menjaga keseimbangan kompetitif.

---

# PART E: JUDICIAL, LEGAL, GOVERNANCE & INSTITUTION SYSTEM

## 100. System Overview
Sivilize Dominion mengintegrasikan sistem kelembagaan (Institusi, Pemerintahan, Hukum, dan Regulasi) untuk membuat konsekuensi dari tindakan pemain terasa nyata dalam ekosistem ekonomi digital yang hidup. Sistem ini menangani konflik, sengketa properti, kebangkrutan, regulasi turnamen, hingga tata kelola pasar tanpa mengubah game menjadi simulasi birokrasi yang membosankan.

## 101. Court & Dispute Hierarchy
Sengketa tidak sekadar menghasilkan "Transaction Failed", melainkan memicu alur *Dispute -> Mediation -> Court -> Appeal -> Supreme Court*.
1. **Mediation Center:** Penyelesaian awal (setelmen) untuk hutang, sewa, kontrak, dan sengketa properti.
2. **Arbitration Center:** Penyelesaian cepat dengan *Arbitrator* untuk kontrak bernilai tinggi dan korporasi.
3. **Local/Regional/National Court:** Mengadili kasus berdasarkan yurisdiksi dan skala nilai sengketa.
4. **Supreme Court (Mahkamah Agung):** Mengadili sengketa properti masif, sengketa turnamen tingkat tinggi, interpretasi aturan, dan menghasilkan *Legal Precedent*.
5. **International Tribunal:** Mengadili sengketa lintas-negara (contoh: Pemain Indonesia vs Malaysia terkait investasi properti).

## 102. Executive & Regulatory Authorities
- **Property Authority & Land Registry:** Mencatat seluruh kepemilikan, riwayat akuisisi, dan memanajemen status properti (Clear, Disputed, Frozen, Auctioned).
- **Tax Authority:** Menangani pemungutan dan sengketa Pajak Properti/Transaksi.
- **Financial Regulator & Central Bank:** Mengawasi praktik monopoli, manipulasi pasar, penipuan finansial, inflasi, dan suplai uang (sepenuhnya dikontrol *Engine*, bukan dieksploitasi pemain).
- **Trade & Auction Authority:** Menangani lisensi ekspor/impor dan lelang aset sitaan/kebangkrutan.
- **Competition & Consumer Protection Authority:** Menindak tegas perilaku monopolistik, manipulasi harga, dan penipuan kontrak antar-pemain.
- **Construction & Environmental Authority:** Mengatur izin tata ruang, *zoning*, dan denda lingkungan (dijalankan secara terotomatisasi).
- **Infrastructure Authority:** Mengatur jalan, transportasi, dan utilitas yang berdampak pada nilai properti regional.

## 103. Corporate & Bankruptcy System
- **Business Registry & Corporate Regulator:** Memfasilitasi pendaftaran perusahaan, *merger, acquisition*, dan sengketa pemegang saham.
- **Bankruptcy Court & Debt Recovery:** Jika pemain gagal bayar hutang (*Financial Distress -> Insolvency -> Bankruptcy*), maka sistem memicu penyitaan jaminan (*Collateral Enforcement*), restrukturisasi, atau likuidasi aset melalui *Auction Authority*.

## 104. Esports & Competitive Integrity Commissions
- **Tournament Commission:** Menangani kelayakan, aturan, *seeding*, dan sengketa pertandingan (*Match Disputes*).
- **Ranking Commission:** Menangani integritas MMR/Ranking dengan *Audit Log* mutlak.
- **Competitive Integrity & Anti-Cheat Authority:** Menginvestigasi curang (*cheat*), bot, *match-fixing*, dan eksploitasi. Dilengkapi dengan sistem banding (*Appeal*) agar pemain tidak terhukum permanen akibat *false-positive*.
- **Ombudsman:** Tempat pemain mengadukan penyalahgunaan institusi atau eror sistem (berfungsi merekomendasi dan menginvestigasi, bukan memutus perkara).

## 105. Evidence, Audit, & AI Legal Assistant
- **Evidence System:** Seluruh bukti (Log transaksi, riwayat sewa/lelang, log pertandingan) **BERSUMBER DARI SERVER** dan tidak dapat dipalsukan klien.
- **Audit Authority:** Memeriksa pergerakan uang tak wajar dan menghasilkan *Audit Log* permanen.
- **AI Legal Assistant:** Membantu pemain merangkum kasus, lini masa, dan menemukan kontradiksi. **AI BUKAN HAKIM**, dan dilarang memiliki akses langsung untuk mengubah *database* (Properti, Uang, Ranking).

## 106. Institutional Limits (Separation of Powers)
Setiap lembaga memiliki batas kewenangan mutlak. *Ranking Commission* tidak boleh merampas properti, *Anti-Cheat* tidak menentukan kepemilikan lahan, dan Pengadilan tidak memengaruhi harga pasar. Seluruh institusi berjalan di backend secara *Server-Authoritative*. Klien (Aplikasi) sama sekali dilarang memanipulasi *case status* atau keputusan hukum.

## 107. UI/UX & World History Integration
- **Interface:** Dibuat ramping (Dashboard kasus, lencana status, tombol banding), tidak terlihat kaku seperti perangkat lunak legal dunia nyata.
- **News Integration:** Kasus-kasus besar (misal: "Sengketa Properti Skala Nasional Terpecahkan") akan otomatis diberitakan dalam fitur *NEWS* in-game.
- **World History:** Sejarah peradilan penting direkam dalam *Legal Precedent Database* dan *World History*, menetapkan yurisprudensi bagi kasus-kasus masa depan.

---

# PART F: CORE IDENTITY REFOCUS (MONOPOLY AS FOUNDATION)

## 108. Core Identity Statement
Sivilize Dominion secara mutlak adalah **Game Monopoly / Property Trading Strategy 3D Global**, BUKAN City Simulator, Civilization Simulator, atau Government Simulator murni. 
Setiap sistem tambahan (Pemerintahan, Ekonomi, Hukum, 3D) wajib ditugaskan sebagai lapisan pendukung yang **memperkuat Core Gameplay Monopoly**, bukan menggantikannya. Jika sebuah fitur baru tidak memperkuat pengalaman Monopoly (misal: mengatur rute bus, mengelola listrik kota), fitur tersebut dilarang masuk.

## 109. Core Gameplay Priority
Loop utama permainan yang tidak boleh terganggu:
`MOVE -> LAND -> BUY/PAY -> TRADE -> DEVELOP -> COLLECT RENT -> MANAGE MONEY -> COMPETE -> WIN/BANKRUPT`
Sistem Negosiasi, *Judicial System*, *Global Progression*, dan *3D World* bertindak sebagai *Modifier* atas loop di atas.
Prioritas fitur secara berurutan:
1. Property & Money
2. Trading & Rent
3. Strategy & Negotiation
4. Competition & Progression
5. Social economy & Legal dispute

## 110. Real-World Global Board & 3D Experience
- Board merepresentasikan wilayah administratif nyata di seluruh dunia (Kelurahan -> Negara -> Global).
- Transisi 3D digunakan semata-mata untuk memberi efek sinematik (*Camera Transition -> 3D Landmark*) saat pemain mendarat, bukan untuk simulasi bangun-kota gaya bebas. Pemain hanya membangun di atas properti yang mereka injak/miliki.

## 111. Property Mechanics (The Heart of the Game)
- **Monopoly Bonus:** Menguasai satu kelompok properti (warna/zona) memicu *Multiplier* sewa secara drastis. Ini adalah tujuan utama.
- **Auction:** Properti tak bertuan atau hasil sitaan dilelang secara publik kepada penawar tertinggi.
- **Trading:** Tukar guling aset (Properti <-> Uang <-> Properti) tervalidasi oleh server.
- **Lease & Mortgage:** Properti dapat disewakan kontrak jangka panjang atau digadaikan (*Mortgage*) ke sistem untuk dana cepat (dengan risiko sita/kebangkrutan jika *Default*).

## 112. Social Economy & World Events
- **Chance & Community Fund:** Memberikan dinamika acak gaya Monopoly (denda, pajak, pergerakan, keberuntungan).
- **World Events:** Kejadian global (*Tourism Boom, Market Crash*) menjadi *modifier* yang memengaruhi uang sewa dan nilai properti, berjalan otomatis di latar belakang tanpa pemain harus menjadi Wali Kota.
- **Player Reputation:** Reputasi diukur dari kedisiplinan membayar hutang dan menghormati kontrak, bukan dari popularitas sosial media. Memengaruhi perizinan utang dan kepercayaan transaksi.

## 113. Simplified Institutions (No City Management)
Lembaga Pemerintahan (Pajak, Infrastruktur, Hukum, *Supreme Court*) beroperasi sebagai **DISPUTE RESOLUTION SYSTEM** (Penyelesaian Sengketa) atau penyedia *Event/Modifier*. Pemain tidak akan direpotkan dengan manajemen kota. *Supreme Court* hanya menangani urusan krusial, sementara kasus kecil diselesaikan otomatis oleh *Mediation* atau *Local Court*.

## 114. Global Competitive & Esports Integrity
Sistem jenjang turnamen (*Promotion & Relegation*) bergulir dari Kejuaraan Lokal, Provinsi, Nasional, hingga Global. MMR (Ranking) tidak dinilai hanya dari jumlah properti, melainkan persentase kemenangan, *net worth*, dan konsistensi di turnamen. Game dirancang tangguh untuk menampung *Esports Bracket, Spectator Mode, dan Anti-Cheat* yang kredibel.

---
*(End of MASTER PRD)*

============================================================
SISTEM KOMPETITIF & TURNAMEN
SIVILIZE DOMINION (ESPORTS ERA)
============================================================

CORE GAMEPLAY TETAP:
- Dice / movement
- Property acquisition
- Property ownership
- Property rent
- Property development
- Property trading
- Auction
- Mortgage
- Player-to-player loan
- Negotiation
- Chance Card
- Community Fund
- Bankruptcy
- Money management
- Strategic decision making

PENTING:
JANGAN mengubah Sivilize Dominion menjadi city simulator, civilization simulator, government simulator, atau economic simulator. Sistem kompetitif yang ditambahkan HARUS memperkuat gameplay Monopoly/property strategy.

============================================================
TUJUAN
============================================================
Tambahkan sistem kompetitif global yang memungkinkan pemain memulai perjalanan kompetitif dari wilayah tempat tinggal mereka dan secara bertahap naik menuju kompetisi global.
Konsep utama: LOCAL ↓ CITY / REGENCY ↓ PROVINCE / REGION ↓ NATIONAL ↓ SOUTHEAST ASIA ↓ ASIA ↓ CONTINENTAL / REGIONAL ↓ GLOBAL.
Sistem harus terasa seperti career progression dalam esports, bukan sekadar leaderboard.

============================================================
1. PLAYER COMPETITIVE IDENTITY
============================================================
Setiap player memiliki: Sivilize ID, Username, Country, Local Region, City / Regency, Province / Administrative Region, Current Rank, Competitive Rating, Qualification Points, Tournament History, Championship History, Win Rate, Match History, Achievement, Reputation.

============================================================
2. LOCAL COMPETITION
============================================================
Player memulai competitive journey berdasarkan lokasi administratif mereka. (Contoh Indonesia: Kelurahan -> Kota -> Provinsi -> Negara).

============================================================
3. OFFICIAL LOCAL CHAMPIONSHIP
============================================================
Buat pertandingan resmi berdasarkan wilayah. Contoh: "[Nama Wilayah] Championship".

============================================================
4. QUALIFICATION SYSTEM
============================================================
Player harus memperoleh QUALIFICATION POINTS (dari Ranked performance, Tournament placement, dll) untuk naik level turnamen.

============================================================
5. RANKED MATCH
============================================================
Ranked memiliki: Competitive Rating / MMR, Win / Loss, Rank, Placement, Match history, dll.
Matchmaking mempertimbangkan: Competitive Rating, Rank, Region, Ping, Connection quality, Party status.

============================================================
6. COMPETITIVE RATING
============================================================
Buat sistem rating kompetitif (Contoh: Dominion Rating: 1847). Rating dipengaruhi oleh Victory, Defeat, Strength of opponent, dll (tidak hanya berdasarkan kekayaan property).

============================================================
7. RANK SYSTEM
============================================================
Contoh: Bronze, Silver, Gold, Platinum, Diamond, Master, Grandmaster, Dominion, Elite.
Setiap rank memiliki rating requirement, promotion condition, dll.

============================================================
8. PROMOTION & 9. RELEGATION SYSTEM
============================================================
Promotion harus membutuhkan qualification. Tambahkan sistem degradasi (Promotion Zone, Safe Zone, Relegation Zone) yang dievaluasi dalam beberapa pertandingan.

============================================================
10. LOCAL CHAMPIONSHIP FORMAT
============================================================
Prioritaskan format: Swiss Stage, Round Robin, Group Stage, Playoff, Grand Final (RNG Monopoly tidak boleh ditentukan dalam 1 match single-elimination).

============================================================
11. MATCH POINT SYSTEM
============================================================
Setiap pertandingan tournament menghasilkan point (Contoh: 1st: 10 points, 2nd: 7 points, dll). PLACEMENT / MATCH RESULT harus menjadi faktor utama.

============================================================
12 - 16. TOURNAMENT PROGRESSION & GLOBAL FINALS
============================================================
Struktur: Local -> City -> Provincial -> National -> Continental -> Global.
Grand Final menggunakan: BEST OF 5 agar RNG bisa diminimalisir.

============================================================
17. TEAM COMPETITION
============================================================
Sediakan mode Solo, Duo, Team (Solo tetap utama).

============================================================
18. SPECTATOR MODE & 19. REPLAY SYSTEM
============================================================
Spectator dapat melihat Board, Player, Money, Property, dll. Replay direkam sebagai sequence event untuk content, anti-cheat, dll.

============================================================
20 - 25. TOURNAMENT INTEGRITY, DISCONNECT, ANTI-COLLUSION & JUDICIAL
============================================================
Server authoritative, Anti-cheat, Disconnect policy (AI Takeover / Forfeit), deteksi Match fixing / abnormal trade.
Dispute Hierarchy: REPORT ↓ TOURNAMENT COMMISSION ↓ MEDIATION / ARBITRATION ↓ COURT ↓ APPEAL ↓ SUPREME COURT.

============================================================
26 - 29. SEASON, LEADERBOARD, HALL OF DOMINION, PLAYER LEGACY
============================================================
Setiap season memiliki ranked reset. Hall of Dominion mencatat historical record antar season. Player Legacy menyimpan career history.

============================================================
30 - 33. ESPORTS BROADCAST, REWARDS, FAIR PLAY & RNG FAIRNESS
============================================================
UI broadcast esports profesional. Reward dilarang bersifat Pay-To-Win (dadu premium dll tidak diizinkan). Dice result server authoritative.

============================================================
34 - 37. CORE MONOPOLY PROTECTION & DESIGN PHILOSOPHY
============================================================
JANGAN mengubah game menjadi city builder. "MEMBANGUN KARIER SEBAGAI PEMAIN PROPERTY STRATEGY TERBAIK DI DUNIA."
