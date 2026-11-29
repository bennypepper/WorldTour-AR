import type { Continent, Locale } from "@/types/worldtour";

export interface UIStrings {
  appTagline: string;
  switchLanguage: string;
  loadingStage: string;
  nav: {
    explore: string;
    ar: string;
    passport: string;
    markers: string;
    guide: string;
  };
  continents: Record<Continent | "all", string>;
  lighting: {
    day: string;
    sunset: string;
    night: string;
  };
  explore: {
    startAR: string;
    openPassport: string;
    claimStamp: string;
    retakeForGold: string;
    goldMastered: string;
    builtLabel: string;
    scaleLabel: string;
    funFactTitle: string;
    hotspotsTitle: string;
    hotspotsHint: string;
    dragHint: string;
    arVerifiedBadge: string;
    stampedBadge: string;
    lockedBadge: string;
    selectLandmark: string;
    autoRotate: string;
    resetView: string;
  };
  quiz: {
    title: string;
    questionProgress: (current: number, total: number) => string;
    correctFeedback: string;
    wrongFeedback: string;
    readInfoHint: string;
    nextQuestion: string;
    finishQuiz: string;
    retryQuestion: string;
    retakeQuiz: string;
    stampUnlockedTitle: string;
    goldSealUnlocked: string;
    standardSealUnlocked: string;
    retryPenaltyNote: string;
    scoreLabel: (score: number, total: number) => string;
    viewInPassport: string;
    keepExploring: string;
    close: string;
  };
  ar: {
    title: string;
    subtitle: string;
    startCamera: string;
    stopCamera: string;
    cancelLoading: string;
    initializing: string;
    scanningPrompt: string;
    lightingTip: string;
    detectedBanner: (name: string) => string;
    takeSnapshot: string;
    snapshotSaved: string;
    openInfo: string;
    closeInfo: string;
    claimStamp: string;
    openMarkers: string;
    switchTo3D: string;
    permissionDeniedTitle: string;
    permissionDeniedBody: string;
    noCameraTitle: string;
    noCameraBody: string;
    targetsMissingTitle: string;
    targetsMissingBody: string;
    retryCamera: string;
  };
  passport: {
    coverHeading: string;
    coverSubheading: string;
    holderLabel: string;
    holderPlaceholder: string;
    progressLabel: (count: number, total: number) => string;
    arVerifiedStat: string;
    goldSealsStat: string;
    goldLabel: string;
    certificateBtn: string;
    certificateLockedHint: (remaining: number) => string;
    previewCertificate: string;
    resetBtn: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    resetConfirmAction: string;
    cancel: string;
    lockedSlot: string;
    stampedOn: string;
    inspectLandmark: string;
    winBannerTitle: string;
    winBannerBody: string;
  };
  certificate: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    editionLabel: string;
    editionIvory: string;
    editionMidnight: string;
    downloadPng: string;
    share: string;
    close: string;
    officialSeal: string;
    progressSeal: string;
    incompleteNote: (count: number) => string;
  };
  markers: {
    title: string;
    subtitle: string;
    printDeck: string;
    howToTitle: string;
    howToSubtitle: string;
    steps: { title: string; detail: string }[];
    teamTitle: string;
    teamSubtitle: string;
    supervisorLabel: string;
    openFullscreen: string;
    closeFullscreen: string;
    scanPrompt: string;
    inspectIn3D: string;
  };
  audio: {
    mute: string;
    unmute: string;
  };
}

export const STRINGS: Record<Locale, UIStrings> = {
  id: {
    appTagline: "Pindai. Jelajahi. Temukan Dunia.",
    switchLanguage: "Ganti bahasa ke Inggris",
    loadingStage: "Menyiapkan panggung 3D arsitektur...",
    nav: {
      explore: "Eksplorasi 3D",
      ar: "Kamera AR",
      passport: "Paspor",
      markers: "Kartu Marker",
      guide: "Panduan",
    },
    continents: {
      all: "Semua",
      asia: "Asia",
      europe: "Eropa",
      americas: "Amerika",
      africa: "Afrika",
      oceania: "Oseania",
    },
    lighting: {
      day: "Siang",
      sunset: "Senja",
      night: "Malam",
    },
    explore: {
      startAR: "Mulai Kamera AR",
      openPassport: "Buka Paspor",
      claimStamp: "Ambil Cap Paspor",
      retakeForGold: "Raih Cap Emas (3/3)",
      goldMastered: "Cap Emas Diraih",
      builtLabel: "Dibangun",
      scaleLabel: "Skala",
      funFactTitle: "Fakta Unik",
      hotspotsTitle: "Detail Arsitektur",
      hotspotsHint: "Ketuk pin di model 3D atau pilih titik di bawah untuk membaca detailnya.",
      dragHint: "Seret untuk memutar · Cubit/gulir untuk zoom",
      arVerifiedBadge: "Terverifikasi AR",
      stampedBadge: "Tercap",
      lockedBadge: "Belum Tercap",
      selectLandmark: "Pilih 16 Landmark Dunia",
      autoRotate: "Putar Otomatis",
      resetView: "Reset Kamera",
    },
    quiz: {
      title: "Tantangan Trivia",
      questionProgress: (c, t) => `Pertanyaan ${c} dari ${t}`,
      correctFeedback: "Tepat sekali!",
      wrongFeedback: "Belum tepat.",
      readInfoHint: "Petunjuk ada pada Info Card landmark. Coba jawab lagi atau lanjut ke soal berikutnya.",
      nextQuestion: "Pertanyaan Berikutnya",
      finishQuiz: "Selesaikan & Ambil Cap",
      retryQuestion: "Coba Lagi",
      retakeQuiz: "Ulangi Kuis",
      stampUnlockedTitle: "Cap Paspor Terbuka!",
      goldSealUnlocked: "Sempurna 3/3 pada percobaan pertama! Kamu meraih Cap Emas untuk landmark ini.",
      standardSealUnlocked: "Cap negara berhasil ditumbuk ke paspormu. Jawab 3/3 tanpa salah untuk meraih Cap Emas.",
      retryPenaltyNote: "Soal yang sempat salah tetap membuka Cap Paspor, tetapi tidak dihitung untuk Cap Emas.",
      scoreLabel: (s, t) => `Skor 1st-Try: ${s} / ${t}`,
      viewInPassport: "Lihat di Paspor",
      keepExploring: "Lanjut Eksplorasi",
      close: "Tutup",
    },
    ar: {
      title: "Pemindai AR 16 Landmark",
      subtitle: "Arahkan kamera ke kartu marker WorldTour AR untuk memunculkan model 3D langsung di atas meja.",
      startCamera: "Aktifkan Kamera AR",
      stopCamera: "Matikan Kamera",
      cancelLoading: "Batalkan",
      initializing: "Menyiapkan pelacak MindAR & model 3D...",
      scanningPrompt: "Arahkan kamera ke salah satu dari 16 kartu marker",
      lightingTip: "Pastikan pencahayaan cukup dan kartu terlihat utuh",
      detectedBanner: (name) => `${name} terdeteksi`,
      takeSnapshot: "Ambil Foto AR",
      snapshotSaved: "Foto AR tersimpan",
      openInfo: "Info & Fakta",
      closeInfo: "Tutup info",
      claimStamp: "Ambil Cap",
      openMarkers: "Lihat Kartu Marker",
      switchTo3D: "Buka Mode 3D Tanpa Marker",
      permissionDeniedTitle: "Izin kamera ditolak",
      permissionDeniedBody:
        "Aktifkan izin kamera untuk situs ini di pengaturan peramban, lalu coba lagi. Kamu tetap bisa menjelajahi semua 16 model 3D di Mode Eksplorasi 3D.",
      noCameraTitle: "Kamera tidak tersedia di perangkat ini",
      noCameraBody:
        "Peramban tidak menemukan kamera belakang atau konteks tidak mendukung WebGL AR. Gunakan Mode Eksplorasi 3D untuk memutar semua landmark langsung di layar.",
      targetsMissingTitle: "Database target AR belum siap",
      targetsMissingBody:
        "Berkas targets/worldtour.mind gagal dimuat. Muat ulang halaman atau gunakan Mode Eksplorasi 3D.",
      retryCamera: "Coba Lagi",
    },
    passport: {
      coverHeading: "Paspor Penjelajah Dunia",
      coverSubheading: "Koleksi 16 cap negara resmi WorldTour AR",
      holderLabel: "Nama Penjelajah",
      holderPlaceholder: "Tulis namamu untuk sertifikat...",
      progressLabel: (c, t) => `${c} / ${t} Cap Terkumpul`,
      arVerifiedStat: "Scan AR",
      goldSealsStat: "Cap Emas",
      goldLabel: "Cap Emas",
      certificateBtn: "Lihat Sertifikat Global Explorer",
      certificateLockedHint: (r) => `Kumpulkan ${r} cap lagi untuk membuka sertifikat resmi`,
      previewCertificate: "Pratinjau Sertifikat",
      resetBtn: "Reset Progres",
      resetConfirmTitle: "Reset semua cap paspor?",
      resetConfirmBody:
        "Semua cap negara, status verifikasi AR, dan skor trivia yang tersimpan di perangkat ini akan dihapus.",
      resetConfirmAction: "Ya, Reset Progres",
      cancel: "Batal",
      lockedSlot: "Belum dikunjungi",
      stampedOn: "Tercap",
      inspectLandmark: "Buka di 3D",
      winBannerTitle: "Selamat! Kamu adalah Global Explorer!",
      winBannerBody:
        "Seluruh 16 landmark dunia berhasil kamu taklukkan. Unduh dan bagikan sertifikat resmimu sekarang.",
    },
    certificate: {
      title: "Sertifikat Global Explorer",
      subtitle: "Bukti penyelesaian ekspedisi 16 landmark bersejarah dunia",
      nameLabel: "Nama di Sertifikat",
      namePlaceholder: "Ketik nama lengkapmu...",
      editionLabel: "Edisi Kertas",
      editionIvory: "Perkamen Klasik",
      editionMidnight: "Paspor Midnight",
      downloadPng: "Unduh PNG (HD)",
      share: "Bagikan",
      close: "Tutup",
      officialSeal: "RESMI",
      progressSeal: "PROGRES",
      incompleteNote: (c) => `Pratinjau progres saat ini (${c}/16 cap). Selesaikan semua 16 cap untuk stempel emas resmi.`,
    },
    markers: {
      title: "Dek 16 Kartu Marker",
      subtitle:
        "Tampilkan kartu di layar laptop untuk dipindai ponselmu, atau cetak lembar marker untuk pengalaman AR di atas meja.",
      printDeck: "Cetak Semua Marker",
      howToTitle: "Cara Menggunakan WorldTour AR",
      howToSubtitle: "Lima langkah cepat untuk memindai marker dan mengumpulkan 16 cap paspor.",
      steps: [
        {
          title: "Siapkan Kartu Marker",
          detail: "Buka tab Kartu Marker untuk layar penuh di laptop, atau cetak dek marker di kertas.",
        },
        {
          title: "Buka Kamera AR",
          detail: "Buka tab Kamera AR di browser ponselmu (tanpa instal aplikasi) dan izinkan kamera.",
        },
        {
          title: "Pindai Kartu",
          detail: "Arahkan kamera stabil ke kartu marker hingga model 3D landmark muncul di atasnya.",
        },
        {
          title: "Baca Info & Fakta",
          detail: "Ketuk Info & Fakta untuk mempelajari sejarah, arsitektur, dan fakta unik landmark.",
        },
        {
          title: "Kumpulkan 16 Cap",
          detail: "Jawab Tantangan Trivia untuk menumbuk cap negara ke Paspor hingga meraih sertifikat!",
        },
      ],
      teamTitle: "Tim Pengembang",
      teamSubtitle: "Dikembangkan awalnya untuk mata kuliah Extended Reality Design, Teknik Informatika Universitas Ma Chung — kini ditingkatkan ke WebAR v2.",
      supervisorLabel: "Dosen Pembimbing",
      openFullscreen: "Perbesar untuk Scan",
      closeFullscreen: "Tutup",
      scanPrompt: "Arahkan kamera ponsel (tab Kamera AR) ke kartu ini",
      inspectIn3D: "Lihat Model 3D",
    },
    audio: {
      mute: "Matikan suara",
      unmute: "Nyalakan suara",
    },
  },
  en: {
    appTagline: "Scan. Explore. Discover the World.",
    switchLanguage: "Switch language to Indonesian",
    loadingStage: "Loading 3D architectural stage...",
    nav: {
      explore: "3D Explorer",
      ar: "AR Camera",
      passport: "Passport",
      markers: "Marker Deck",
      guide: "Guide",
    },
    continents: {
      all: "All",
      asia: "Asia",
      europe: "Europe",
      americas: "Americas",
      africa: "Africa",
      oceania: "Oceania",
    },
    lighting: {
      day: "Day",
      sunset: "Sunset",
      night: "Night",
    },
    explore: {
      startAR: "Launch AR Camera",
      openPassport: "Open Passport",
      claimStamp: "Claim Passport Stamp",
      retakeForGold: "Earn Gold Seal (3/3)",
      goldMastered: "Gold Seal Earned",
      builtLabel: "Built",
      scaleLabel: "Scale",
      funFactTitle: "Fun Fact",
      hotspotsTitle: "Architectural Notes",
      hotspotsHint: "Tap any numbered pin on the 3D miniature or select below.",
      dragHint: "Drag to orbit · Pinch or scroll to zoom",
      arVerifiedBadge: "AR Verified",
      stampedBadge: "Stamped",
      lockedBadge: "Unstamped",
      selectLandmark: "Explore 16 World Landmarks",
      autoRotate: "Auto Orbit",
      resetView: "Reset Camera",
    },
    quiz: {
      title: "Trivia Challenge",
      questionProgress: (c, t) => `Question ${c} of ${t}`,
      correctFeedback: "Spot on!",
      wrongFeedback: "Not quite.",
      readInfoHint: "Check the landmark info card for a clue, retry, or move to the next question.",
      nextQuestion: "Next Question",
      finishQuiz: "Finish & Claim Stamp",
      retryQuestion: "Try Again",
      retakeQuiz: "Retake Quiz",
      stampUnlockedTitle: "Passport Stamp Unlocked!",
      goldSealUnlocked: "Perfect 3/3 on first attempt! You earned the Gold Explorer Seal for this landmark.",
      standardSealUnlocked: "Country stamp added to your passport. Score 3/3 with zero misses to upgrade to a Gold Seal.",
      retryPenaltyNote: "Retried questions still unlock the country stamp, but Gold Seals require first-try accuracy.",
      scoreLabel: (s, t) => `First-Try: ${s} / ${t}`,
      viewInPassport: "View in Passport",
      keepExploring: "Keep Exploring",
      close: "Close",
    },
    ar: {
      title: "16-Landmark AR Scanner",
      subtitle: "Point your camera at any WorldTour AR marker card to summon the interactive 3D miniature onto your desk.",
      startCamera: "Enable AR Camera",
      stopCamera: "Stop Camera",
      cancelLoading: "Cancel",
      initializing: "Loading MindAR tracker & 3D miniatures...",
      scanningPrompt: "Point your camera at any of the 16 marker cards",
      lightingTip: "Use steady lighting and keep the full card border in view",
      detectedBanner: (name) => `${name} detected`,
      takeSnapshot: "AR Snapshot",
      snapshotSaved: "AR photo saved",
      openInfo: "Info & Facts",
      closeInfo: "Close info",
      claimStamp: "Claim Stamp",
      openMarkers: "View Marker Deck",
      switchTo3D: "Explore in 3D Without Markers",
      permissionDeniedTitle: "Camera permission blocked",
      permissionDeniedBody:
        "Allow camera access for this site in your browser settings and retry. You can still inspect all 16 landmarks in 3D Explorer mode.",
      noCameraTitle: "Camera unavailable on this device",
      noCameraBody:
        "No rear camera was detected or WebGL AR is unsupported here. Switch to 3D Explorer to inspect all 16 miniatures directly.",
      targetsMissingTitle: "AR target database unavailable",
      targetsMissingBody:
        "Could not load targets/worldtour.mind. Reload the page or switch to 3D Explorer mode.",
      retryCamera: "Try Again",
    },
    passport: {
      coverHeading: "World Explorer Passport",
      coverSubheading: "Official 16-country WorldTour AR stamp book",
      holderLabel: "Explorer Name",
      holderPlaceholder: "Enter your name for the certificate...",
      progressLabel: (c, t) => `${c} / ${t} Stamps Collected`,
      arVerifiedStat: "AR Scans",
      goldSealsStat: "Gold Seals",
      goldLabel: "Gold Seal",
      certificateBtn: "View Global Explorer Certificate",
      certificateLockedHint: (r) => `Collect ${r} more stamps to unlock the official seal`,
      previewCertificate: "Preview Certificate",
      resetBtn: "Reset Progress",
      resetConfirmTitle: "Reset all passport progress?",
      resetConfirmBody:
        "This clears all collected country stamps, AR verification badges, and trivia scores stored on this device.",
      resetConfirmAction: "Reset Progress",
      cancel: "Cancel",
      lockedSlot: "Not yet visited",
      stampedOn: "Stamped",
      inspectLandmark: "Inspect in 3D",
      winBannerTitle: "Congratulations! You are a Global Explorer!",
      winBannerBody:
        "All 16 world landmarks are stamped in your passport. Download or share your official certificate.",
    },
    certificate: {
      title: "Global Explorer Certificate",
      subtitle: "Awarded for completing the 16 World Landmarks expedition",
      nameLabel: "Name on Certificate",
      namePlaceholder: "Enter your full name...",
      editionLabel: "Paper Edition",
      editionIvory: "Ivory Parchment",
      editionMidnight: "Midnight Passport",
      downloadPng: "Download HD PNG",
      share: "Share",
      close: "Close",
      officialSeal: "OFFICIAL",
      progressSeal: "PROGRESS",
      incompleteNote: (c) => `Live progress preview (${c}/16 stamps). Collect all 16 stamps for the official gold seal.`,
    },
    markers: {
      title: "16 Marker Cards Deck",
      subtitle:
        "Display a card full-screen on your laptop to scan with your phone, or print the deck for tabletop AR.",
      printDeck: "Print All Markers",
      howToTitle: "How to Use WorldTour AR",
      howToSubtitle: "Five quick steps to scan any marker card and stamp all 16 countries.",
      steps: [
        {
          title: "Pick a Marker Card",
          detail: "Open the Marker Deck tab to display a card full-screen on a laptop, or print the deck on paper.",
        },
        {
          title: "Enable AR Camera",
          detail: "Open the AR Camera tab in your phone's browser (no app install needed) and allow camera access.",
        },
        {
          title: "Scan the Marker",
          detail: "Hold your phone steady over the card until the 3D architectural miniature rises above it.",
        },
        {
          title: "Explore Info & Facts",
          detail: "Tap Info & Facts to read the monument's history, scale, and hidden engineering trivia.",
        },
        {
          title: "Collect 16 Stamps",
          detail: "Pass the Trivia Challenge to slam each country stamp into your Virtual Passport!",
        },
      ],
      teamTitle: "Development Team",
      teamSubtitle:
        "Originally created for Extended Reality Design, Informatics Engineering at Ma Chung University — re-engineered as WebAR v2.",
      supervisorLabel: "Team Supervisor",
      openFullscreen: "Enlarge to Scan",
      closeFullscreen: "Close",
      scanPrompt: "Point your phone's AR Camera tab at this card",
      inspectIn3D: "Open in 3D",
    },
    audio: {
      mute: "Mute audio",
      unmute: "Unmute audio",
    },
  },
};
