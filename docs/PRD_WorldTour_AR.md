# PRODUCT REQUIREMENT DOCUMENT (PRD)
## WorldTour AR: Landmark Dunia
**Versi:** 2.0 — Detail & Extended  
**Platform:** Mobile (Android)  
**Dibuat:** 2025  
**Status:** Draft untuk Review

---

## Daftar Isi

1. [Ringkasan Proyek](#1-ringkasan-proyek)
2. [Target Pengguna](#2-target-pengguna)
3. [Kebutuhan Teknis & Batasan Sistem](#3-kebutuhan-teknis--batasan-sistem)
4. [Arsitektur Sistem](#4-arsitektur-sistem)
5. [Database 16 Landmark — Info Card & Bank Soal](#5-database-16-landmark--info-card--bank-soal)
6. [Fase 1 — Base Application (MVP)](#6-fase-1--base-application-mvp)
7. [Fase 2 — Future Development (Gamifikasi)](#7-fase-2--future-development-gamifikasi)
8. [Rencana Pengujian](#8-rencana-pengujian)
9. [Deliverables Tugas Akhir](#9-deliverables-tugas-akhir)
10. [Jadwal Pengembangan (Estimasi)](#10-jadwal-pengembangan-estimasi)

---

## 1. Ringkasan Proyek

| Atribut | Detail |
|---|---|
| **Nama Aplikasi** | WorldTour AR: Landmark Dunia |
| **Tagline** | *"Scan. Explore. Discover the World."* |
| **Platform** | Mobile — Android |
| **Game Engine** | Unity 2022.3 LTS |
| **SDK AR** | Vuforia Engine / AR Foundation |
| **Tujuan Utama** | Mengedukasi pengguna tentang 16 landmark bersejarah dunia melalui visualisasi AR 3D interaktif |
| **Target Eksplorasi** | 100% (16/16 landmark ter-scan) |

### Pernyataan Masalah

Materi geografi dan sejarah dunia seringkali bersifat pasif (buku teks, gambar statis) dan kurang menarik bagi generasi muda. Tidak ada cara mudah bagi pengguna awam untuk "merasakan" kehadiran landmark dunia tanpa harus bepergian ke luar negeri.

### Solusi

WorldTour AR menghadirkan landmark dunia ke atas meja pengguna dalam bentuk model 3D berskala menggunakan teknologi Augmented Reality, dilengkapi informasi edukasi kontekstual yang disajikan secara visual dan interaktif.

---

## 2. Target Pengguna

### Profil Pengguna Utama

| Dimensi | Deskripsi |
|---|---|
| **Usia** | Semua usia (anak-anak dengan pendampingan, remaja & dewasa mandiri) |
| **Segmen Utama** | Pelajar SD–SMA, mahasiswa, wisatawan, penggemar sejarah & geografi |
| **Perangkat** | Smartphone Android kamera belakang minimal 8MP |
| **Literasi Digital** | Dasar — mampu menginstal APK dan mengoperasikan kamera |
| **Motivasi** | Belajar sambil bermain, koleksi, eksplorasi virtual |

### User Persona

**Persona 1 — "Andi, Pelajar SMP (13 tahun)"**
- Suka bermain game mobile
- Bosan dengan pelajaran IPS yang monoton
- Ingin tahu lebih banyak tentang dunia luar

**Persona 2 — "Ibu Rini, Guru SD (35 tahun)"**
- Mencari media pembelajaran interaktif untuk kelas
- Membutuhkan alat peraga digital yang mudah digunakan
- Tertarik dengan teknologi AR untuk kegiatan belajar mengajar

---

## 3. Kebutuhan Teknis & Batasan Sistem

### A. Environment & Software

| Komponen | Spesifikasi |
|---|---|
| **Game Engine** | Unity 2022.3 LTS atau lebih baru |
| **Render Pipeline** | Universal Render Pipeline (URP) |
| **SDK AR** | Vuforia Engine 10.x (rekomendasi) atau AR Foundation + ARCore |
| **Target OS** | Android 8.0 (Oreo / API Level 26) ke atas |
| **Min. RAM Perangkat** | 2 GB (rekomendasi 3 GB+) |
| **Kamera** | Kamera belakang autofocus minimal 8MP |
| **Scripting Backend** | IL2CPP |
| **Target Architecture** | ARM64 |

### B. Batasan Grafis (Optimization Constraints)

| Parameter | Batasan |
|---|---|
| **Triangle Count per Landmark** | Maks. 3.000–5.000 triangle |
| **Total Triangle di Layar** | Di bawah 50.000 triangle |
| **Resolusi Tekstur** | Maks. 1024×1024 piksel |
| **Format Kompresi Tekstur** | ASTC (Android) |
| **Shader** | `URP/Simple Lit` atau `URP/Unlit` |
| **Target FPS** | Minimal 30 FPS stabil di perangkat mid-range |
| **Ukuran APK** | Di bawah 150 MB (direkomendasikan di bawah 100 MB) |

### C. Struktur Folder Project Unity

```
Assets/
├── _Scenes/
│   ├── MainMenu.unity
│   └── ARScene.unity
├── _Scripts/
│   ├── ARManager.cs
│   ├── LandmarkData.cs
│   ├── InfoCardController.cs
│   ├── ProgressManager.cs
│   └── UIManager.cs
├── _Prefabs/
│   ├── Landmarks/           ← 16 prefab model 3D
│   └── UI/                  ← Prefab kartu info, popup, slider
├── _Materials/
├── _Textures/
├── _Audio/                  ← SFX dan musik atmosfer (Fase 2)
├── _Fonts/
└── StreamingAssets/
    └── VuforiaConfiguration  ← Database marker Vuforia
```

---

## 4. Arsitektur Sistem

### Diagram Alur Data

```
[Kamera Perangkat]
        │
        ▼
[Vuforia / AR Foundation SDK]
        │ (Deteksi Image Target)
        ▼
[ARManager.cs] ──► Trigger OnTargetFound(landmarkID)
        │
        ├──► [LandmarkDatabase.cs]  ── Ambil data landmark berdasarkan ID
        │            │
        │            ▼
        │    [InfoCardController.cs] ── Tampilkan nama, lokasi, tahun, deskripsi
        │
        └──► [ProgressManager.cs]   ── Cek apakah landmark baru, update scannedCount
                     │
                     ▼
             [UIManager.cs]         ── Update Slider UI + cek Win State (16/16)
```

### Komponen Skrip Utama

| Script | Tanggung Jawab |
|---|---|
| `ARManager.cs` | Mengelola event Vuforia: `OnTargetFound` & `OnTargetLost`, mem-broadcast ID landmark |
| `LandmarkData.cs` | ScriptableObject yang menyimpan semua data landmark (nama, negara, tahun, deskripsi, soal) |
| `InfoCardController.cs` | Mengontrol tampilan/sembunyikan Info Card UI, mengisi data dari `LandmarkData` |
| `ProgressManager.cs` | Menyimpan `HashSet<int>` landmark yang sudah di-scan, menghitung progres, menyimpan ke `PlayerPrefs` |
| `UIManager.cs` | Mengupdate Slider, menampilkan Win State popup, mengelola navigasi antar panel |

---

## 5. Database 16 Landmark — Info Card & Bank Soal

> Berikut adalah 16 landmark berdasarkan model 3D yang tersedia (compressed_models). Setiap landmark dilengkapi data untuk **Info Card** dan **1 soal trivia**.

---

### Landmark #01 — Menara Eiffel

| Field | Konten |
|---|---|
| **Nama Landmark** | Menara Eiffel *(Tour Eiffel)* |
| **Negara** | Prancis 🇫🇷 |
| **Lokasi** | Paris |
| **Tahun Berdiri** | 1887–1889 M |
| **Deskripsi Info Card** | Menara Eiffel dibangun sebagai gerbang masuk Pameran Dunia 1889. Dirancang oleh insinyur Gustave Eiffel, menara besi setinggi 330 meter ini menjadi salah satu ikon paling terkenal di dunia. |
| **Fun Fact** | Menara Eiffel "tumbuh" hingga 15 cm lebih tinggi di musim panas karena pemuaian besi akibat panas. |

**Soal Trivia:**
> Untuk acara apakah Menara Eiffel dibangun pertama kali?
- **A. Perayaan Kemerdekaan Prancis**
- **B. Pameran Dunia 1889** ✅ *(Jawaban Benar)*
- **C. Olimpiade Paris 1900**

---

### Landmark #02 — Taj Mahal

| Field | Konten |
|---|---|
| **Nama Landmark** | Taj Mahal |
| **Negara** | India 🇮🇳 |
| **Lokasi** | Agra |
| **Tahun Berdiri** | 1632–1653 M |
| **Deskripsi Info Card** | Taj Mahal adalah mausoleum marmer putih yang dibangun oleh Kaisar Mughal Shah Jahan sebagai tanda cintanya kepada permaisuri tercintanya, Mumtaz Mahal. |
| **Fun Fact** | Warna kubah Taj Mahal bisa berubah: merah muda saat fajar, putih terang di siang hari, dan keemasan di bawah cahaya bulan. |

**Soal Trivia:**
> Untuk siapakah Taj Mahal dibangun?
- **A. Putri Shah Jahan**
- **B. Ibu Shah Jahan**
- **C. Permaisuri Mumtaz Mahal** ✅ *(Jawaban Benar)*

---

### Landmark #03 — Big Ben

| Field | Konten |
|---|---|
| **Nama Landmark** | Big Ben *(Elizabeth Tower)* |
| **Negara** | Inggris 🇬🇧 |
| **Lokasi** | London |
| **Tahun Berdiri** | 1844–1859 M |
| **Deskripsi Info Card** | Big Ben adalah nama populer untuk lonceng besar di dalam Elizabeth Tower. Suara dentang "bong" Big Ben telah menjadi salah satu suara paling ikonik di dunia. |
| **Fun Fact** | Big Ben sempat berhenti berdering selama 4 tahun (2017–2021) karena renovasi besar-besaran pada menaranya. |

**Soal Trivia:**
> Apa yang sebenarnya dimaksud dengan nama "Big Ben"?
- **A. Nama menara jam secara keseluruhan**
- **B. Nama lonceng besar di dalam menara** ✅ *(Jawaban Benar)*
- **C. Nama jam dindingnya**

---

### Landmark #04 — Burj Khalifa

| Field | Konten |
|---|---|
| **Nama Landmark** | Burj Khalifa |
| **Negara** | Uni Emirat Arab 🇦🇪 |
| **Lokasi** | Dubai |
| **Tahun Berdiri** | 2010 M |
| **Deskripsi Info Card** | Burj Khalifa adalah struktur buatan manusia tertinggi di dunia, dengan ketinggian mencapai 828 meter. Gedung ini memiliki 163 lantai dan lift tercepat di dunia. |
| **Fun Fact** | Gedung ini sangat tinggi sehingga kamu bisa melihat matahari terbenam dua kali dalam sehari—satu dari bawah, satu lagi dari puncak! |

**Soal Trivia:**
> Di kota mana Burj Khalifa berada?
- **A. Abu Dhabi**
- **B. Riyadh**
- **C. Dubai** ✅ *(Jawaban Benar)*

---

### Landmark #05 — Chichen Itza

| Field | Konten |
|---|---|
| **Nama Landmark** | Chichen Itza |
| **Negara** | Meksiko 🇲🇽 |
| **Lokasi** | Semenanjung Yucatan |
| **Tahun Berdiri** | ~Abad ke-6 M |
| **Deskripsi Info Card** | Chichen Itza adalah salah satu kota kuno terbesar yang dibangun oleh peradaban Maya. Pusatnya adalah piramida berundak bernama El Castillo (Kuil Kukulcan). |
| **Fun Fact** | Pada titik balik matahari musim semi dan gugur, bayangan piramida membentuk ilusi seperti ular besar merayap turun! |

**Soal Trivia:**
> Peradaban apakah yang membangun Chichen Itza?
- **A. Aztec**
- **B. Inca**
- **C. Maya** ✅ *(Jawaban Benar)*

---

### Landmark #06 — Christ the Redeemer

| Field | Konten |
|---|---|
| **Nama Landmark** | Christ the Redeemer *(Cristo Redentor)* |
| **Negara** | Brasil 🇧🇷 |
| **Lokasi** | Rio de Janeiro |
| **Tahun Berdiri** | 1922–1931 M |
| **Deskripsi Info Card** | Patung Yesus Kristus raksasa yang berdiri setinggi 30 meter di puncak Gunung Corcovado ini membentangkan tangannya seakan memeluk seluruh kota Rio de Janeiro. |
| **Fun Fact** | Karena letaknya di dataran tinggi, patung ini tersambar petir rata-rata 3-6 kali setiap tahunnya! |

**Soal Trivia:**
> Di negara manakah patung Christ the Redeemer berada?
- **A. Argentina**
- **B. Brasil** ✅ *(Jawaban Benar)*
- **C. Kolombia**

---

### Landmark #07 — Tembok Besar Tiongkok

| Field | Konten |
|---|---|
| **Nama Landmark** | Tembok Besar Tiongkok |
| **Negara** | Tiongkok 🇨🇳 |
| **Lokasi** | Tiongkok Utara |
| **Tahun Berdiri** | Abad ke-7 SM |
| **Deskripsi Info Card** | Sistem pertahanan militer terpanjang di dunia yang membentang lebih dari 21.000 kilometer. Dibangun untuk melindungi Tiongkok dari serangan bangsa Mongol. |
| **Fun Fact** | Mitos bahwa Tembok Besar terlihat dari luar angkasa dengan mata telanjang adalah salah. |

**Soal Trivia:**
> Apa tujuan utama dibangunnya Tembok Besar Tiongkok?
- **A. Sebagai jalur perdagangan Jalur Sutra**
- **B. Sebagai sistem pertahanan dari serangan musuh** ✅ *(Jawaban Benar)*
- **C. Sebagai saluran irigasi untuk pertanian**

---

### Landmark #08 — Menara Pisa

| Field | Konten |
|---|---|
| **Nama Landmark** | Menara Miring Pisa |
| **Negara** | Italia 🇮🇹 |
| **Lokasi** | Pisa |
| **Tahun Berdiri** | 1173–1372 M |
| **Deskripsi Info Card** | Menara lonceng ini mulai miring saat proses konstruksi karena dibangun di atas tanah liat yang lunak. Dibutuhkan hampir 200 tahun untuk menyelesaikannya. |
| **Fun Fact** | Galileo Galilei konon pernah menjatuhkan dua bola meriam dengan massa berbeda dari puncak menara ini untuk membuktikan teori gravitasinya. |

**Soal Trivia:**
> Mengapa Menara Pisa menjadi miring?
- **A. Disengaja oleh arsiteknya**
- **B. Terkena gempa bumi**
- **C. Fondasi dibangun di tanah lunak** ✅ *(Jawaban Benar)*

---

### Landmark #09 — Moai (Easter Island)

| Field | Konten |
|---|---|
| **Nama Landmark** | Patung Moai |
| **Negara** | Chile 🇨🇱 |
| **Lokasi** | Pulau Paskah |
| **Tahun Berdiri** | 1250–1500 M |
| **Deskripsi Info Card** | Ratusan patung batu raksasa berbentuk kepala manusia yang dipahat oleh suku Rapa Nui. Banyak yang tingginya mencapai lebih dari 4 meter. |
| **Fun Fact** | Meskipun dikenal sebagai "kepala" batu, para arkeolog menemukan bahwa patung Moai sebenarnya memiliki badan utuh yang terkubur di bawah tanah! |

**Soal Trivia:**
> Patung Moai terdapat di pulau apa?
- **A. Pulau Paskah** ✅ *(Jawaban Benar)*
- **B. Pulau Galapagos**
- **C. Kepulauan Canary**

---

### Landmark #10 — Gunung Fuji

| Field | Konten |
|---|---|
| **Nama Landmark** | Gunung Fuji |
| **Negara** | Jepang 🇯🇵 |
| **Lokasi** | Pulau Honshu |
| **Tahun Berdiri** | Bentukan Alami |
| **Deskripsi Info Card** | Gunung tertinggi di Jepang (3.776 m) ini adalah ikon budaya yang sakral. Bentuk kerucutnya yang sangat simetris sering menjadi objek seni dan fotografi. |
| **Fun Fact** | Gunung Fuji adalah gunung berapi aktif (stratovolcano), meskipun letusan terakhirnya terjadi pada tahun 1707. |

**Soal Trivia:**
> Gunung Fuji terletak di negara mana?
- **A. Tiongkok**
- **B. Korea Selatan**
- **C. Jepang** ✅ *(Jawaban Benar)*

---

### Landmark #11 — Menara Kembar Petronas

| Field | Konten |
|---|---|
| **Nama Landmark** | Menara Kembar Petronas |
| **Negara** | Malaysia 🇲🇾 |
| **Lokasi** | Kuala Lumpur |
| **Tahun Berdiri** | 1998 M |
| **Deskripsi Info Card** | Sempat menjadi gedung tertinggi di dunia hingga tahun 2004, menara ikonik setinggi 451,9 meter ini memiliki Jembatan Udara (Skybridge) yang menghubungkan kedua menara. |
| **Fun Fact** | Desain arsitektur menara ini terinspirasi dari bentuk geometris dalam seni arsitektur Islam kuno (bintang segi delapan). |

**Soal Trivia:**
> Apa nama jembatan yang menghubungkan kedua menara Petronas?
- **A. Golden Gate Bridge**
- **B. Skybridge** ✅ *(Jawaban Benar)*
- **C. Tower Bridge**

---

### Landmark #12 — Sphinx Agung

| Field | Konten |
|---|---|
| **Nama Landmark** | Sphinx Agung Giza |
| **Negara** | Mesir 🇪🇬 |
| **Lokasi** | Giza |
| **Tahun Berdiri** | ~2500 SM |
| **Deskripsi Info Card** | Patung monolitik raksasa berbadan singa dan berkepala manusia ini dipercaya merupakan representasi dari Firaun Khafre, pelindung piramida. |
| **Fun Fact** | Hidung Sphinx yang hilang tidak dihancurkan oleh pasukan Napoleon seperti mitos populer, melainkan telah hilang jauh sebelum Napoleon datang ke Mesir. |

**Soal Trivia:**
> Sphinx memiliki badan hewan apa?
- **A. Kuda**
- **B. Rajawali**
- **C. Singa** ✅ *(Jawaban Benar)*

---

### Landmark #13 — Patung Liberty

| Field | Konten |
|---|---|
| **Nama Landmark** | Patung Liberty |
| **Negara** | Amerika Serikat 🇺🇸 |
| **Lokasi** | New York |
| **Tahun Berdiri** | 1886 M |
| **Deskripsi Info Card** | Monumen raksasa wanita membawa obor ini adalah hadiah persahabatan dari Prancis kepada Amerika Serikat, dan menjadi simbol kebebasan bagi imigran. |
| **Fun Fact** | Kerangka besi di dalam patung Liberty dirancang oleh Gustave Eiffel, arsitek yang sama yang membuat Menara Eiffel! |

**Soal Trivia:**
> Patung Liberty merupakan hadiah dari negara mana?
- **A. Inggris**
- **B. Prancis** ✅ *(Jawaban Benar)*
- **C. Italia**

---

### Landmark #14 — Pura Ulun Danu Beratan

| Field | Konten |
|---|---|
| **Nama Landmark** | Pura Ulun Danu Beratan |
| **Negara** | Indonesia 🇮🇩 |
| **Lokasi** | Bedugul, Bali |
| **Tahun Berdiri** | 1633 M |
| **Deskripsi Info Card** | Pura terapung ikonik ini terletak di tepi Danau Beratan. Didirikan untuk memuja Dewi Danu, yaitu dewi air, danau, dan sungai dalam kepercayaan Hindu Bali. |
| **Fun Fact** | Gambar pura ini bisa kamu temukan menghiasi bagian belakang dari uang kertas pecahan Rp 50.000 (edisi lama)! |

**Soal Trivia:**
> Pura Ulun Danu terletak di pulau apa?
- **A. Jawa**
- **B. Sumatera**
- **C. Bali** ✅ *(Jawaban Benar)*

---

### Landmark #15 — Sydney Opera House

| Field | Konten |
|---|---|
| **Nama Landmark** | Sydney Opera House |
| **Negara** | Australia 🇦🇺 |
| **Lokasi** | Sydney |
| **Tahun Berdiri** | 1973 M |
| **Deskripsi Info Card** | Gedung opera dengan atap unik yang melambangkan cangkang atau layar kapal ini adalah mahakarya arsitektur modern rancangan Jørn Utzon. |
| **Fun Fact** | Jørn Utzon menang sayembara desain, namun ia mengundurkan diri di tengah pembangunan karena perselisihan dengan pemerintah. |

**Soal Trivia:**
> Arsitektur atap Sydney Opera House terinspirasi oleh bentuk apa?
- **A. Gelombang laut / cangkang** ✅ *(Jawaban Benar)*
- **B. Topi koki**
- **C. Pegunungan es**

---

### Landmark #16 — Piramida Giza

| Field | Konten |
|---|---|
| **Nama Landmark** | Piramida Agung Giza |
| **Negara** | Mesir 🇪🇬 |
| **Lokasi** | Giza |
| **Tahun Berdiri** | ~2560 SM |
| **Deskripsi Info Card** | Satu-satunya dari Tujuh Keajaiban Dunia Kuno yang masih berdiri. Terdiri dari lebih dari 2 juta balok batu raksasa dan dibangun sebagai makam Firaun Khufu. |
| **Fun Fact** | Para ilmuwan dan arkeolog masih berdebat mengenai bagaimana persisnya batu seberat puluhan ton itu bisa diangkat hingga puncak pada ribuan tahun lalu! |

**Soal Trivia:**
> Piramida Giza dibangun sebagai makam untuk raja/Firaun siapa?
- **A. Ramesses II**
- **B. Tutankhamun**
- **C. Khufu** ✅ *(Jawaban Benar)*

---

### Ringkasan Tabel 16 Landmark

| No | Nama Landmark | Negara | Benua | Tahun Berdiri |
|---|---|---|---|---|
| 01 | Menara Eiffel | Prancis 🇫🇷 | Eropa | 1887–1889 M |
| 02 | Taj Mahal | India 🇮🇳 | Asia | 1632–1653 M |
| 03 | Big Ben | Inggris 🇬🇧 | Eropa | 1844–1859 M |
| 04 | Burj Khalifa | UEA 🇦🇪 | Asia | 2010 M |
| 05 | Chichen Itza | Meksiko 🇲🇽 | Amerika | ~Abad ke-6 M |
| 06 | Christ the Redeemer | Brasil 🇧🇷 | Amerika | 1922–1931 M |
| 07 | Tembok Besar | Tiongkok 🇨🇳 | Asia | Abad ke-7 SM |
| 08 | Menara Pisa | Italia 🇮🇹 | Eropa | 1173–1372 M |
| 09 | Moai | Chile 🇨🇱 | Oseania/Amerika | 1250–1500 M |
| 10 | Gunung Fuji | Jepang 🇯🇵 | Asia | Alami |
| 11 | Petronas Towers | Malaysia 🇲🇾 | Asia | 1998 M |
| 12 | Sphinx | Mesir 🇪🇬 | Afrika | ~2500 SM |
| 13 | Patung Liberty | AS 🇺🇸 | Amerika | 1886 M |
| 14 | Pura Ulun Danu | Indonesia 🇮🇩 | Asia | 1633 M |
| 15 | Sydney Opera House | Australia 🇦🇺 | Oseania | 1973 M |
| 16 | Piramida Giza | Mesir 🇪🇬 | Afrika | ~2560 SM |

---

## 6. Fase 1 — Base Application (MVP)

### Fitur 1.1: AR Marker Tracking

**Deskripsi:** Aplikasi mendeteksi 16 Image Target (kartu marker) unik yang merepresentasikan masing-masing landmark.

**Spesifikasi Teknis Marker:**

| Atribut | Nilai |
|---|---|
| Jumlah marker | 16 buah |
| Rekomendasi ukuran cetak | 10 × 10 cm (minimum) |
| Rating Vuforia | Minimal 3 bintang (dari 5) untuk tracking stabil |
| Format gambar | PNG, kontras tinggi, kaya detail, hindari simetri |
| Nama konvensi prefab | `LM_01_Borobudur`, `LM_02_TajMahal`, dst. |

**Kriteria Sukses:**
- Objek 3D muncul di atas marker dalam waktu ≤ 1 detik setelah terdeteksi
- Tidak ada *jitter* (getaran berlebih) saat tracking aktif
- Objek tersembunyi otomatis saat marker keluar frame kamera

**Pseudocode `ARManager.cs`:**
```csharp
public class ARManager : MonoBehaviour, ITrackableEventHandler
{
    [SerializeField] private int landmarkID;
    [SerializeField] private LandmarkData landmarkData;

    public void OnTrackableStateChanged(TrackableBehaviour.Status previous,
                                        TrackableBehaviour.Status newStatus)
    {
        if (newStatus == TrackableBehaviour.Status.DETECTED ||
            newStatus == TrackableBehaviour.Status.TRACKED)
        {
            OnTargetFound();
        }
        else
        {
            OnTargetLost();
        }
    }

    private void OnTargetFound()
    {
        // 1. Aktifkan objek 3D
        // 2. Kirim data ke InfoCardController
        // 3. Notifikasi ProgressManager
        InfoCardController.Instance.ShowCard(landmarkData);
        ProgressManager.Instance.RegisterScan(landmarkID);
    }

    private void OnTargetLost()
    {
        InfoCardController.Instance.HideCard();
    }
}
```

---

### Fitur 1.2: Screen-Space UI Information Card

**Deskripsi:** Panel UI 2D yang menempel di layar (bukan objek AR 3D) untuk menampilkan informasi edukasi saat landmark terdeteksi.

**Layout Info Card (Portrait Mode):**

```
┌─────────────────────────────────────────┐
│ 🌍  [NAMA LANDMARK]           [No. XX] │
│─────────────────────────────────────────│
│ 📍 [Negara], [Lokasi Kota]             │
│ 🏛️  Berdiri: [Tahun / Periode]          │
│─────────────────────────────────────────│
│                                         │
│  [DESKRIPSI 2-3 KALIMAT]               │
│                                         │
│  💡 Fun Fact: [Fakta Menarik]           │
│                                         │
│─────────────────────────────────────────│
│           [ Ambil Cap ▶ ]               │  ← hanya Fase 2
└─────────────────────────────────────────┘
```

**Field Data yang Ditampilkan:**

| Field UI | Sumber Data | Tipe |
|---|---|---|
| Nama Landmark | `LandmarkData.landmarkName` | `string` |
| Negara + Lokasi | `LandmarkData.country` + `LandmarkData.city` | `string` |
| Tahun Berdiri | `LandmarkData.yearBuilt` | `string` |
| Deskripsi | `LandmarkData.description` | `string` |
| Fun Fact | `LandmarkData.funFact` | `string` |
| Nomor Landmark | `LandmarkData.landmarkID` | `int` |

**ScriptableObject `LandmarkData.cs`:**
```csharp
[CreateAssetMenu(fileName = "LandmarkData", menuName = "WorldTourAR/LandmarkData")]
public class LandmarkData : ScriptableObject
{
    public int landmarkID;
    public string landmarkName;
    public string country;
    public string city;
    public string yearBuilt;
    [TextArea(3, 6)] public string description;
    [TextArea(1, 3)] public string funFact;

    // Fase 2
    public string triviaQuestion;
    public string[] triviaOptions;      // Panjang: 3
    public int correctAnswerIndex;      // 0 = A, 1 = B, 2 = C
    public AudioClip atmosphereMusic;
    public Sprite passportStamp;
}
```

---

### Fitur 1.3: Core Progress Tracker

**Deskripsi:** Sistem pelacak progres eksplorasi pengguna yang tersimpan di antara sesi.

**Logika Koding:**

```csharp
public class ProgressManager : MonoBehaviour
{
    public static ProgressManager Instance;

    private HashSet<int> scannedLandmarks = new HashSet<int>();
    private const int TOTAL_LANDMARKS = 16;

    public void RegisterScan(int landmarkID)
    {
        if (!scannedLandmarks.Contains(landmarkID))
        {
            scannedLandmarks.Add(landmarkID);
            SaveProgress();
            UIManager.Instance.UpdateProgressSlider(scannedLandmarks.Count, TOTAL_LANDMARKS);

            if (scannedLandmarks.Count >= TOTAL_LANDMARKS)
            {
                UIManager.Instance.ShowWinState();
            }
        }
    }

    private void SaveProgress()
    {
        // Simpan ke PlayerPrefs sebagai string CSV
        PlayerPrefs.SetString("ScannedLandmarks",
            string.Join(",", scannedLandmarks));
        PlayerPrefs.Save();
    }

    private void LoadProgress()
    {
        string saved = PlayerPrefs.GetString("ScannedLandmarks", "");
        if (!string.IsNullOrEmpty(saved))
        {
            foreach (string id in saved.Split(','))
            {
                if (int.TryParse(id, out int parsedID))
                    scannedLandmarks.Add(parsedID);
            }
        }
    }
}
```

**UI Progress Tracker:**

| Elemen UI | Komponen Unity | Detail |
|---|---|---|
| Bar Progres | `Slider` (read-only) | Range 0–16, warna hijau |
| Teks Counter | `TextMeshPro` | Format: "5 / 16 Landmark" |
| Label Persen | `TextMeshPro` | Format: "33%" |
| Posisi di layar | Anchor: Top-Center | Margin 20px dari tepi atas |

---

### Alur Pengguna — Fase 1

```
[MAIN MENU]
    │
    ├── Tombol "MULAI EKSPLORASI"
    │       │
    │       ▼
    │   [IZIN KAMERA] ──(Ditolak)──► Tampilkan pesan error + tombol buka Settings
    │       │ (Diterima)
    │       ▼
    │   [LAYAR AR AKTIF]
    │       │
    │       ├── Arahkan kamera ke kartu marker
    │       │       │
    │       │       ├── (Marker Terdeteksi)
    │       │       │       ├── Model 3D muncul di atas marker
    │       │       │       ├── Info Card tampil di layar
    │       │       │       └── Progress Slider naik +1 (jika landmark baru)
    │       │       │
    │       │       └── (Marker Hilang)
    │       │               └── Model & Info Card tersembunyi
    │       │
    │       └── Tombol "KEMBALI" ──► Main Menu
    │
    ├── Tombol "PROGRES" ──► Layar grid 16 landmark (terkunci/terbuka)
    │
    └── Tombol "RESET" ──► Dialog konfirmasi ──► Hapus PlayerPrefs
```

---

## 7. Fase 2 — Future Development (Gamifikasi)

> **Prasyarat:** Fase 1 sudah selesai 100%, di-build APK, dan bebas *bug* kritis.

---

### Fitur 2.1: Sistem Paspor Virtual

**Deskripsi:** Mengganti tampilan progress tracker sederhana menjadi buku paspor digital interaktif.

**Spesifikasi UI Paspor:**

| Elemen | Detail |
|---|---|
| Tombol akses | Ikon paspor di pojok kanan bawah layar AR |
| Animasi buka | Slide-up panel dari bawah layar (0.3 detik, EaseOutQuart) |
| Layout isi | Grid 4×4 = 16 slot cap (dengan nama negara di bawah setiap slot) |
| Slot terkunci | Gambar cap abu-abu, transparan 40% |
| Slot terbuka | Gambar cap berwarna penuh + efek glow |
| Animasi cap baru | Scale dari 0→1.2→1.0 dalam 0.6 detik + SFX stamp |

---

### Fitur 2.2: Trivia Challenge

**Deskripsi:** Kuis 1 pertanyaan pilihan ganda sebagai syarat untuk mendapatkan cap paspor.

**Alur Trivia:**

```
[Info Card Tampil]
    │
    └── Tombol "Ambil Cap ▶"
            │
            ▼
    [Panel Trivia] ── Tampilkan pertanyaan + 3 opsi (A/B/C)
            │
            ├── (Jawaban BENAR)
            │       ├── SFX: "Koin / Sukses"
            │       ├── Animasi: Centang hijau ✅
            │       ├── Panggil: PassportManager.UnlockStamp(landmarkID)
            │       └── Update: Progress Tracker +1
            │
            └── (Jawaban SALAH)
                    ├── SFX: "Buzzer / Gagal"
                    ├── Animasi: Tanda silang merah ❌
                    ├── Toast: "Baca kembali informasinya ya! 📖"
                    └── Kembali ke tampilan Info Card (bisa coba lagi)
```

**Implementasi Anti-Cheat:** Setiap kali Info Card dibuka, urutan tampilan opsi jawaban diacak (*shuffle*) menggunakan Fisher-Yates agar pengguna tidak hafal posisi jawaban.

---

### Fitur 2.3: Immersive Soundscape

| Event | Aksi Audio |
|---|---|
| App dibuka / Main Menu | Musik ambient world/globe (looping, volume 60%) |
| `OnTargetFound` | CrossFade 1 detik ke musik tradisional negara landmark |
| `OnTargetLost` | FadeOut 1.5 detik, kembali ke musik ambient |
| Jawaban benar | SFX "Success Chime" (0.5 detik, tidak interruptible) |
| Jawaban salah | SFX "Wrong Buzz" (0.3 detik) |
| Cap ditumbuk | SFX "Stamp Thud" + "Approval Chime" |
| 16/16 selesai | Musik fanfare kemenangan (8 detik) |

**Rekomendasi Musik Tradisional per Region:**

| Landmark | Genre / Nuansa Musik |
|---|---|
| Borobudur, Angkor Wat | Gamelan Jawa, Kecak Bali, Suling Bambu |
| Taj Mahal | Sitar, Tabla India |
| Menara Eiffel | Akordeon Prancis, French Café |
| Colosseum, Hagia Sophia | Musik era Romawi/Byzantium, Suling Yunani |
| Tembok Besar, | Erhu, Guqin Tiongkok |
| Piramida Giza | Oud Arab, Perkusi Mesir |
| Patung Liberty | Jazz New Orleans, Americana |
| Machu Picchu, Christ the Redeemer | Quena & Charango Andean, Samba Brasil |
| Sydney Opera House | Didgeridoo, Australian Folk |
| Big Ben, Stonehenge | British Folk, Celtic Harp |
| Petra | Oud Arab, Perkusi Nabatean |

---

### Fitur 2.4: Visual Juice (Animasi LeanTween/DOTween)

| Momen | Animasi | Parameter |
|---|---|---|
| Model 3D muncul | Scale: `(0,0,0)` → `(1,1,1)` | Durasi: 0.5s, Ease: EaseOutBack |
| Model 3D hilang | Scale: `(1,1,1)` → `(0,0,0)` | Durasi: 0.3s, Ease: EaseInBack |
| Info Card muncul | Slide dari bawah + FadeIn | Durasi: 0.4s, Ease: EaseOutQuart |
| Tombol "Ambil Cap" | Pulse scale (1.0 → 1.05 → 1.0) looping | Durasi: 1.2s, looping |
| Jawaban dipilih | Shake scale salah / bounce scale benar | 0.3s / 0.5s |
| Cap baru di Paspor | Scale 0 → 1.2 → 1.0 + particle burst | 0.6s, EaseOutElastic |
| Win State popup | Scale center dari 0 → 1 + confetti particle | 0.8s, EaseOutBounce |

---

### Fitur 2.5: Win State & Sertifikat Global Explorer

**Kondisi Trigger:** `scannedLandmarks.Count >= 16` DAN semua jawaban trivia benar.

**Konten Win State Panel:**
- Judul: **"🌍 SELAMAT! Kamu adalah Global Explorer!"**
- Animasi confetti berwarna (Particle System Unity)
- Ringkasan: Total waktu eksplorasi, tanggal selesai
- Tombol "Lihat Sertifikat" → membuka tampilan sertifikat digital
- Tombol "Bagikan" → screenshot + share intent Android

---

## 8. Rencana Pengujian

### Alpha Test — Unity Editor

| Skenario | Metode | Kriteria Lulus |
|---|---|---|
| Semua marker terdeteksi | Webcam laptop + kartu dicetak | 16/16 marker terbaca stabil |
| Info Card menampilkan data benar | Periksa setiap 16 kartu | Tidak ada data yang salah/tertukar |
| Progress tersimpan setelah restart | Tutup & buka app lagi di Editor | Counter tidak reset ke 0 |
| Trivia kuis menerima jawaban benar/salah | Klik A, B, C secara manual | SFX dan logika sesuai spesifikasi |
| Win State muncul di 16/16 | Scan semua kartu | Popup tampil, musik fanfare berbunyi |

### Beta Test — Perangkat Fisik Android

| Skenario | Perangkat Uji | Kriteria Lulus |
|---|---|---|
| Performa FPS model paling berat (Borobudur) | HP mid-range Android | ≥ 30 FPS stabil |
| Tracking di cahaya redup (kamar ber-lampu kecil) | Ruangan 50 lux | Marker terdeteksi dalam ≤ 2 detik |
| Tracking di cahaya terang (sinar matahari) | Outdoor | Tidak ada false positive |
| Ukuran APK | — | ≤ 150 MB |
| Instalasi APK di perangkat baru | HP tanpa Unity | Instalasi berhasil, app berjalan |
| Izin kamera ditolak & diterima | Pengaturan HP | Pesan error tampil / AR aktif |
| Rotasi layar (portrait ↔ landscape) | — | UI tidak rusak |

### Checklist Final Sebelum Submit

- [ ] Semua 16 marker dapat terdeteksi
- [ ] Semua 16 Info Card menampilkan konten yang benar
- [ ] Progress tersimpan di `PlayerPrefs` dan persisten setelah app ditutup
- [ ] Win State muncul tepat saat landmark ke-16 di-scan
- [ ] Tidak ada `NullReferenceException` di Console saat runtime
- [ ] APK dapat diinstal di HP Android tanpa Unity terinstall
- [ ] FPS ≥ 30 di perangkat mid-range
- [ ] Folder `Library/` dan `Temp/` telah dihapus dari project ZIP

---

## 9. Deliverables Tugas Akhir

| No | Berkas | Format | Keterangan |
|---|---|---|---|
| 1 | Aplikasi | `.APK` | Siap di-install, sudah di-sign dengan debug key |
| 2 | Project Unity | `.ZIP` | Tanpa folder `Library/` dan `Temp/` |
| 3 | Lembar Marker | `.PDF` | 16 marker siap cetak, ukuran 10×10 cm per marker |
| 4 | Poster Proyek | `.PDF` / `.PNG` | A3 landscape, berisi nama app, arsitektur, screenshot |
| 5 | Video Presentasi | `.MP4` | Durasi 3–5 menit, resolusi min. 720p |

### Panduan Video Presentasi (5 Menit)

```
00:00 – 00:30  Opening: Perkenalan diri + nama aplikasi
00:30 – 01:30  Demo: Scan kartu, model muncul, Info Card tampil
01:30 – 02:30  Demo: Progres tracking, scan 3-4 landmark berbeda
02:30 – 03:30  Bedah kode: ProgressManager.cs dijelaskan baris per baris
03:30 – 04:30  Bedah kode: ARManager.cs + LandmarkData ScriptableObject
04:30 – 05:00  Closing: Kesimpulan + saran pengembangan Fase 2
```

---

## 10. Jadwal Pengembangan (Estimasi)

| Minggu | Fase | Target Penyelesaian |
|---|---|---|
| 1 | Setup | Project Unity baru, integrasi Vuforia, konfigurasi URP, setup AR camera |
| 2 | Aset 3D | Import / buat 16 model landmark, optimasi triangle count & tekstur |
| 3 | Marker | Buat / pilih 16 gambar marker, upload ke Vuforia Target Manager, download database |
| 4 | Scripting Core | Koding `ARManager.cs`, `LandmarkData.cs`, `ProgressManager.cs` |
| 5 | UI Fase 1 | Koding Info Card, Progress Slider, Main Menu, Win State popup |
| 6 | Testing Alpha | Uji semua 16 marker di Editor, bug fixing, isi semua data `LandmarkData` |
| 7 | Build & Beta | Build APK, test di perangkat fisik, optimasi FPS, bug fixing final |
| 8 *(opsional)* | Fase 2 | Paspor Virtual, Trivia, Soundscape, Animasi LeanTween |

---

*Dokumen ini bersifat living document — dapat diperbarui seiring perkembangan proyek.*  
*Versi 2.0 — WorldTour AR PRD — 2025*
