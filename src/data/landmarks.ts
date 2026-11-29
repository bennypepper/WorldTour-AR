import type { Landmark } from "@/types/worldtour";

export const TEAM_MEMBERS = [
  {
    name: "Benedict Michael Pepper",
    initials: "BP",
    role: {
      id: "Project Manager & Lead",
      en: "Project Manager & Lead",
    },
    linkedin: "https://www.linkedin.com/in/benedictpepper/",
  },
  {
    name: "Alfond Manuel Joseph",
    initials: "AJ",
    role: {
      id: "Lead Developer",
      en: "Lead Developer",
    },
    linkedin: "https://www.linkedin.com/in/alfond-manuel-joseph/",
  },
  {
    name: "Alexandra Jennifer Matahurila",
    initials: "AM",
    role: {
      id: "UI/UX Designer",
      en: "UI/UX Designer",
    },
    linkedin: "https://www.linkedin.com/in/alexandra-jennifer-matahurila-23a402330",
  },
  {
    name: "Elizabeth Anndini Shayna Putri",
    initials: "EP",
    role: {
      id: "Concept & Asset Designer",
      en: "Concept & Asset Designer",
    },
    linkedin: "https://www.linkedin.com/in/elizabeth-anndini-shayna-putri-4a2184343/",
  },
] as const;

export const TEAM_SUPERVISOR = {
  name: "Paulus Lucky Tirma Irawan, S.Kom., MT.",
  initials: "PL",
  role: {
    id: "Dosen Extended Reality Design",
    en: "Lecturer in Extended Reality Design",
  },
  linkedin: "https://www.linkedin.com/in/lockeyirawan/",
} as const;

/**
 * 16 Landmarks strictly ordered to match marker cards 01.jpg .. 16.jpg
 * and MindAR targetIndex 0 .. 15.
 */
export const LANDMARKS: Landmark[] = [
  {
    number: 1,
    targetIndex: 0,
    slug: "burj-khalifa",
    name: { id: "Burj Khalifa", en: "Burj Khalifa" },
    nativeName: "برج خليفة",
    country: { id: "Uni Emirat Arab", en: "United Arab Emirates" },
    countryCode: "ARE",
    city: { id: "Dubai", en: "Dubai" },
    continent: "asia",
    yearBuilt: { id: "2010 M", en: "2010 CE" },
    heightOrScale: { id: "828 meter · 163 lantai", en: "828 meters · 163 floors" },
    coordinates: "25.1972° N, 55.2744° E",
    accentColor: "#15297B",
    stampInkColor: "#15297B",
    stampShape: "octagon",
    stampTagline: "DXB SKYLINE",
    defaultTheta: 0.52,
    markerImage: "/markers/01.jpg",
    description: {
      id: "Burj Khalifa adalah struktur buatan manusia tertinggi di dunia, dengan ketinggian mencapai 828 meter. Gedung ini memiliki 163 lantai dan lift tercepat di dunia.",
      en: "Burj Khalifa is the tallest human-made structure on Earth, rising 828 meters above Dubai with 163 floors and some of the fastest elevators ever engineered.",
    },
    funFact: {
      id: "Gedung ini sangat tinggi sehingga kamu bisa melihat matahari terbenam dua kali dalam sehari: satu dari bawah, satu lagi dari puncak!",
      en: "The tower is so tall that you can watch the sunset twice in one evening: first from the ground, then again from the top observation deck!",
    },
    hotspots: [
      {
        id: "spire",
        position: [0, 4.32, 0],
        title: { id: "Puncak Spire 200m", en: "200m Telescopic Spire" },
        detail: {
          id: "Puncak bajanya berdiri lebih dari 200 meter dan memancarkan lampu suar yang terlihat hingga 95 km.",
          en: "The steel spire rises over 200 meters and carries a beacon visible from up to 95 km away.",
        },
      },
      {
        id: "setbacks",
        position: [0.22, 2.15, 0.22],
        title: { id: "Pola Spiral 27 Tingkat", en: "27 Spiral Setbacks" },
        detail: {
          id: "Bentuk denah huruf Y dengan undakan spiral memecah pusaran angin gurun agar gedung tetap stabil.",
          en: "Its Y-shaped footprint and spiraling setbacks confuse desert wind vortices to reduce sway.",
        },
      },
      {
        id: "plaza",
        position: [0.58, 0.18, 0.48],
        title: { id: "Inspirasi Bunga Hymenocallis", en: "Hymenocallis Flower Plan" },
        detail: {
          id: "Tiga sayap dasar gedung terinspirasi dari kelopak bunga lili gurun Hymenocallis.",
          en: "The three-lobed base was inspired by the desert spider lily (Hymenocallis).",
        },
      },
    ],
    trivia: [
      {
        id: "bk-1",
        question: {
          id: "Di kota mana Burj Khalifa berada?",
          en: "In which city is the Burj Khalifa located?",
        },
        options: [
          { id: "Abu Dhabi", en: "Abu Dhabi" },
          { id: "Riyadh", en: "Riyadh" },
          { id: "Dubai", en: "Dubai" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Burj Khalifa berdiri di pusat kota Dubai, Uni Emirat Arab.",
          en: "Burj Khalifa stands in Downtown Dubai, United Arab Emirates.",
        },
      },
      {
        id: "bk-2",
        question: {
          id: "Berapa tinggi total Burj Khalifa hingga ujung puncak spire-nya?",
          en: "What is the total architectural height of Burj Khalifa?",
        },
        options: [
          { id: "828 meter", en: "828 meters" },
          { id: "508 meter", en: "508 meters" },
          { id: "632 meter", en: "632 meters" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Burj Khalifa menjulang 828 meter (2.717 kaki) dengan 163 lantai yang dapat dihuni.",
          en: "Burj Khalifa reaches 828 meters (2,717 feet) across 163 habitable floors.",
        },
      },
      {
        id: "bk-3",
        question: {
          id: "Mengapa denah Burj Khalifa dirancang berbentuk huruf Y bertingkat spiral?",
          en: "Why was Burj Khalifa designed with a Y-shaped spiraling setback geometry?",
        },
        options: [
          { id: "Untuk menampung landasan helikopter", en: "To fit multiple helipads" },
          { id: "Untuk memecah gaya pusaran angin kencang", en: "To disrupt high-altitude wind vortices" },
          { id: "Untuk menyimpan tangki air hujan", en: "To store rainwater reservoirs" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Undakan spiral memecah aliran angin sehingga mengurangi goyangan struktural di ketinggian ekstrem.",
          en: "The spiraling setbacks break up wind eddies, dramatically cutting structural sway.",
        },
      },
    ],
  },
  {
    number: 2,
    targetIndex: 1,
    slug: "big-ben",
    name: { id: "Big Ben", en: "Big Ben" },
    nativeName: "Elizabeth Tower",
    country: { id: "Inggris", en: "United Kingdom" },
    countryCode: "GBR",
    city: { id: "London", en: "London" },
    continent: "europe",
    yearBuilt: { id: "1844–1859 M", en: "1844–1859 CE" },
    heightOrScale: { id: "96 meter · Lonceng 13,7 ton", en: "96 meters · 13.7-ton bell" },
    coordinates: "51.5007° N, 0.1246° W",
    accentColor: "#1E3F8A",
    stampInkColor: "#1E3F8A",
    stampShape: "rectangle",
    stampTagline: "WESTMINSTER",
    defaultTheta: 0.32,
    markerImage: "/markers/02.jpg",
    description: {
      id: "Big Ben adalah nama populer untuk lonceng besar di dalam Elizabeth Tower. Suara dentang 'bong' Big Ben telah menjadi salah satu suara paling ikonik di dunia.",
      en: "Big Ben is the famous nickname for the Great Bell inside London's Elizabeth Tower at the Palace of Westminster, whose chimes are heard around the world.",
    },
    funFact: {
      id: "Big Ben sempat berhenti berdering selama 4 tahun (2017–2021) karena renovasi besar-besaran pada menaranya.",
      en: "Big Ben fell silent for four years (2017–2021) during the most extensive conservation project in the tower's history.",
    },
    hotspots: [
      {
        id: "clock",
        position: [0, 1.7, 0.22],
        title: { id: "Empat Wajah Jam 7m", en: "Four 7m Clock Dials" },
        detail: {
          id: "Setiap dial terbuat dari 312 keping kaca opal dengan jarum menit sepanjang 4,2 meter.",
          en: "Each dial contains 312 pieces of opal glass with copper minute hands 4.2 meters long.",
        },
      },
      {
        id: "belfry",
        position: [0, 2.22, 0.14],
        title: { id: "Ruang Lonceng Agung", en: "The Great Bell Belfry" },
        detail: {
          id: "Lonceng Big Ben seberat 13,7 ton berdentang di nada E natural setiap pergantian jam.",
          en: "The 13.7-ton Great Bell strikes the note E natural on every hour.",
        },
      },
      {
        id: "spire-lantern",
        position: [0, 2.55, -0.06],
        title: { id: "Lentera Ayrton", en: "Ayrton Light Lantern" },
        detail: {
          id: "Lampu di puncak menara menyala ketika salah satu majelis Parlemen Inggris sedang bersidang malam hari.",
          en: "The lantern above the belfry glows whenever either House of Parliament sits after dark.",
        },
      },
    ],
    trivia: [
      {
        id: "bb-1",
        question: {
          id: "Apa yang sebenarnya dimaksud dengan nama 'Big Ben'?",
          en: "What does the name 'Big Ben' technically refer to?",
        },
        options: [
          { id: "Nama menara jam secara keseluruhan", en: "The entire clock tower" },
          { id: "Nama lonceng besar di dalam menara", en: "The Great Bell inside the tower" },
          { id: "Nama jam dindingnya", en: "The clock dial mechanism" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Menaranya bernama resmi Elizabeth Tower, sedangkan Big Ben adalah nama lonceng utamanya.",
          en: "The tower is officially Elizabeth Tower; Big Ben is the Great Bell hanging inside.",
        },
      },
      {
        id: "bb-2",
        question: {
          id: "Sejak tahun 2012, apa nama resmi menara tempat Big Ben berada?",
          en: "What has been the official name of the tower since 2012?",
        },
        options: [
          { id: "Victoria Tower", en: "Victoria Tower" },
          { id: "Elizabeth Tower", en: "Elizabeth Tower" },
          { id: "Thames Tower", en: "Thames Tower" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Menara ini diganti namanya menjadi Elizabeth Tower untuk merayakan Diamond Jubilee Ratu Elizabeth II.",
          en: "It was renamed Elizabeth Tower in 2012 to mark Queen Elizabeth II's Diamond Jubilee.",
        },
      },
      {
        id: "bb-3",
        question: {
          id: "Bagaimana penjaga jam menyesuaikan ketepatan waktu pendulum Big Ben?",
          en: "How do clockmakers fine-tune the timing of Big Ben's pendulum?",
        },
        options: [
          { id: "Menaruh atau mengangkat koin penny lama di atas pendulum", en: "Adding or removing old penny coins on the pendulum" },
          { id: "Mengganti baterai setiap minggu", en: "Replacing its battery weekly" },
          { id: "Memutar jarum dengan motor listrik", en: "Driving the hands with an electric servo" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Satu koin penny pra-desimal mengubah laju jam sekitar dua per lima detik dalam 24 jam.",
          en: "A single pre-decimal penny alters the clock's speed by about two-fifths of a second per day.",
        },
      },
    ],
  },
  {
    number: 3,
    targetIndex: 2,
    slug: "eiffel-tower",
    name: { id: "Menara Eiffel", en: "Eiffel Tower" },
    nativeName: "Tour Eiffel",
    country: { id: "Prancis", en: "France" },
    countryCode: "FRA",
    city: { id: "Paris", en: "Paris" },
    continent: "europe",
    yearBuilt: { id: "1887–1889 M", en: "1887–1889 CE" },
    heightOrScale: { id: "330 meter · 18.038 batang besi", en: "330 meters · 18,038 iron parts" },
    coordinates: "48.8584° N, 2.2945° E",
    accentColor: "#B83B22",
    stampInkColor: "#C84B31",
    stampShape: "circle",
    stampTagline: "PARIS FRANCE",
    defaultTheta: 0.48,
    markerImage: "/markers/03.jpg",
    description: {
      id: "Menara Eiffel dibangun sebagai gerbang masuk Pameran Dunia 1889. Dirancang oleh insinyur Gustave Eiffel, menara besi setinggi 330 meter ini menjadi salah satu ikon paling terkenal di dunia.",
      en: "Built as the grand entrance arch to the 1889 World's Fair by engineer Gustave Eiffel, this 330-meter wrought-iron lattice tower is Paris's defining silhouette.",
    },
    funFact: {
      id: "Menara Eiffel 'tumbuh' hingga 15 cm lebih tinggi di musim panas karena pemuaian besi akibat panas.",
      en: "The Eiffel Tower grows up to 15 cm taller in summer due to thermal expansion of its puddle iron.",
    },
    hotspots: [
      {
        id: "arch",
        position: [0, 0.42, 0.48],
        title: { id: "Pelengkung Dasar Dekoratif", en: "Decorative Base Arches" },
        detail: {
          id: "Empat kaki menara membentuk lengkungan raksasa yang menopang bobot 7.300 ton besi tempa.",
          en: "Four curved legs transfer 7,300 tons of wrought iron into deep hydraulic foundations.",
        },
      },
      {
        id: "deck2",
        position: [0.22, 1.18, 0.22],
        title: { id: "Dek Observasi Kedua", en: "Second Observation Deck" },
        detail: {
          id: "Berada di ketinggian 115 meter dengan panorama 360 derajat Sungai Seine dan Louvre.",
          en: "Sitting 115 meters up, offering panoramic views over the Seine and central Paris.",
        },
      },
      {
        id: "beacon",
        position: [0, 2.74, 0],
        title: { id: "Antena & Kilau Malam", en: "Broadcast Spire & Sparkle" },
        detail: {
          id: "20.000 lampu kilau menyala setiap awal jam di malam hari, dan antenanya menyelamatkan menara dari pembongkaran.",
          en: "20,000 sparkling lights shimmer hourly at night; radio experiments saved it from demolition in 1909.",
        },
      },
    ],
    trivia: [
      {
        id: "et-1",
        question: {
          id: "Untuk acara apakah Menara Eiffel dibangun pertama kali?",
          en: "For which event was the Eiffel Tower originally built?",
        },
        options: [
          { id: "Perayaan Kemerdekaan Prancis", en: "French Independence Celebration" },
          { id: "Pameran Dunia 1889", en: "The 1889 World's Fair" },
          { id: "Olimpiade Paris 1900", en: "The 1900 Paris Olympics" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Menara ini menjadi pintu gerbang utama Exposition Universelle (Pameran Dunia) 1889 di Paris.",
          en: "It served as the entrance arch for the 1889 Exposition Universelle (World's Fair).",
        },
      },
      {
        id: "et-2",
        question: {
          id: "Mengapa Menara Eiffel bisa lebih tinggi hingga 15 cm saat musim panas?",
          en: "Why does the Eiffel Tower grow up to 15 cm taller during summer?",
        },
        options: [
          { id: "Antenanya dipanjangkan secara mekanis", en: "Its antenna is mechanically extended" },
          { id: "Pemuaian termal pada struktur besinya", en: "Thermal expansion of its wrought iron" },
          { id: "Tekanan angin mengangkat puncak menara", en: "Wind pressure lifts the upper deck" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Besi tempa memuai ketika dipanaskan matahari musim panas sehingga tinggi menara bertambah hingga 15 cm.",
          en: "Sun-warmed wrought iron expands thermally, making the tower up to 15 cm taller.",
        },
      },
      {
        id: "et-3",
        question: {
          id: "Apa yang menyelamatkan Menara Eiffel agar tidak dibongkar setelah izin 20 tahunnya habis?",
          en: "What saved the Eiffel Tower from being dismantled after its 20-year permit expired?",
        },
        options: [
          { id: "Fungsinya sebagai menara transmisi radio", en: "Its value as a radio transmission antenna" },
          { id: "Dijadikan mercusuar kapal Sungai Seine", en: "Its role as a Seine River lighthouse" },
          { id: "Menjadi menara air utama kota Paris", en: "Its use as Paris's main water tower" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Gustave Eiffel memasang antena telegraf nirkabel di puncaknya sehingga militer Prancis mempertahankannya.",
          en: "Gustave Eiffel installed wireless telegraphy equipment at the summit, proving its strategic value.",
        },
      },
    ],
  },
  {
    number: 4,
    targetIndex: 3,
    slug: "christ-the-redeemer",
    name: { id: "Christ the Redeemer", en: "Christ the Redeemer" },
    nativeName: "Cristo Redentor",
    country: { id: "Brasil", en: "Brazil" },
    countryCode: "BRA",
    city: { id: "Rio de Janeiro", en: "Rio de Janeiro" },
    continent: "americas",
    yearBuilt: { id: "1922–1931 M", en: "1922–1931 CE" },
    heightOrScale: { id: "30 meter · Bentang lengan 28 m", en: "30 meters · 28m arm span" },
    coordinates: "22.9519° S, 43.2105° W",
    accentColor: "#496627",
    stampInkColor: "#4E6E2E",
    stampShape: "oval",
    stampTagline: "CORCOVADO",
    defaultTheta: 0.18,
    markerImage: "/markers/04.jpg",
    description: {
      id: "Patung Yesus Kristus raksasa yang berdiri setinggi 30 meter di puncak Gunung Corcovado ini membentangkan tangannya seakan memeluk seluruh kota Rio de Janeiro.",
      en: "Towering 30 meters atop Mount Corcovado in Art Deco style, this soapstone-clad statue spreads its 28-meter arms across Rio de Janeiro.",
    },
    funFact: {
      id: "Karena letaknya di dataran tinggi, patung ini tersambar petir rata-rata 3–6 kali setiap tahunnya!",
      en: "Perched 710 meters above sea level, the statue is struck by lightning an average of 3 to 6 times every year!",
    },
    hotspots: [
      {
        id: "arms",
        position: [0.52, 1.62, 0.05],
        title: { id: "Bentang Lengan 28 Meter", en: "28-Meter Arm Span" },
        detail: {
          id: "Penangkal petir tersembunyi dipasang di sepanjang kepala dan lengan untuk melindungi struktur beton.",
          en: "Lightning rods run along the head and outstretched arms to channel frequent storms.",
        },
      },
      {
        id: "soapstone",
        position: [0, 1.24, 0.18],
        title: { id: "6 Juta Ubin Batu Sabun", en: "6 Million Soapstone Tiles" },
        detail: {
          id: "Lapisan luar terbuat dari jutaan potongan segitiga steatit (soapstone) yang tahan erosi dan hujan.",
          en: "Clad in millions of triangular soapstone tiles chosen for weather resistance and soft sheen.",
        },
      },
      {
        id: "corcovado",
        position: [-0.42, 0.42, 0.38],
        title: { id: "Puncak Gunung Corcovado", en: "Mount Corcovado Peak" },
        detail: {
          id: "Berdiri 710 meter di atas permukaan laut di dalam Taman Nasional Tijuca.",
          en: "Rises 710 meters above sea level inside Tijuca National Park.",
        },
      },
    ],
    trivia: [
      {
        id: "cr-1",
        question: {
          id: "Di negara manakah patung Christ the Redeemer berada?",
          en: "In which country is the Christ the Redeemer statue located?",
        },
        options: [
          { id: "Argentina", en: "Argentina" },
          { id: "Brasil", en: "Brazil" },
          { id: "Kolombia", en: "Colombia" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Christ the Redeemer berdiri di puncak Gunung Corcovado, Rio de Janeiro, Brasil.",
          en: "Christ the Redeemer overlooks Rio de Janeiro, Brazil.",
        },
      },
      {
        id: "cr-2",
        question: {
          id: "Material apa yang melapisi bagian luar patung Christ the Redeemer?",
          en: "What material forms the outer mosaic skin of Christ the Redeemer?",
        },
        options: [
          { id: "Batu sabun (soapstone / steatit)", en: "Soapstone (steatite) tiles" },
          { id: "Lembaran tembaga murni", en: "Pure hammered copper sheets" },
          { id: "Marmer merah muda Italia", en: "Pink Italian marble" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Sekitar 6 juta ubin kecil batu sabun melapisi struktur beton bertulangnya.",
          en: "Roughly 6 million tiny soapstone tiles clad its reinforced concrete core.",
        },
      },
      {
        id: "cr-3",
        question: {
          id: "Apa nama gunung tempat patung Christ the Redeemer berdiri?",
          en: "On which mountain peak does Christ the Redeemer stand?",
        },
        options: [
          { id: "Gunung Sugarloaf", en: "Sugarloaf Mountain" },
          { id: "Gunung Corcovado", en: "Mount Corcovado" },
          { id: "Gunung Aconcagua", en: "Mount Aconcagua" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Patung ini berdiri di puncak Gunung Corcovado setinggi 710 meter.",
          en: "The monument stands at the 710-meter summit of Mount Corcovado.",
        },
      },
    ],
  },
  {
    number: 5,
    targetIndex: 4,
    slug: "chichen-itza",
    name: { id: "Chichen Itza", en: "Chichen Itza" },
    nativeName: "El Castillo · Kukulcán",
    country: { id: "Meksiko", en: "Mexico" },
    countryCode: "MEX",
    city: { id: "Semenanjung Yucatan", en: "Yucatán Peninsula" },
    continent: "americas",
    yearBuilt: { id: "~Abad ke-6 hingga 12 M", en: "~6th–12th Century CE" },
    heightOrScale: { id: "30 meter · 365 anak tangga", en: "30 meters · 365 steps" },
    coordinates: "20.6843° N, 88.5678° W",
    accentColor: "#532356",
    stampInkColor: "#5E2363",
    stampShape: "diamond",
    stampTagline: "MAYA TEMPLE",
    defaultTheta: 0.42,
    markerImage: "/markers/05.jpg",
    description: {
      id: "Chichen Itza adalah salah satu kota kuno terbesar yang dibangun oleh peradaban Maya. Pusatnya adalah piramida berundak bernama El Castillo (Kuil Kukulcan).",
      en: "Chichen Itza was a major city of the Maya civilization, crowned by El Castillo (Temple of Kukulcán), a precision-aligned stepped limestone pyramid.",
    },
    funFact: {
      id: "Pada titik balik matahari musim semi dan gugur, bayangan piramida membentuk ilusi seperti ular besar merayap turun!",
      en: "During the spring and autumn equinoxes, sunlight casts a triangular shadow that looks like a feathered serpent slithering down the staircase!",
    },
    hotspots: [
      {
        id: "temple-top",
        position: [0, 0.76, 0],
        title: { id: "Kuil Puncak Kukulcán", en: "Kukulcán Summit Temple" },
        detail: {
          id: "Ruang suci di puncak melengkapi 364 anak tangga dari empat sisi menjadi tepat 365 hari kalender matahari.",
          en: "The summit platform adds the 365th step to the 91 steps on each of the four sides.",
        },
      },
      {
        id: "stairs",
        position: [0, 0.52, 0.54],
        title: { id: "Tangga Ular Ekuinoks", en: "Equinox Serpent Stairway" },
        detail: {
          id: "Tepuk tangan di depan tangga utara menghasilkan gema yang menyerupai kicauan burung quetzal!",
          en: "Clapping at the base of the north staircase creates an acoustic chirp resembling the sacred quetzal bird.",
        },
      },
      {
        id: "terraces",
        position: [0.58, 0.44, 0.42],
        title: { id: "9 Teras Berundak", en: "9 Stepped Terraces" },
        detail: {
          id: "Sembilan tingkatan yang terbelah tangga menjadi 18 segmen melambangkan 18 bulan kalender Haab Maya.",
          en: "Nine terraces split by stairs into 18 sections represent the 18 months of the Maya solar year.",
        },
      },
    ],
    trivia: [
      {
        id: "ci-1",
        question: {
          id: "Peradaban apakah yang membangun Chichen Itza?",
          en: "Which ancient civilization built Chichen Itza?",
        },
        options: [
          { id: "Aztec", en: "Aztec" },
          { id: "Inca", en: "Inca" },
          { id: "Maya", en: "Maya" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Chichen Itza adalah pusat politik, astronomi, dan religi utama peradaban Maya di Yucatán.",
          en: "Chichen Itza was a premier political and astronomical center of the Maya civilization.",
        },
      },
      {
        id: "ci-2",
        question: {
          id: "Berapa jumlah total anak tangga El Castillo (termasuk platform puncaknya)?",
          en: "How many total steps does El Castillo have, including the top platform?",
        },
        options: [
          { id: "365 anak tangga", en: "365 steps" },
          { id: "180 anak tangga", en: "180 steps" },
          { id: "500 anak tangga", en: "500 steps" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Empat sisi masing-masing memiliki 91 anak tangga (364) plus 1 platform puncak = 365 hari dalam setahun.",
          en: "Four staircases of 91 steps (364) plus the summit platform equal 365 days of the solar year.",
        },
      },
      {
        id: "ci-3",
        question: {
          id: "Fenomena visual apa yang muncul di tangga El Castillo saat ekuinoks?",
          en: "What optical illusion appears along El Castillo's staircase during the equinoxes?",
        },
        options: [
          { id: "Pelangi melingkari puncak kuil", en: "A circular rainbow around the summit" },
          { id: "Bayangan berbentuk ular merayap turun", en: "A shadow resembling a descending serpent" },
          { id: "Bayangan piramida menghilang sepenuhnya", en: "The pyramid's shadow disappears completely" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Tujuh segitiga cahaya menyambung ke patung kepala ular Kukulcán di dasar tangga.",
          en: "Seven triangles of light connect with the carved serpent heads at the base of the balustrade.",
        },
      },
    ],
  },
  {
    number: 6,
    targetIndex: 5,
    slug: "mount-fuji",
    name: { id: "Gunung Fuji", en: "Mount Fuji" },
    nativeName: "富士山 · Fujisan",
    country: { id: "Jepang", en: "Japan" },
    countryCode: "JPN",
    city: { id: "Pulau Honshu", en: "Honshu Island" },
    continent: "asia",
    yearBuilt: { id: "Bentukan Alami", en: "Natural Stratovolcano" },
    heightOrScale: { id: "3.776 meter · Kawah 500 m", en: "3,776 meters · 500m crater" },
    coordinates: "35.3606° N, 138.7274° E",
    accentColor: "#5E4794",
    stampInkColor: "#6B4FA1",
    stampShape: "circle",
    stampTagline: "FUJISAN JPN",
    defaultTheta: 0.22,
    markerImage: "/markers/06.jpg",
    description: {
      id: "Gunung tertinggi di Jepang (3.776 m) ini adalah ikon budaya yang sakral. Bentuk kerucutnya yang sangat simetris sering menjadi objek seni dan fotografi.",
      en: "Japan's highest peak at 3,776 meters, Mount Fuji is a sacred symmetrical stratovolcano celebrated in ukiyo-e woodblock prints and poetry for centuries.",
    },
    funFact: {
      id: "Gunung Fuji adalah gunung berapi aktif (stratovolcano), meskipun letusan terakhirnya terjadi pada tahun 1707.",
      en: "Mount Fuji is classified as an active stratovolcano, even though its last recorded eruption occurred in 1707.",
    },
    hotspots: [
      {
        id: "snowcap",
        position: [0, 1.22, -0.2],
        title: { id: "Kawah & Salju Abadi Musim Dingin", en: "Summit Crater & Snow Cap" },
        detail: {
          id: "Puncak Kengamine menjulang 3.776 meter dan tertutup salju selama sekitar 5 bulan setiap tahun.",
          en: "The summit caldera reaches 3,776 meters and wears a bright snow cap for roughly five months a year.",
        },
      },
      {
        id: "torii",
        position: [0, 0.28, 0.9],
        title: { id: "Gerbang Torii Suci", en: "Sacred Torii Gate" },
        detail: {
          id: "Gerbang merah vermilion menandai batas memasuki kawasan suci Fujisan dalam tradisi Shinto.",
          en: "Vermilion torii gates mark the threshold into Fuji's sacred Shinto trails.",
        },
      },
      {
        id: "sakura",
        position: [-0.64, 0.22, 0.64],
        title: { id: "Musim Sakura & Lima Danau", en: "Sakura & Fuji Five Lakes" },
        detail: {
          id: "Lima danau vulkanik di kaki gunung memantulkan bayangan terbalik Fuji yang disebut Sakasa-Fuji.",
          en: "Five volcanic lakes at the northern base reflect the famous inverted 'Sakasa-Fuji' mirror image.",
        },
      },
    ],
    trivia: [
      {
        id: "mf-1",
        question: {
          id: "Gunung Fuji terletak di negara mana?",
          en: "In which country is Mount Fuji located?",
        },
        options: [
          { id: "Tiongkok", en: "China" },
          { id: "Korea Selatan", en: "South Korea" },
          { id: "Jepang", en: "Japan" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Gunung Fuji menjulang di Pulau Honshu, sekitar 100 km barat daya Tokyo, Jepang.",
          en: "Mount Fuji rises on Honshu Island, about 100 km southwest of Tokyo, Japan.",
        },
      },
      {
        id: "mf-2",
        question: {
          id: "Kapan letusan terakhir Gunung Fuji tercatat dalam sejarah?",
          en: "When was Mount Fuji's most recent recorded eruption?",
        },
        options: [
          { id: "Tahun 1707", en: "1707" },
          { id: "Tahun 1945", en: "1945" },
          { id: "Tahun 1200 SM", en: "1200 BCE" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Letusan Hōei pada Desember 1707 menaburkan abu vulkanik hingga ke kota Edo (Tokyo).",
          en: "The Hōei eruption in December 1707 blanketed Edo (modern Tokyo) in volcanic ash.",
        },
      },
      {
        id: "mf-3",
        question: {
          id: "Termasuk jenis gunung apakah Gunung Fuji secara geologis?",
          en: "What geological type of volcano is Mount Fuji?",
        },
        options: [
          { id: "Gunung berapi perisai (shield volcano)", en: "Shield volcano" },
          { id: "Stratovolcano (kerucut berlapis aktif)", en: "Active stratovolcano" },
          { id: "Gunung lipatan non-vulkanik", en: "Non-volcanic fold mountain" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Fuji adalah stratovolcano aktif yang terbentuk dari tumpukan lapisan lava dan abu vulkanik.",
          en: "Fuji is an active stratovolcano built from alternating layers of hardened lava and ash.",
        },
      },
    ],
  },
  {
    number: 7,
    targetIndex: 6,
    slug: "great-pyramid",
    name: { id: "Piramida Agung Giza", en: "Great Pyramid of Giza" },
    nativeName: "أهرامات الجيزة",
    country: { id: "Mesir", en: "Egypt" },
    countryCode: "EGY",
    city: { id: "Giza", en: "Giza" },
    continent: "africa",
    yearBuilt: { id: "~2560 SM", en: "~2560 BCE" },
    heightOrScale: { id: "138,5 meter · 2,3 juta balok batu", en: "138.5 meters · 2.3M stone blocks" },
    coordinates: "29.9792° N, 31.1342° E",
    accentColor: "#B53B0C",
    stampInkColor: "#C84B14",
    stampShape: "diamond",
    stampTagline: "GIZA EGYPT",
    defaultTheta: 0.52,
    markerImage: "/markers/07.jpg",
    description: {
      id: "Satu-satunya dari Tujuh Keajaiban Dunia Kuno yang masih berdiri. Terdiri dari lebih dari 2 juta balok batu raksasa dan dibangun sebagai makam Firaun Khufu.",
      en: "The oldest and only surviving Wonder of the Ancient World, constructed from 2.3 million limestone blocks as the monumental tomb of Pharaoh Khufu.",
    },
    funFact: {
      id: "Para ilmuwan dan arkeolog masih meneliti teknik presisi bagaimana balok batu seberat puluhan ton itu diangkat hingga puncak ribuan tahun lalu!",
      en: "For over 3,800 years, the Great Pyramid held the record as the tallest human-made structure on Earth—aligned to true north within 0.05 degrees!",
    },
    hotspots: [
      {
        id: "pyramidion",
        position: [0.08, 1.26, 0.04],
        title: { id: "Puncak Pyramidion", en: "Gilded Capstone (Pyramidion)" },
        detail: {
          id: "Dahulu seluruh sisi piramida dilapisi batu kapur putih halus yang berkilau memantulkan sinar matahari gurun.",
          en: "Originally cased in polished white Tura limestone topped by a gleaming capstone.",
        },
      },
      {
        id: "chambers",
        position: [0.08, 0.68, 0.34],
        title: { id: "Ruang Raja & Galeri Agung", en: "King's Chamber & Grand Gallery" },
        detail: {
          id: "Di jantung piramida terdapat sarkofagus granit merah Firaun Khufu yang dilindungi ruang pelepas beban.",
          en: "Deep inside sits Khufu's red granite sarcophagus beneath five weight-relieving granite chambers.",
        },
      },
      {
        id: "companion",
        position: [-0.68, 0.38, -0.42],
        title: { id: "Piramida Pendamping", en: "Queen's Satellite Pyramids" },
        detail: {
          id: "Tiga piramida kecil di sisi kompleks dibangun untuk para permaisuri dan keluarga kerajaan.",
          en: "Smaller companion pyramids stand beside Khufu's monument for royal queens.",
        },
      },
    ],
    trivia: [
      {
        id: "gp-1",
        question: {
          id: "Piramida Giza dibangun sebagai makam untuk raja/Firaun siapa?",
          en: "For which Pharaoh was the Great Pyramid of Giza built?",
        },
        options: [
          { id: "Ramesses II", en: "Ramesses II" },
          { id: "Tutankhamun", en: "Tutankhamun" },
          { id: "Khufu", en: "Khufu" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Piramida terbesar di dataran Giza dibangun untuk Firaun Khufu (Cheops) pada Dinasti ke-4.",
          en: "The largest Giza pyramid was built for Pharaoh Khufu (Cheops) of the Fourth Dynasty.",
        },
      },
      {
        id: "gp-2",
        question: {
          id: "Sekitar berapa banyak balok batu yang menyusun Piramida Agung Giza?",
          en: "Approximately how many stone blocks form the Great Pyramid of Giza?",
        },
        options: [
          { id: "250 ribu balok", en: "250 thousand blocks" },
          { id: "Lebih dari 2 juta balok", en: "Over 2 million blocks" },
          { id: "100 ribu balok", en: "100 thousand blocks" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Sekitar 2,3 juta balok batu kapur dan granit dengan berat rata-rata 2,5 ton per balok digunakan.",
          en: "Roughly 2.3 million limestone and granite blocks averaging 2.5 tons each were stacked.",
        },
      },
      {
        id: "gp-3",
        question: {
          id: "Apa keistimewaan Piramida Agung Giza di antara Tujuh Keajaiban Dunia Kuno?",
          en: "What makes the Great Pyramid unique among the Seven Wonders of the Ancient World?",
        },
        options: [
          { id: "Satu-satunya yang masih berdiri hingga hari ini", en: "It is the only one still standing today" },
          { id: "Yang paling muda usianya", en: "It was the youngest wonder built" },
          { id: "Dibangun dari kayu cedar Lebanon", en: "It was built from Lebanese cedar wood" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Meski paling tua (~2560 SM), Piramida Agung Giza adalah satu-satunya keajaiban kuno yang masih bertahan.",
          en: "Despite being the oldest (~2560 BCE), it is the sole surviving Ancient Wonder.",
        },
      },
    ],
  },
  {
    number: 8,
    targetIndex: 7,
    slug: "statue-of-liberty",
    name: { id: "Patung Liberty", en: "Statue of Liberty" },
    nativeName: "Liberty Enlightening the World",
    country: { id: "Amerika Serikat", en: "United States" },
    countryCode: "USA",
    city: { id: "New York", en: "New York" },
    continent: "americas",
    yearBuilt: { id: "1886 M", en: "1886 CE" },
    heightOrScale: { id: "93 meter (dengan alas)", en: "93 meters (with pedestal)" },
    coordinates: "40.6892° N, 74.0445° W",
    accentColor: "#196356",
    stampInkColor: "#196356",
    stampShape: "postage",
    stampTagline: "NEW YORK USA",
    defaultTheta: 0.24,
    markerImage: "/markers/08.jpg",
    description: {
      id: "Monumen raksasa wanita membawa obor ini adalah hadiah persahabatan dari Prancis kepada Amerika Serikat, dan menjadi simbol kebebasan bagi para imigran.",
      en: "A colossal copper gift from France to the United States in New York Harbor, welcoming generations as a global symbol of freedom and democracy.",
    },
    funFact: {
      id: "Kerangka besi di dalam Patung Liberty dirancang oleh Gustave Eiffel, arsitek yang sama yang membuat Menara Eiffel!",
      en: "Its internal iron armature was engineered by Gustave Eiffel—and its iconic green color came from decades of natural copper oxidation!",
    },
    hotspots: [
      {
        id: "torch",
        position: [0.18, 2.16, 0.06],
        title: { id: "Obor Emas 24 Karat", en: "24-Karat Gold Torch" },
        detail: {
          id: "Nyala obornya dilapisi lembaran emas 24 karat asli yang memantulkan sinar matahari dan lampu sorot malam.",
          en: "The flame is gilded in genuine 24-karat gold leaf, gleaming by day and lit at night.",
        },
      },
      {
        id: "crown",
        position: [0, 1.78, 0.12],
        title: { id: "Mahkota 7 Sinar", en: "Seven-Ray Crown" },
        detail: {
          id: "Tujuh duri mahkota melambangkan tujuh benua dan tujuh samudra di seluruh dunia.",
          en: "The seven spikes symbolize the seven continents and seven seas of the world.",
        },
      },
      {
        id: "pedestal",
        position: [0.42, 0.28, 0.42],
        title: { id: "Benteng Bintang Fort Wood", en: "Star-Shaped Fort Wood Base" },
        detail: {
          id: "Alas granitnya berdiri di atas dinding benteng berbentuk bintang berujung sebelas di Liberty Island.",
          en: "The granite pedestal rests inside the 11-pointed star walls of historic Fort Wood.",
        },
      },
    ],
    trivia: [
      {
        id: "sl-1",
        question: {
          id: "Patung Liberty merupakan hadiah dari negara mana?",
          en: "Which country gifted the Statue of Liberty to the United States?",
        },
        options: [
          { id: "Inggris", en: "United Kingdom" },
          { id: "Prancis", en: "France" },
          { id: "Italia", en: "Italy" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Rakyat Prancis menghadiahkan patung karya Frédéric Auguste Bartholdi ini pada tahun 1886.",
          en: "The people of France gifted Frédéric Auguste Bartholdi's sculpture in 1886.",
        },
      },
      {
        id: "sl-2",
        question: {
          id: "Mengapa Patung Liberty berwarna hijau toska (verdigris)?",
          en: "Why is the Statue of Liberty green?",
        },
        options: [
          { id: "Dicat hijau setiap 5 tahun", en: "It is repainted green every 5 years" },
          { id: "Oksidasi alami pada kulit tembaganya", en: "Natural oxidation patina on its copper skin" },
          { id: "Terbuat dari batu giok hijau", en: "It is carved from green jade" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Saat diresmikan tahun 1886 warnanya cokelat tembaga berkilau, lalu berubah hijau dalam ~20 tahun akibat oksidasi.",
          en: "It was originally shiny reddish-brown copper; atmospheric oxidation formed a protective green patina.",
        },
      },
      {
        id: "sl-3",
        question: {
          id: "Siapakah insinyur yang merancang kerangka besi di dalam Patung Liberty?",
          en: "Which famous engineer designed the internal iron framework of the Statue of Liberty?",
        },
        options: [
          { id: "Gustave Eiffel", en: "Gustave Eiffel" },
          { id: "Jørn Utzon", en: "Jørn Utzon" },
          { id: "Leonardo da Vinci", en: "Leonardo da Vinci" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Gustave Eiffel merancang struktur rangka besi lentur agar kulit tembaga patung tahan angin pelabuhan.",
          en: "Gustave Eiffel designed the flexible pylon skeleton allowing the copper skin to sway in harbor winds.",
        },
      },
    ],
  },
  {
    number: 9,
    targetIndex: 8,
    slug: "great-wall",
    name: { id: "Tembok Besar Tiongkok", en: "Great Wall of China" },
    nativeName: "万里长城 · Wànlǐ Chángchéng",
    country: { id: "Tiongkok", en: "China" },
    countryCode: "CHN",
    city: { id: "Tiongkok Utara", en: "Northern China" },
    continent: "asia",
    yearBuilt: { id: "Abad ke-7 SM – 1644 M", en: "7th Century BCE – 1644 CE" },
    heightOrScale: { id: "21.196 km panjang total", en: "21,196 km total length" },
    coordinates: "40.4319° N, 116.5704° E",
    accentColor: "#B82921",
    stampInkColor: "#BE2B22",
    stampShape: "rectangle",
    stampTagline: "GREAT WALL",
    defaultTheta: 0.34,
    markerImage: "/markers/09.jpg",
    description: {
      id: "Sistem pertahanan militer terpanjang di dunia yang membentang lebih dari 21.000 kilometer. Dibangun lintas dinasti untuk melindungi perbatasan utara Tiongkok.",
      en: "The longest military fortification ever built, winding over 21,000 kilometers across mountain ridges and deserts to guard China's northern frontier.",
    },
    funFact: {
      id: "Mitos bahwa Tembok Besar terlihat dari luar angkasa dengan mata telanjang adalah salah — lebarnya hanya sekitar 4–6 meter!",
      en: "Despite the popular myth, the Great Wall is not visible from space with the naked eye—and sticky rice mortar helped bind its Ming Dynasty bricks!",
    },
    hotspots: [
      {
        id: "watchtower",
        position: [0.06, 0.52, -0.04],
        title: { id: "Menara Pengawas & Sinyal Asap", en: "Beacon Watchtower" },
        detail: {
          id: "Prajurit mengirim peringatan jarak jauh dengan asap di siang hari dan api obor di malam hari.",
          en: "Garrisons relayed warnings across miles using smoke signals by day and fire beacons at night.",
        },
      },
      {
        id: "battlements",
        position: [0.46, 0.38, 0.24],
        title: { id: "Benteng Berundak Dinasti Ming", en: "Ming Crenellated Ramparts" },
        detail: {
          id: "Adukan kapur dicampur bubur beras ketan menciptakan perekat batu bata yang tahan gempa berabad-abad.",
          en: "Sticky rice flour mixed into lime mortar created an exceptionally durable earthquake-resistant bond.",
        },
      },
      {
        id: "ridge",
        position: [-0.48, 0.34, 0.22],
        title: { id: "Jalur Punggung Pegunungan", en: "Mountain Ridge Alignment" },
        detail: {
          id: "Tembok mengikuti kontur terjal pegunungan agar memanfaatkan tebing alami sebagai pertahanan tambahan.",
          en: "Builders followed steep mountain crests so natural cliffs doubled the wall's defensive advantage.",
        },
      },
    ],
    trivia: [
      {
        id: "gw-1",
        question: {
          id: "Apa tujuan utama dibangunnya Tembok Besar Tiongkok?",
          en: "What was the primary purpose of building the Great Wall of China?",
        },
        options: [
          { id: "Sebagai jalur perdagangan Jalur Sutra", en: "As a Silk Road trade highway" },
          { id: "Sebagai sistem pertahanan dari serangan musuh", en: "As a military defense system against invasions" },
          { id: "Sebagai saluran irigasi untuk pertanian", en: "As an agricultural irrigation canal" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Tembok Besar dibangun untuk melindungi perbatasan utara kekaisaran dan mengatur pos penjagaan.",
          en: "It was constructed primarily to defend China's northern borders and regulate frontier crossings.",
        },
      },
      {
        id: "gw-2",
        question: {
          id: "Bahan unik apakah yang dicampurkan ke mortar perekat batu bata pada era Dinasti Ming?",
          en: "What surprising ingredient was mixed into Ming Dynasty Great Wall mortar?",
        },
        options: [
          { id: "Beras ketan", en: "Sticky rice" },
          { id: "Madu hutan", en: "Wild honey" },
          { id: "Minyak zaitun", en: "Olive oil" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Amilopektin dalam beras ketan bereaksi dengan kalsium karbonat menciptakan mortar super kuat.",
          en: "Amylopectin in sticky rice reacted with lime to form a remarkably strong, water-resistant mortar.",
        },
      },
      {
        id: "gw-3",
        question: {
          id: "Benarkah Tembok Besar Tiongkok terlihat dengan mata telanjang dari Bulan?",
          en: "Is the Great Wall of China visible to the naked eye from the Moon?",
        },
        options: [
          { id: "Ya, karena panjangnya lebih dari 21.000 km", en: "Yes, because it is over 21,000 km long" },
          { id: "Tidak, itu hanya mitos karena lebarnya sangat sempit", en: "No, that is a myth because it is far too narrow" },
          { id: "Hanya terlihat saat bulan purnama", en: "Only during a full moon" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Dengan lebar ~5 meter dan warna menyatu dengan batu sekitar, Tembok Besar tak terlihat dari orbit tanpa lensa tele.",
          en: "At ~5 meters wide and matching surrounding rock tones, astronauts confirm it cannot be seen unaided.",
        },
      },
    ],
  },
  {
    number: 10,
    targetIndex: 9,
    slug: "moai",
    name: { id: "Patung Moai", en: "Moai Statues" },
    nativeName: "Rapa Nui · Ahu Tongariki",
    country: { id: "Chile", en: "Chile" },
    countryCode: "CHL",
    city: { id: "Pulau Paskah", en: "Easter Island" },
    continent: "oceania",
    yearBuilt: { id: "1250–1500 M", en: "1250–1500 CE" },
    heightOrScale: { id: "Rata-rata 4 m · Berat ~14 ton", en: "Avg. 4 meters · ~14 tons" },
    coordinates: "27.1258° S, 109.2770° W",
    accentColor: "#0A6B94",
    stampInkColor: "#0C7AA8",
    stampShape: "oval",
    stampTagline: "RAPA NUI",
    defaultTheta: 0.22,
    markerImage: "/markers/10.jpg",
    description: {
      id: "Ratusan patung batu raksasa berbentuk sosok leluhur yang dipahat oleh suku Rapa Nui dari batuan tuff vulkanik. Banyak di antaranya menjulang lebih dari 4 meter.",
      en: "Nearly 1,000 monolithic volcanic tuff figures carved by the Rapa Nui people to honor deified ancestors across Easter Island.",
    },
    funFact: {
      id: "Meskipun dikenal sebagai 'kepala' batu, para arkeolog menemukan bahwa patung Moai sebenarnya memiliki badan utuh berukir yang terkubur di bawah tanah!",
      en: "Though famous as 'stone heads', excavations revealed full carved torsos and hands buried beneath centuries of volcanic sediment!",
    },
    hotspots: [
      {
        id: "pukao",
        position: [0.02, 1.46, -0.02],
        title: { id: "Mahkota Batu Merah Pukao", en: "Red Scoria Pukao Topknot" },
        detail: {
          id: "Beberapa Moai mengenakan silinder batu scoria merah di kepala yang melambangkan sanggul rambut bangsawan.",
          en: "Select Moai wore cylindrical red volcanic scoria topknots representing high-status hair buns.",
        },
      },
      {
        id: "brow",
        position: [0, 1.12, 0.22],
        title: { id: "Alis Tajam & Mata Karang", en: "Deep Brow & Coral Eyes" },
        detail: {
          id: "Saat dipasang di altar ahu, rongga mata Moai diisi karang putih dan obsidian untuk 'membangkitkan' arwah leluhur.",
          en: "Once erected on ceremonial platforms, white coral and obsidian eyes were inlaid to awaken ancestral mana.",
        },
      },
      {
        id: "torso",
        position: [0, 0.48, 0.22],
        title: { id: "Tubuh & Tangan Terukir", en: "Carved Torso & Hands" },
        detail: {
          id: "Di bawah bahunya terdapat tangan panjang terlipat di perut dan petroglif simbolis di punggung.",
          en: "Beneath the chin are slender arms resting across the belly and intricate petroglyphs along the back.",
        },
      },
    ],
    trivia: [
      {
        id: "mo-1",
        question: {
          id: "Patung Moai terdapat di pulau apa?",
          en: "On which island are the Moai statues found?",
        },
        options: [
          { id: "Pulau Paskah (Rapa Nui)", en: "Easter Island (Rapa Nui)" },
          { id: "Pulau Galapagos", en: "Galápagos Islands" },
          { id: "Kepulauan Canary", en: "Canary Islands" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Patung Moai dipahat oleh masyarakat Polinesia Rapa Nui di Pulau Paskah, Chile.",
          en: "The Moai were carved by the Polynesian Rapa Nui people on Easter Island, Chile.",
        },
      },
      {
        id: "mo-2",
        question: {
          id: "Fakta arkeologis apa yang terungkap saat tanah di sekitar Moai digali?",
          en: "What surprising archaeological fact was revealed when earth around the Moai was excavated?",
        },
        options: [
          { id: "Patung tersebut terbuat dari kayu berlapis batu", en: "They were wood coated in stone" },
          { id: "Moai memiliki tubuh dan tangan utuh di bawah tanah", en: "They have full carved bodies and hands underground" },
          { id: "Di bawahnya terdapat terowongan kereta kuno", en: "Ancient rail tunnels ran beneath them" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Hampir semua Moai memiliki tubuh penuh dengan ukiran tangan dan punggung yang tertutup sedimen berabad-abad.",
          en: "Most Moai are full-bodied figures whose torsos were gradually buried by soil erosion.",
        },
      },
      {
        id: "mo-3",
        question: {
          id: "Batu jenis apakah yang dipahat untuk membuat sebagian besar patung Moai?",
          en: "What type of stone was carved to create most Moai statues?",
        },
        options: [
          { id: "Tuff vulkanik dari kawah Rano Raraku", en: "Volcanic tuff from Rano Raraku quarry" },
          { id: "Batu marmer putih", en: "White marble" },
          { id: "Batu pasir gurun", en: "Desert sandstone" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Sekitar 95% Moai dipahat langsung dari batuan abu vulkanik padat (tuff) di tambang kawah Rano Raraku.",
          en: "About 95% of Moai were sculpted from compressed volcanic ash (tuff) at Rano Raraku.",
        },
      },
    ],
  },
  {
    number: 11,
    targetIndex: 10,
    slug: "sydney-opera-house",
    name: { id: "Sydney Opera House", en: "Sydney Opera House" },
    nativeName: "Bennelong Point",
    country: { id: "Australia", en: "Australia" },
    countryCode: "AUS",
    city: { id: "Sydney", en: "Sydney" },
    continent: "oceania",
    yearBuilt: { id: "1973 M", en: "1973 CE" },
    heightOrScale: { id: "65 meter · 1.056.006 ubin keramik", en: "65 meters · 1,056,006 tiles" },
    coordinates: "33.8568° S, 151.2153° E",
    accentColor: "#0D4D8C",
    stampInkColor: "#0C4B86",
    stampShape: "postage",
    stampTagline: "SYDNEY BAY",
    defaultTheta: 0.42,
    markerImage: "/markers/11.jpg",
    description: {
      id: "Gedung opera dengan atap unik yang melambangkan cangkang atau layar kapal ini adalah mahakarya arsitektur modern abad ke-20 rancangan arsitek Denmark Jørn Utzon.",
      en: "A 20th-century architectural masterpiece on Sydney Harbour designed by Danish architect Jørn Utzon, famous for its soaring precast concrete shells.",
    },
    funFact: {
      id: "Semua atap cangkangnya dipotong dari geometri bola yang sama dan dilapisi lebih dari 1 juta ubin keramik Swedia yang membersihkan diri saat hujan!",
      en: "Every roof shell is cut from the geometry of a single sphere and clad in over one million self-cleaning Swedish ceramic tiles!",
    },
    hotspots: [
      {
        id: "shells",
        position: [0.06, 0.74, -0.06],
        title: { id: "Cangkang Geometri Bola", en: "Spherical Shell Vaults" },
        detail: {
          id: "Solusi cerdas Jørn Utzon mengambil semua kurva atap dari satu jari-jari bola agar rusuk beton bisa dicetak seragam.",
          en: "Utzon solved construction by deriving every shell rib from a single sphere radius for precast uniformity.",
        },
      },
      {
        id: "tiles",
        position: [-0.44, 0.52, 0.16],
        title: { id: "1 Juta Ubin Swedia", en: "1 Million Ceramic Tiles" },
        detail: {
          id: "Pola chevron ubin putih mengkilap dan krem matte membuat layar berkilau lembut tanpa menyilaukan mata.",
          en: "Alternating glossy white and matte cream tiles create a luminous chevron texture in harbor sunlight.",
        },
      },
      {
        id: "harbour",
        position: [0.72, 0.08, 0.68],
        title: { id: "Pendingin Air Laut Alami", en: "Seawater Cooling System" },
        detail: {
          id: "Sistem AC gedung mengalirkan air dingin langsung dari Pelabuhan Sydney melalui pipa sepanjang 35 km.",
          en: "The building cools its concert halls by circulating seawater directly from Sydney Harbour.",
        },
      },
    ],
    trivia: [
      {
        id: "so-1",
        question: {
          id: "Arsitektur atap Sydney Opera House terinspirasi oleh bentuk apa?",
          en: "What iconic shape inspired the roof vaults of the Sydney Opera House?",
        },
        options: [
          { id: "Gelombang laut / cangkang & layar kapal", en: "Sea shells / billowing ship sails" },
          { id: "Topi koki", en: "A chef's hat" },
          { id: "Pegunungan es Antarktika", en: "Antarctic icebergs" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Atap putih bertingkatnya menyerupai layar kapal di Pelabuhan Sydney dan potongan cangkang/kelopak jeruk.",
          en: "Its overlapping white vaults evoke billowing sails on Sydney Harbour and spherical shell segments.",
        },
      },
      {
        id: "so-2",
        question: {
          id: "Siapakah arsitek pemenang sayembara yang merancang Sydney Opera House?",
          en: "Who was the architect who won the competition to design the Sydney Opera House?",
        },
        options: [
          { id: "Frank Gehry", en: "Frank Gehry" },
          { id: "Jørn Utzon", en: "Jørn Utzon" },
          { id: "Zaha Hadid", en: "Zaha Hadid" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Arsitek asal Denmark, Jørn Utzon, memenangkan sayembara internasional pada tahun 1957.",
          en: "Danish architect Jørn Utzon won the international design competition in 1957.",
        },
      },
      {
        id: "so-3",
        question: {
          id: "Bagaimana cara gedung Sydney Opera House mendinginkan ruang konsernya secara ramah lingkungan?",
          en: "How does the Sydney Opera House sustainably cool its concert halls?",
        },
        options: [
          { id: "Memanfaatkan sirkulasi air laut Pelabuhan Sydney", en: "Circulating cold seawater from Sydney Harbour" },
          { id: "Menyimpan balok es di ruang bawah tanah", en: "Storing ice blocks in the basement" },
          { id: "Membuka jendela atap raksasa", en: "Opening giant motorized roof vents" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Air laut dipompa melalui penukar panas sepanjang 35 km sehingga menghemat energi listrik secara signifikan.",
          en: "Harbour seawater circulates through 35 km of heat-exchange piping for efficient cooling.",
        },
      },
    ],
  },
  {
    number: 12,
    targetIndex: 11,
    slug: "petronas-towers",
    name: { id: "Menara Kembar Petronas", en: "Petronas Twin Towers" },
    nativeName: "Menara Berkembar Petronas",
    country: { id: "Malaysia", en: "Malaysia" },
    countryCode: "MYS",
    city: { id: "Kuala Lumpur", en: "Kuala Lumpur" },
    continent: "asia",
    yearBuilt: { id: "1998 M", en: "1998 CE" },
    heightOrScale: { id: "451,9 meter · 88 lantai", en: "451.9 meters · 88 floors" },
    coordinates: "3.1579° N, 101.7116° E",
    accentColor: "#0F1D78",
    stampInkColor: "#14248A",
    stampShape: "octagon",
    stampTagline: "KLCC TOWERS",
    defaultTheta: 0.18,
    markerImage: "/markers/12.jpg",
    description: {
      id: "Sempat menjadi gedung tertinggi di dunia hingga tahun 2004, menara ikonik setinggi 451,9 meter ini tetap menjadi menara kembar tertinggi di dunia dengan Skybridge dua tingkat.",
      en: "The world's tallest twin skyscrapers at 451.9 meters, uniting steel-and-glass modernism with Islamic geometric star symmetry in Kuala Lumpur.",
    },
    funFact: {
      id: "Desain penampang menara terinspirasi dari bintang segi delapan Rub el Hizb dalam seni arsitektur Islam, dan Skybridge-nya tidak dibaut kaku agar bisa bergeser saat angin kencang!",
      en: "Each tower's floor plan forms an eight-pointed Islamic Rub el Hizb star—and the Skybridge slides on spherical bearings so the towers can sway independently!",
    },
    hotspots: [
      {
        id: "skybridge",
        position: [0, 1.06, 0.08],
        title: { id: "Skybridge Dua Tingkat (Lt. 41–42)", en: "Double-Decker Skybridge" },
        detail: {
          id: "Jembatan udara tertinggi di dunia (170 m) ini meluncur di bantalan fleksibel agar tahan goyangan angin.",
          en: "The world's highest two-story bridge (170 m up) floats on sliding bearings to absorb independent tower sway.",
        },
      },
      {
        id: "star-plan",
        position: [-0.42, 0.68, 0.22],
        title: { id: "Geometri Bintang Rub el Hizb", en: "Rub el Hizb 8-Point Star" },
        detail: {
          id: "Dua bujur sangkar saling tumpang tindih dengan lekuk setengah lingkaran melambangkan harmoni dan persatuan.",
          en: "Two interlocking squares softened by semicircular lobes symbolize unity, harmony, and stability.",
        },
      },
      {
        id: "pinnacles",
        position: [0.42, 2.22, 0],
        title: { id: "Puncak Spire 73,5 Meter", en: "73.5m Stainless Pinnacles" },
        detail: {
          id: "Puncak baja tahan karat setinggi 73,5 meter membuat tinggi total kedua menara mencapai 451,9 meter.",
          en: "Each 73.5-meter stainless-steel pinnacle crowns the 88-story structure at 451.9 meters.",
        },
      },
    ],
    trivia: [
      {
        id: "pt-1",
        question: {
          id: "Apa nama jembatan yang menghubungkan kedua Menara Petronas?",
          en: "What is the name of the bridge connecting the two Petronas Towers?",
        },
        options: [
          { id: "Golden Gate Bridge", en: "Golden Gate Bridge" },
          { id: "Skybridge", en: "Skybridge" },
          { id: "Tower Bridge", en: "Tower Bridge" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Skybridge dua tingkat di lantai 41 dan 42 menghubungkan Menara 1 dan Menara 2.",
          en: "The double-decker Skybridge links Tower 1 and Tower 2 at floors 41 and 42.",
        },
      },
      {
        id: "pt-2",
        question: {
          id: "Bentuk geometris apa yang menginspirasi denah lantai Menara Petronas?",
          en: "Which geometric motif inspired the floor plan of the Petronas Towers?",
        },
        options: [
          { id: "Bintang segi delapan seni arsitektur Islam", en: "An eight-pointed Islamic geometric star" },
          { id: "Segitiga sama sisi piramida", en: "An equilateral pyramid triangle" },
          { id: "Lingkaran sempurna tanpa sudut", en: "A smooth circular cylinder" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Arsitek César Pelli merancang denah berdasarkan pola Rub el Hizb (bintang segi delapan).",
          en: "Architect César Pelli adapted the Islamic Rub el Hizb eight-pointed star geometry.",
        },
      },
      {
        id: "pt-3",
        question: {
          id: "Mengapa Skybridge Menara Petronas tidak dipasang kaku mati ke kedua menara?",
          en: "Why is the Petronas Skybridge not rigidly bolted to the two towers?",
        },
        options: [
          { id: "Agar jembatan bisa dilepas saat hujan", en: "So it can be removed during storms" },
          { id: "Agar kedua menara bebas bergoyang sedikit akibat angin tanpa retak", en: "So both towers can sway slightly in the wind without stressing the bridge" },
          { id: "Agar jembatan bisa dinaik-turunkan seperti lift", en: "So it can move vertically like an elevator" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Bantalan geser memungkinkan jembatan tetap stabil saat angin membuat kedua menara bergerak sedikit berbeda.",
          en: "Sliding spherical bearings let the towers move subtly in wind gusts without cracking the span.",
        },
      },
    ],
  },
  {
    number: 13,
    targetIndex: 12,
    slug: "leaning-tower-pisa",
    name: { id: "Menara Miring Pisa", en: "Leaning Tower of Pisa" },
    nativeName: "Torre Pendente di Pisa",
    country: { id: "Italia", en: "Italy" },
    countryCode: "ITA",
    city: { id: "Pisa", en: "Pisa" },
    continent: "europe",
    yearBuilt: { id: "1173–1372 M", en: "1173–1372 CE" },
    heightOrScale: { id: "56,7 meter · Kemiringan ~3,97°", en: "56.7 meters · ~3.97° tilt" },
    coordinates: "43.7230° N, 10.3966° E",
    accentColor: "#8F4208",
    stampInkColor: "#9A4309",
    stampShape: "circle",
    stampTagline: "PISA ITALY",
    defaultTheta: 0.36,
    markerImage: "/markers/13.jpg",
    description: {
      id: "Menara lonceng Katedral Pisa ini mulai miring saat proses konstruksi karena dibangun di atas tanah liat yang lunak. Dibutuhkan hampir 200 tahun untuk menyelesaikannya.",
      en: "The freestanding marble bell tower of Pisa Cathedral began tilting during construction over soft alluvial clay, taking nearly two centuries to complete.",
    },
    funFact: {
      id: "Galileo Galilei konon menjatuhkan dua bola berbeda massa dari puncak menara ini — dan tanah lunaknya justru menyelamatkan menara dari 4 gempa besar!",
      en: "The very same soft soil that made the tower lean also acted as a natural shock absorber, saving it from at least four major earthquakes!",
    },
    hotspots: [
      {
        id: "tilt",
        position: [0.28, 0.92, 0.22],
        title: { id: "Kemiringan 3,97 Derajat", en: "3.97-Degree Tilt" },
        detail: {
          id: "Sebelumnya sempat miring hingga 5,5° sebelum proyek stabilisasi tahun 1990–2001 menguranginya dengan menggali tanah sisi utara.",
          en: "Once tilted to 5.5°, engineers stabilized it to ~3.97° in 1990–2001 by extracting soil beneath the north side.",
        },
      },
      {
        id: "arcades",
        position: [-0.22, 1.32, 0.24],
        title: { id: "6 Galeri Kolom Marmer", en: "6 Romanesque Colonnades" },
        detail: {
          id: "Enam lantai galeri terbuka dihiasi 207 kolom marmer putih bergaya Romanesque Pisa.",
          en: "Six open loggia tiers feature 207 white marble columns in Pisan Romanesque style.",
        },
      },
      {
        id: "bell-chamber",
        position: [0.12, 1.9, 0],
        title: { id: "Ruang 7 Lonceng Musik", en: "7-Bell Musical Chamber" },
        detail: {
          id: "Tujuh lonceng di puncak disetel mengikuti tujuh nada tangga nada musik.",
          en: "Seven summit bells are each tuned to one note of the musical scale.",
        },
      },
    ],
    trivia: [
      {
        id: "lp-1",
        question: {
          id: "Mengapa Menara Pisa menjadi miring?",
          en: "Why did the Leaning Tower of Pisa start to tilt?",
        },
        options: [
          { id: "Disengaja oleh arsiteknya", en: "It was intentionally tilted by its architect" },
          { id: "Terkena gempa bumi hebat", en: "A massive earthquake shifted it" },
          { id: "Fondasi dibangun di atas tanah liat lunak", en: "Its shallow foundation sits on soft clay soil" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Fondasi sedalam hanya 3 meter di atas campuran tanah liat lunak dan pasir menyebabkan sisi selatan amblas.",
          en: "A shallow 3-meter foundation over soft clay and sand caused the south side to settle unevenly.",
        },
      },
      {
        id: "lp-2",
        question: {
          id: "Apa fungsi asli Menara Pisa di kompleks Piazza dei Miracoli?",
          en: "What was the original function of the Leaning Tower of Pisa?",
        },
        options: [
          { id: "Menara lonceng (campanile) Katedral Pisa", en: "Bell tower (campanile) for Pisa Cathedral" },
          { id: "Mercusuar pelabuhan", en: "Harbor lighthouse" },
          { id: "Observatorium bintang", en: "Astronomical observatory" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Menara ini adalah campanile (menara lonceng terpisah) yang memiliki 7 lonceng untuk Katedral Pisa.",
          en: "It is a freestanding campanile holding seven bells for the adjacent Pisa Cathedral.",
        },
      },
      {
        id: "lp-3",
        question: {
          id: "Ilmuwan terkenal mana yang dikisahkan menguji teori gravitasi dari puncak Menara Pisa?",
          en: "Which famous scientist is said to have tested falling bodies from the Tower of Pisa?",
        },
        options: [
          { id: "Isaac Newton", en: "Isaac Newton" },
          { id: "Galileo Galilei", en: "Galileo Galilei" },
          { id: "Nikola Tesla", en: "Nikola Tesla" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Galileo Galilei, yang lahir di Pisa, dikisahkan menguji kecepatan jatuh dua benda berbeda massa dari menara ini.",
          en: "Pisa-born Galileo Galilei is famously linked to demonstrating that falling objects accelerate equally.",
        },
      },
    ],
  },
  {
    number: 14,
    targetIndex: 13,
    slug: "great-sphinx",
    name: { id: "Sphinx Agung Giza", en: "Great Sphinx of Giza" },
    nativeName: "أبو الهول · Abu al-Hawl",
    country: { id: "Mesir", en: "Egypt" },
    countryCode: "EGY",
    city: { id: "Giza", en: "Giza" },
    continent: "africa",
    yearBuilt: { id: "~2500 SM", en: "~2500 BCE" },
    heightOrScale: { id: "Panjang 73 m · Tinggi 20 m", en: "73m long · 20m tall" },
    coordinates: "29.9753° N, 31.1376° E",
    accentColor: "#9A6304",
    stampInkColor: "#B3770C",
    stampShape: "rectangle",
    stampTagline: "GIZA SPHINX",
    defaultTheta: 0.42,
    markerImage: "/markers/14.jpg",
    description: {
      id: "Patung monolitik raksasa berbadan singa dan berkepala manusia yang dipahat dari satu bongkahan batu kapur alami, dipercaya merepresentasikan Firaun Khafre.",
      en: "A colossal limestone monolith with the body of a recumbent lion and a royal human head, carved directly from Giza's bedrock to guard Pharaoh Khafre's complex.",
    },
    funFact: {
      id: "Hidung Sphinx yang hilang tidak dihancurkan oleh pasukan Napoleon seperti mitos populer, melainkan telah hilang ratusan tahun sebelum Napoleon tiba di Mesir!",
      en: "Napoleon's cannons did not shoot off the Sphinx's nose—sketches made 60 years before Napoleon arrived already show the nose missing!",
    },
    hotspots: [
      {
        id: "nemes",
        position: [0, 0.86, 0.28],
        title: { id: "Hiasan Kepala Nemes Kerajaan", en: "Royal Nemes Headdress" },
        detail: {
          id: "Penutup kepala bergaris kerajaan dengan lambang kobra Uraeus pernah dicat warna merah, kuning, dan biru terang.",
          en: "The striped royal headdress with cobra uraeus once bore vivid red, yellow, and blue pigments.",
        },
      },
      {
        id: "stele",
        position: [0, 0.26, 0.7],
        title: { id: "Prasasti Mimpi Thutmose IV", en: "Dream Stele of Thutmose IV" },
        detail: {
          id: "Di antara kedua kaki depannya berdiri prasasti granit yang mengisahkan Pangeran Thutmose membersihkan pasir dari Sphinx.",
          en: "Between its front paws stands a granite stele recording Prince Thutmose IV's promise to clear away the desert sand.",
        },
      },
      {
        id: "bedrock",
        position: [0.46, 0.14, -0.34],
        title: { id: "Dipahat dari Satu Batu Dasar", en: "Carved from Single Bedrock" },
        detail: {
          id: "Berbeda dari piramida yang disusun balok, tubuh Sphinx sepanjang 73 meter dipahat langsung dari batuan kapur dasar.",
          en: "Unlike the stacked-block pyramids, the 73-meter body was sculpted directly out of a single limestone ridge.",
        },
      },
    ],
    trivia: [
      {
        id: "gs-1",
        question: {
          id: "Sphinx memiliki badan hewan apa?",
          en: "Which animal's body does the Great Sphinx have?",
        },
        options: [
          { id: "Kuda", en: "Horse" },
          { id: "Rajawali", en: "Eagle" },
          { id: "Singa", en: "Lion" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Sphinx menggabungkan kekuatan tubuh singa dengan kebijaksanaan kepala firaun manusia.",
          en: "The Sphinx unites the power of a recumbent lion with the wisdom of a pharaoh's head.",
        },
      },
      {
        id: "gs-2",
        question: {
          id: "Benarkah meriam Napoleon yang mematahkan hidung Sphinx Agung?",
          en: "Did Napoleon's artillery knock off the Great Sphinx's nose?",
        },
        options: [
          { id: "Benar, saat pertempuran tahun 1798", en: "Yes, during the 1798 campaign" },
          { id: "Salah, hidungnya sudah hilang jauh sebelum zaman Napoleon", en: "No, it was already missing centuries before Napoleon" },
          { id: "Hidung Sphinx masih utuh hingga sekarang", en: "The nose is still completely intact" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Sketsa pelancong Denmark tahun 1737 membuktikan hidung Sphinx sudah rusak sebelum Napoleon lahir.",
          en: "Sketches from 1737—32 years before Napoleon was born—already depict the Sphinx without a nose.",
        },
      },
      {
        id: "gs-3",
        question: {
          id: "Bagaimana cara utama pembuatan tubuh Sphinx Agung Giza?",
          en: "How was the main body of the Great Sphinx constructed?",
        },
        options: [
          { id: "Dipahat langsung dari satu bongkahan batu kapur dasar", en: "Carved directly from a single limestone bedrock ridge" },
          { id: "Dicetak dari perunggu cair", en: "Cast in molten bronze" },
          { id: "Disusun dari batu bata tanah liat bakar", en: "Built from kiln-fired clay bricks" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Sphinx adalah patung monolitik terbesar di dunia kuno yang dipahat langsung dari batuan kapur alami Giza.",
          en: "It is one of the largest single-stone monolithic sculptures ever carved from natural bedrock.",
        },
      },
    ],
  },
  {
    number: 15,
    targetIndex: 14,
    slug: "taj-mahal",
    name: { id: "Taj Mahal", en: "Taj Mahal" },
    nativeName: "ताज महल",
    country: { id: "India", en: "India" },
    countryCode: "IND",
    city: { id: "Agra", en: "Agra" },
    continent: "asia",
    yearBuilt: { id: "1632–1653 M", en: "1632–1653 CE" },
    heightOrScale: { id: "73 meter · Marmer Makrana", en: "73 meters · Makrana marble" },
    coordinates: "27.1751° N, 78.0421° E",
    accentColor: "#B84414",
    stampInkColor: "#C84F19",
    stampShape: "circle",
    stampTagline: "AGRA INDIA",
    defaultTheta: 0.34,
    markerImage: "/markers/15.jpg",
    description: {
      id: "Taj Mahal adalah mausoleum marmer putih gading yang dibangun oleh Kaisar Mughal Shah Jahan sebagai monumen cinta abadi bagi permaisuri tercintanya, Mumtaz Mahal.",
      en: "An ivory-white marble mausoleum on the Yamuna River commissioned by Mughal Emperor Shah Jahan in memory of his beloved wife Mumtaz Mahal.",
    },
    funFact: {
      id: "Warna marmer Taj Mahal berubah mengikuti cahaya: merah muda saat fajar, putih berkilau di siang hari, dan keemasan lembut di bawah cahaya bulan!",
      en: "Its translucent Makrana marble shifts hue throughout the day—blush pink at dawn, radiant white at noon, and warm silver-gold under moonlight!",
    },
    hotspots: [
      {
        id: "dome",
        position: [0.01, 1.04, -0.17],
        title: { id: "Kubah Bawang Ganda 35m", en: "35m Double Onion Dome" },
        detail: {
          id: "Kubah marmer putih berbentuk bawang dihiasi finial teratai berlapis perunggu emas di puncaknya.",
          en: "The iconic double-shell marble onion dome is crowned with a gilded lotus finial.",
        },
      },
      {
        id: "minarets",
        position: [0.59, 0.72, 0.49],
        title: { id: "4 Menara Miring ke Luar", en: "4 Outward-Leaning Minarets" },
        detail: {
          id: "Keempat menara sengaja dibuat sedikit miring ke arah luar agar jika terjadi gempa tidak menimpa makam utama.",
          en: "All four minarets lean subtly outward so that in an earthquake they would fall away from the main tomb.",
        },
      },
      {
        id: "pool",
        position: [0, 0.07, 0.86],
        title: { id: "Kolam Cermin Charbagh", en: "Charbagh Reflecting Pool" },
        detail: {
          id: "Taman simetris Persia memantulkan siluet sempurna Taj Mahal di permukaan airnya.",
          en: "The symmetrical Mughal garden channel mirrors the entire marble facade in still water.",
        },
      },
    ],
    trivia: [
      {
        id: "tm-1",
        question: {
          id: "Untuk siapakah Taj Mahal dibangun?",
          en: "In whose memory was the Taj Mahal built?",
        },
        options: [
          { id: "Putri Shah Jahan", en: "Shah Jahan's daughter" },
          { id: "Ibu Shah Jahan", en: "Shah Jahan's mother" },
          { id: "Permaisuri Mumtaz Mahal", en: "Empress Mumtaz Mahal" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Kaisar Shah Jahan membangunnya sebagai makam abadi bagi istri tercintanya, Mumtaz Mahal.",
          en: "Emperor Shah Jahan commissioned it as the final resting place of his favorite wife, Mumtaz Mahal.",
        },
      },
      {
        id: "tm-2",
        question: {
          id: "Mengapa keempat menara sudut Taj Mahal dibangun sedikit miring ke arah luar?",
          en: "Why were the Taj Mahal's four corner minarets built leaning slightly outward?",
        },
        options: [
          { id: "Kesalahan fondasi seperti Menara Pisa", en: "Accidental soil sinking like Pisa" },
          { id: "Agar tidak menimpa kubah utama jika roboh saat gempa", en: "So they fall away from the main tomb in an earthquake" },
          { id: "Untuk menampung angin sejuk ke taman", en: "To funnel cool wind into the garden" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Arsitek Mughal sengaja memiringkan keempat menara keluar demi melindungi mausoleum utama dari gempa.",
          en: "Mughal engineers intentionally angled them outward as an anti-earthquake safety measure.",
        },
      },
      {
        id: "tm-3",
        question: {
          id: "Fenomena visual unik apa yang terjadi pada marmer Taj Mahal dari pagi hingga malam?",
          en: "What unique optical phenomenon occurs on the Taj Mahal's marble from dawn to night?",
        },
        options: [
          { id: "Warnanya tampak berubah mengikuti cahaya matahari dan bulan", en: "Its apparent color shifts with sunlight and moonlight" },
          { id: "Kubahnya berputar pelan mengikuti arah matahari", en: "Its dome slowly rotates toward the sun" },
          { id: "Marmernya berubah menjadi transparan saat hujan", en: "The marble turns transparent in rain" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Marmer putih Makrana memantulkan rona merah muda saat fajar, putih bersih siang hari, dan keemasan di bawah bulan.",
          en: "Translucent Makrana marble reflects pink at dawn, pure white at midday, and warm gold by moonlight.",
        },
      },
    ],
  },
  {
    number: 16,
    targetIndex: 15,
    slug: "ulun-danu-beratan",
    name: { id: "Pura Ulun Danu Beratan", en: "Ulun Danu Beratan Temple" },
    nativeName: "Pura Ulun Danu Bratan",
    country: { id: "Indonesia", en: "Indonesia" },
    countryCode: "IDN",
    city: { id: "Bedugul, Bali", en: "Bedugul, Bali" },
    continent: "asia",
    yearBuilt: { id: "1633 M", en: "1633 CE" },
    heightOrScale: { id: "Meru 11 tingkat · 1.200 mdpl", en: "11-tier Meru · 1,200m elev." },
    coordinates: "8.2752° S, 115.1668° E",
    accentColor: "#135562",
    stampInkColor: "#0E525E",
    stampShape: "postage",
    stampTagline: "BALI BEDUGUL",
    defaultTheta: 0.48,
    markerImage: "/markers/16.jpg",
    description: {
      id: "Pura terapung ikonik ini terletak di tepi Danau Beratan, dataran tinggi Bedugul. Didirikan tahun 1633 untuk memuja Dewi Danu, dewi air, danau, dan kesuburan dalam tradisi Hindu Bali.",
      en: "An iconic lakeside water temple on Lake Beratan in Bali's cool Bedugul highlands, built in 1633 to honor Dewi Danu, goddess of lakes, rivers, and irrigation.",
    },
    funFact: {
      id: "Siluet megah Pura Ulun Danu Beratan pernah menghiasi uang kertas pecahan Rp 50.000 Indonesia — dan saat air danau naik, pura ini tampak benar-benar mengapung!",
      en: "Ulun Danu Beratan graced Indonesia's 50,000 Rupiah banknote—and when Lake Beratan rises, its 11-tier shrine appears to float directly on water!",
    },
    hotspots: [
      {
        id: "meru",
        position: [0, 1.38, -0.02],
        title: { id: "Atap Meru 11 Tingkat", en: "11-Tiered Meru Pagoda" },
        detail: {
          id: "Sebelas tingkat atap ijuk hitam melambangkan penghormatan tertinggi kepada Dewa Siwa dan Dewi Danu.",
          en: "Eleven stacked black palm-fiber roofs symbolize supreme reverence for Shiva and Dewi Danu.",
        },
      },
      {
        id: "candi-bentar",
        position: [0, 0.42, 0.56],
        title: { id: "Candi Bentar Khas Bali", en: "Balinese Candi Bentar Gate" },
        detail: {
          id: "Gerbang terbelah simetris melambangkan keseimbangan antara dunia sekala (nyata) dan niskala (spiritual).",
          en: "The split gateway symbolizes cosmic harmony between the physical and spiritual worlds.",
        },
      },
      {
        id: "lake",
        position: [-0.86, 0.08, 0.72],
        title: { id: "Danau Beratan & Sistem Subak", en: "Lake Beratan & Subak Irrigation" },
        detail: {
          id: "Danau kaldera di ketinggian 1.200 m ini menjadi sumber air utama sistem irigasi Subak Bali Tengah.",
          en: "This 1,200m highland caldera lake feeds central Bali's UNESCO-listed Subak irrigation network.",
        },
      },
    ],
    trivia: [
      {
        id: "ud-1",
        question: {
          id: "Pura Ulun Danu Beratan terletak di pulau apa?",
          en: "On which Indonesian island is Ulun Danu Beratan Temple located?",
        },
        options: [
          { id: "Jawa", en: "Java" },
          { id: "Sumatera", en: "Sumatra" },
          { id: "Bali", en: "Bali" },
        ],
        correctIndex: 2,
        explanation: {
          id: "Pura Ulun Danu Beratan terletak di tepi Danau Beratan, kawasan pegunungan Bedugul, Bali.",
          en: "Ulun Danu Beratan stands on the shore of Lake Beratan in Bedugul, Bali.",
        },
      },
      {
        id: "ud-2",
        question: {
          id: "Dewi siapakah yang dipuja di Pura Ulun Danu Beratan sebagai penjaga air dan kesuburan?",
          en: "Which deity of water and fertility is honored at Ulun Danu Beratan?",
        },
        options: [
          { id: "Dewi Danu", en: "Dewi Danu" },
          { id: "Dewi Saraswati", en: "Dewi Saraswati" },
          { id: "Dewi Ratih", en: "Dewi Ratih" },
        ],
        correctIndex: 0,
        explanation: {
          id: "Pura ini didedikasikan untuk Dewi Danu, dewi air, danau, dan sungai yang menjaga kesuburan pertanian Bali.",
          en: "The temple honors Dewi Danu, the Balinese Hindu goddess of lakes, rivers, and agricultural abundance.",
        },
      },
      {
        id: "ud-3",
        question: {
          id: "Pura Ulun Danu Beratan pernah muncul pada uang kertas Indonesia pecahan berapa?",
          en: "On which Indonesian Rupiah banknote denomination did Ulun Danu Beratan appear?",
        },
        options: [
          { id: "Rp 10.000", en: "Rp 10,000" },
          { id: "Rp 50.000", en: "Rp 50,000" },
          { id: "Rp 100.000", en: "Rp 100,000" },
        ],
        correctIndex: 1,
        explanation: {
          id: "Gambar Pura Ulun Danu Beratan menghiasi sisi belakang uang kertas Rp 50.000 emisi 2005.",
          en: "Ulun Danu Beratan was featured on the reverse of the 2005 series Rp 50,000 banknote.",
        },
      },
    ],
  },
];

export const LANDMARKS_BY_SLUG: Record<string, Landmark> = Object.fromEntries(
  LANDMARKS.map((landmark) => [landmark.slug, landmark])
);

export function getLandmarkBySlug(slug: string): Landmark | undefined {
  return LANDMARKS_BY_SLUG[slug];
}

export function getLandmarkByTargetIndex(index: number): Landmark | undefined {
  return LANDMARKS.find((l) => l.targetIndex === index);
}
