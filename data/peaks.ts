export interface Peak {
  id: string;               // slug, e.g. "everest"
  rank: number;             // 1-14 by height
  name: string;
  localNames: string[];      // e.g. ["Sagarmatha", "Chomolungma"]
  heightMeters: number;
  heightFeet: number;
  rangeName: string;         // e.g. "Mahalangur Himalaya"
  location: {
    countries: string[];
    coordinates: { lat: number; lng: number };
  };
  prominence: number;        // meters
  firstAscent: {
    year: number;
    climbers: string[];
    expedition: string;
  };
  firstWinterAscent?: { year: number; climbers: string[] };
  difficulty: 1 | 2 | 3 | 4 | 5;  // relative technical difficulty
  fatalityRatePercent: number;    // approx historical fatality rate
  totalSummits: number;           // approx as of recent data
  nickname?: string;               // e.g. K2 = "Savage Mountain"
  description: string;             // 2-3 sentence evocative summary
  climbingSeason: string;
  notableFacts: string[];          // 3-5 bullet facts
  heroImageQuery: string;          // descriptive search term for placeholder image
  imageUrl: string;                // background image URL
}

export const peaks: Peak[] = [
  {
    id: "everest",
    rank: 1,
    name: "Mount Everest",
    localNames: ["Sagarmatha", "Chomolungma"],
    heightMeters: 8848,
    heightFeet: 29029,
    rangeName: "Mahalangur Himalaya",
    location: {
      countries: ["Nepal", "China"],
      coordinates: { lat: 27.9881, lng: 86.9250 }
    },
    prominence: 8848,
    firstAscent: {
      year: 1953,
      climbers: ["Sir Edmund Hillary", "Tenzing Norgay"],
      expedition: "1953 British Mount Everest Expedition"
    },
    firstWinterAscent: {
      year: 1980,
      climbers: ["Krzysztof Wielicki", "Leszek Cichy"]
    },
    difficulty: 4,
    fatalityRatePercent: 4.0,
    totalSummits: 10184,
    nickname: "Roof of the World",
    description: "The highest point on Earth, straddling the border between Nepal and Tibet. Known as Sagarmatha in Nepal and Chomolungma in Tibet, it represents the ultimate mountaineering achievement and a magnet for adventurers worldwide.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "The peak grows approximately 4mm taller every year due to ongoing tectonic plate shifts.",
      "Entering the 'Death Zone' above 8,000 meters requires supplementary oxygen for most climbers.",
      "The first successful summit without bottled oxygen was achieved by Reinhold Messner and Peter Habeler in 1978.",
      "The mountain is named after Sir George Everest, a British Surveyor General of India."
    ],
    heroImageQuery: "mount everest peak sunset",
    imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "k2",
    rank: 2,
    name: "K2",
    localNames: ["Chogori", "Ketu"],
    heightMeters: 8611,
    heightFeet: 28251,
    rangeName: "Baltoro Karakoram",
    location: {
      countries: ["Pakistan", "China"],
      coordinates: { lat: 35.8813, lng: 76.5133 }
    },
    prominence: 4017,
    firstAscent: {
      year: 1954,
      climbers: ["Achille Compagnoni", "Lino Lacedelli"],
      expedition: "1954 Italian Karakoram Expedition"
    },
    firstWinterAscent: {
      year: 2021,
      climbers: [
        "Nirmal Purja",
        "Mingma Gyalje Sherpa",
        "Gelje Sherpa",
        "Mingma David Sherpa",
        "Mingma Tenzi Sherpa",
        "Pem Chhiri Sherpa",
        "Dawa Temba Sherpa",
        "Kili Pemba Sherpa",
        "Dawa Tenjing Sherpa",
        "Sona Sherpa"
      ]
    },
    difficulty: 5,
    fatalityRatePercent: 23.0,
    totalSummits: 450,
    nickname: "Savage Mountain",
    description: "The second-highest mountain in the world, K2 is widely considered by mountaineers to be the most technically demanding and hazardous peak to climb. Its extreme weather, steep ice walls, and high avalanche risk make it legendary.",
    climbingSeason: "July - August (Summer)",
    notableFacts: [
      "K2 is the only 8,000er that has never been climbed from the Chinese side.",
      "It remained the last 8,000m peak unclimbed in winter until a Nepali team conquered it in January 2021.",
      "For every four people who reach the summit of K2, approximately one dies trying.",
      "The name 'K2' comes from the Great Trigonometrical Survey of India, where it was the second peak surveyed in the Karakoram range."
    ],
    heroImageQuery: "k2 mountain Karakoram",
    imageUrl: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "kangchenjunga",
    rank: 3,
    name: "Kangchenjunga",
    localNames: ["Five Treasures of Snow"],
    heightMeters: 8586,
    heightFeet: 28169,
    rangeName: "Kangchenjunga Himalaya",
    location: {
      countries: ["Nepal", "India"],
      coordinates: { lat: 27.7025, lng: 88.1478 }
    },
    prominence: 3922,
    firstAscent: {
      year: 1955,
      climbers: ["Joe Brown", "George Band"],
      expedition: "1955 British Kangchenjunga Expedition"
    },
    firstWinterAscent: {
      year: 1986,
      climbers: ["Krzysztof Wielicki", "Jerzy Kukuczka"]
    },
    difficulty: 4,
    fatalityRatePercent: 15.0,
    totalSummits: 400,
    nickname: "Five Treasures of Snow",
    description: "The third-highest peak on Earth, rising on the border between Nepal and Sikkim, India. Out of respect for local religious beliefs, climbers traditionally stop a few feet short of the actual summit.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "Its name translates to 'The Five Treasures of Snows' referring to its five distinct peaks.",
      "The first climbers promised the Chogyal (King) of Sikkim that the summit would remain untouched by human feet.",
      "It has a reputation for extremely cold temperatures, fierce winds, and high avalanche rates.",
      "Until 1852, Kangchenjunga was assumed to be the highest mountain in the world before surveys proved otherwise."
    ],
    heroImageQuery: "kangchenjunga mountain",
    imageUrl: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "lhotse",
    rank: 4,
    name: "Lhotse",
    localNames: ["South Peak"],
    heightMeters: 8516,
    heightFeet: 27940,
    rangeName: "Mahalangur Himalaya",
    location: {
      countries: ["Nepal", "China"],
      coordinates: { lat: 27.9617, lng: 86.9333 }
    },
    prominence: 610,
    firstAscent: {
      year: 1956,
      climbers: ["Fritz Luchsinger", "Ernst Reiss"],
      expedition: "1956 Swiss Mount Everest/Lhotse Expedition"
    },
    firstWinterAscent: {
      year: 1988,
      climbers: ["Krzysztof Wielicki"]
    },
    difficulty: 3,
    fatalityRatePercent: 2.8,
    totalSummits: 900,
    nickname: "South Peak",
    description: "Connected to Mount Everest via the South Col, Lhotse's soaring South Face is one of the most famous and dangerous walls of rock and ice in the world, rising 3,200 meters in a single precipitous face.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "Lhotse Middle remained the highest unclimbed named point on Earth until it was finally summited in 2001.",
      "The standard climbing route shares the Everest route up to the Geneva Spur before branching off.",
      "Its South Face is a massive vertical barrier that defeated many legendary climbers before being scaled."
    ],
    heroImageQuery: "lhotse mountain south face",
    imageUrl: "https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "makalu",
    rank: 5,
    name: "Makalu",
    localNames: ["Kumba Karna"],
    heightMeters: 8485,
    heightFeet: 27838,
    rangeName: "Mahalangur Himalaya",
    location: {
      countries: ["Nepal", "China"],
      coordinates: { lat: 27.8897, lng: 87.0886 }
    },
    prominence: 2386,
    firstAscent: {
      year: 1955,
      climbers: ["Jean Couzy", "Lionel Terray"],
      expedition: "1955 French Makalu Expedition"
    },
    firstWinterAscent: {
      year: 2009,
      climbers: ["Simone Moro", "Denis Urubko"]
    },
    difficulty: 4,
    fatalityRatePercent: 8.6,
    totalSummits: 600,
    nickname: "The Great Black Giant",
    description: "Makalu is an isolated four-sided pyramid of dark rock, located 19 kilometers southeast of Mount Everest. It is widely regarded as one of the hardest 8,000ers to climb due to its steep pitches and knife-edge ridges.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "The final summit ridge is a steep, exposed climb on granite rock that requires technical rock climbing skills at high altitude.",
      "Its name comes from the Sanskrit 'Maha Kala', which represents Shiva and means the 'Great Black' or 'Big Death'.",
      "The Makalu-Barun Valley below the peak is a pristine wilderness sanctuary holding some of Nepal's rarest flora and fauna."
    ],
    heroImageQuery: "makalu mountain pyramid",
    imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "cho-oyu",
    rank: 6,
    name: "Cho Oyu",
    localNames: ["Turquoise Goddess"],
    heightMeters: 8188,
    heightFeet: 26864,
    rangeName: "Mahalangur Himalaya",
    location: {
      countries: ["Nepal", "China"],
      coordinates: { lat: 28.0942, lng: 86.6608 }
    },
    prominence: 2340,
    firstAscent: {
      year: 1954,
      climbers: ["Herbert Tichy", "Joseph Jöchler", "Pasang Dawa Lama"],
      expedition: "1954 Austrian Cho Oyu Expedition"
    },
    firstWinterAscent: {
      year: 1985,
      climbers: ["Maciej Berbeka", "Maciej Pawlikowski"]
    },
    difficulty: 1,
    fatalityRatePercent: 1.4,
    totalSummits: 4000,
    nickname: "Turquoise Goddess",
    description: "Standing just west of Everest, Cho Oyu is the second-most summited 8,000m peak. Because of its moderate slopes and accessible northwest route, it is considered the safest and easiest of the giant peaks.",
    climbingSeason: "September - October (Post-monsoon)",
    notableFacts: [
      "It is a popular choice for climbers attempting their first 8,000m peak before tackling Everest.",
      "Just a few miles from the peak lies Nangpa La, a glaciated pass used as a trading route between Sherpas and Tibetans.",
      "The translation of Cho Oyu in Tibetan is 'Turquoise Goddess'."
    ],
    heroImageQuery: "cho oyu mountain",
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "dhaulagiri",
    rank: 7,
    name: "Dhaulagiri I",
    localNames: ["White Mountain"],
    heightMeters: 8167,
    heightFeet: 26795,
    rangeName: "Dhaulagiri Himalaya",
    location: {
      countries: ["Nepal"],
      coordinates: { lat: 28.6983, lng: 83.4875 }
    },
    prominence: 3357,
    firstAscent: {
      year: 1960,
      climbers: ["Kurt Diemberger", "Peter Diener", "Ernst Forrer", "Albin Schelbert", "Nawang Dorje", "Nima Dorje"],
      expedition: "1960 Swiss-Austrian Dhaulagiri Expedition"
    },
    firstWinterAscent: {
      year: 1985,
      climbers: ["Jerzy Kukuczka", "Andrzej Czok"]
    },
    difficulty: 4,
    fatalityRatePercent: 15.6,
    totalSummits: 550,
    nickname: "White Mountain",
    description: "Dhaulagiri I is the highest point of a massive multi-peaked ridge system in Western Nepal. Rising 7,000 meters above the deep Kali Gandaki Gorge, its south face is an imposing vertical wall of rock and ice.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "In Sanskrit, 'Dhavala' means white, and 'Giri' means mountain, rendering it the 'White Mountain'.",
      "It was thought to be the highest mountain in the world from 1808 to 1848 by Western surveyors.",
      "The Kali Gandaki Gorge separating Dhaulagiri from Annapurna is the deepest gorge in the world."
    ],
    heroImageQuery: "dhaulagiri mountain white peak",
    imageUrl: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "manaslu",
    rank: 8,
    name: "Manaslu",
    localNames: ["Kutang"],
    heightMeters: 8163,
    heightFeet: 26781,
    rangeName: "Manaslu Himalaya",
    location: {
      countries: ["Nepal"],
      coordinates: { lat: 28.5497, lng: 84.5619 }
    },
    prominence: 3092,
    firstAscent: {
      year: 1956,
      climbers: ["Toshio Imanishi", "Gyalzen Norbu"],
      expedition: "1956 Japanese Manaslu Expedition"
    },
    firstWinterAscent: {
      year: 1984,
      climbers: ["Maciej Berbeka", "Ryszard Gajewski"]
    },
    difficulty: 2,
    fatalityRatePercent: 9.8,
    totalSummits: 2200,
    nickname: "Mountain of the Spirit",
    description: "Located in the Gorkha District of Nepal, Manaslu is known for its long ridges and valley glaciers. Its name is derived from the Sanskrit word 'Manasa', meaning intellect or soul, translating to the 'Mountain of the Spirit'.",
    climbingSeason: "September - October (Post-monsoon)",
    notableFacts: [
      "Manaslu is deeply associated with Japanese mountaineers, who were the first to summit it in 1956.",
      "In 2021, drone photography and climbing surveys confirmed that most historical summits stopped at a false peak just below the true pinnacle.",
      "It is surrounded by a scenic circumnavigation trekking route that is a popular alternative to the Annapurna Circuit."
    ],
    heroImageQuery: "manaslu mountain peak",
    imageUrl: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "nanga-parbat",
    rank: 9,
    name: "Nanga Parbat",
    localNames: ["Diamir", "Deo Mir"],
    heightMeters: 8126,
    heightFeet: 26660,
    rangeName: "Nanga Parbat Himalaya",
    location: {
      countries: ["Pakistan"],
      coordinates: { lat: 35.2375, lng: 74.5892 }
    },
    prominence: 4608,
    firstAscent: {
      year: 1953,
      climbers: ["Hermann Buhl"],
      expedition: "1953 Austro-German Nanga Parbat Expedition"
    },
    firstWinterAscent: {
      year: 2016,
      climbers: ["Simone Moro", "Alex Txikon", "Ali Sadpara"]
    },
    difficulty: 5,
    fatalityRatePercent: 20.7,
    totalSummits: 400,
    nickname: "Killer Mountain",
    description: "Nanga Parbat is the western anchor of the Himalayas. Rising directly from the Indus Valley, its Rupal Face is the largest rock wall in the world, stretching a staggering 4,600 meters from base to summit.",
    climbingSeason: "June - July (Summer)",
    notableFacts: [
      "The nickname 'Killer Mountain' comes from the high number of early expedition fatalities, especially before its first ascent.",
      "Hermann Buhl made the first ascent solo and without oxygen—the only climber to do so on an 8,000er first ascent.",
      "The Rupal Face is considered one of the ultimate tests of modern alpine mountaineering."
    ],
    heroImageQuery: "nanga parbat mountain rupal face",
    imageUrl: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "annapurna",
    rank: 10,
    name: "Annapurna I",
    localNames: ["Mora Peak"],
    heightMeters: 8091,
    heightFeet: 26545,
    rangeName: "Annapurna Himalaya",
    location: {
      countries: ["Nepal"],
      coordinates: { lat: 28.5961, lng: 83.8203 }
    },
    prominence: 2984,
    firstAscent: {
      year: 1950,
      climbers: ["Maurice Herzog", "Louis Lachenal"],
      expedition: "1950 French Annapurna Expedition"
    },
    firstWinterAscent: {
      year: 1987,
      climbers: ["Jerzy Kukuczka", "Artur Hajzer"]
    },
    difficulty: 5,
    fatalityRatePercent: 32.0,
    totalSummits: 300,
    nickname: "Goddess of the Harvests",
    description: "The first 8,000m peak ever conquered by humans. Despite being the 10th highest, its South Face and avalanche-prone corridors make it statistically the deadliest and most feared peak in the world.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "Annapurna holds the highest historical fatality-to-summit ratio of any 8,000m peak (approximately 32%).",
      "Maurice Herzog and Louis Lachenal suffered severe frostbite on their descent, leading to the amputation of all their toes and fingers.",
      "The name Annapurna is Sanskrit for 'Giver of Food and Nourishment', commonly translated as the Goddess of the Harvests."
    ],
    heroImageQuery: "annapurna mountain peak",
    imageUrl: "https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "gasherbrum-i",
    rank: 11,
    name: "Gasherbrum I",
    localNames: ["K5", "Hidden Peak"],
    heightMeters: 8080,
    heightFeet: 26509,
    rangeName: "Baltoro Karakoram",
    location: {
      countries: ["Pakistan", "China"],
      coordinates: { lat: 35.7244, lng: 76.6961 }
    },
    prominence: 3414,
    firstAscent: {
      year: 1958,
      climbers: ["Pete Schoening", "Andy Kauffman"],
      expedition: "1958 American Gasherbrum I Expedition"
    },
    firstWinterAscent: {
      year: 2012,
      climbers: ["Adam Bielecki", "Janusz Gołąb"]
    },
    difficulty: 3,
    fatalityRatePercent: 8.2,
    totalSummits: 350,
    nickname: "Hidden Peak",
    description: "Tucked away in the remote Karakoram range, Gasherbrum I is named 'Hidden Peak' due to its extreme isolation. It is characterized by its sharp ridges, steep snow couloirs, and unstable weather.",
    climbingSeason: "July - August (Summer)",
    notableFacts: [
      "Its name comes from the Balti words 'Rgasha' (beautiful) and 'Brum' (mountain), meaning 'Beautiful Mountain'.",
      "It was designated 'K5' by surveys, being the 5th peak of the Karakoram range to be measured.",
      "The first alpine-style ascent of an 8,000m peak occurred here by Reinhold Messner and Peter Habeler in 1975."
    ],
    heroImageQuery: "gasherbrum mountain hidden peak",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "broad-peak",
    rank: 12,
    name: "Broad Peak",
    localNames: ["Faichan Kangri"],
    heightMeters: 8051,
    heightFeet: 26414,
    rangeName: "Baltoro Karakoram",
    location: {
      countries: ["Pakistan", "China"],
      coordinates: { lat: 35.8122, lng: 76.5650 }
    },
    prominence: 1701,
    firstAscent: {
      year: 1957,
      climbers: ["Fritz Wintersteller", "Marcus Schmuck", "Kurt Diemberger", "Hermann Buhl"],
      expedition: "1957 Austrian Broad Peak Expedition"
    },
    firstWinterAscent: {
      year: 2013,
      climbers: ["Maciej Berbeka", "Adam Bielecki", "Tomasz Kowalski", "Artur Małek"]
    },
    difficulty: 3,
    fatalityRatePercent: 5.2,
    totalSummits: 450,
    nickname: "Faichan Kangri",
    description: "Located along the Baltoro Glacier near K2, Broad Peak has a massive summit ridge over 2 kilometers long. It is a technical climb with several false summits before reaching the true highest point.",
    climbingSeason: "July - August (Summer)",
    notableFacts: [
      "The English name 'Broad Peak' was introduced in 1892 due to its wide summit ridge, mimicking the Breithorn in the Alps.",
      "The legendary Austrian mountaineer Hermann Buhl summited Broad Peak and then died just weeks later on nearby Chogolisa.",
      "The crossing from the fore-summit to the true summit is a notorious knife-edge snow ridge that is highly exposed."
    ],
    heroImageQuery: "broad peak Karakoram",
    imageUrl: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "gasherbrum-ii",
    rank: 13,
    name: "Gasherbrum II",
    localNames: ["K4"],
    heightMeters: 8035,
    heightFeet: 26362,
    rangeName: "Baltoro Karakoram",
    location: {
      countries: ["Pakistan", "China"],
      coordinates: { lat: 35.7583, lng: 76.6533 }
    },
    prominence: 1523,
    firstAscent: {
      year: 1956,
      climbers: ["Fritz Moravec", "Josef Larch", "Hans Willenpart"],
      expedition: "1956 Austrian Karakoram Expedition"
    },
    firstWinterAscent: {
      year: 2011,
      climbers: ["Simone Moro", "Denis Urubko", "Cory Richards"]
    },
    difficulty: 2,
    fatalityRatePercent: 2.3,
    totalSummits: 950,
    nickname: "Black Pyramid",
    description: "The third-highest peak of the Gasherbrum massif, G-II is a graceful pyramid with steep, uniform snow slopes. It is historically considered one of the safer and more straightforward climbs in the Karakoram.",
    climbingSeason: "July - August (Summer)",
    notableFacts: [
      "Its southwest ridge is the standard climbing route, offering a relatively consistent snow climb.",
      "A historic winter ascent in 2011 was documented in the award-winning mountaineering film 'Cold'.",
      "It was designated 'K4' by early cartographers of the Karakoram range."
    ],
    heroImageQuery: "gasherbrum ii pyramid",
    imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "shishapangma",
    rank: 14,
    name: "Shishapangma",
    localNames: ["Gosainthan"],
    heightMeters: 8027,
    heightFeet: 26335,
    rangeName: "Jugal Himalaya",
    location: {
      countries: ["China"],
      coordinates: { lat: 28.3525, lng: 85.7792 }
    },
    prominence: 2897,
    firstAscent: {
      year: 1964,
      climbers: ["Hsu Ching", "Chang Chun-yen", "Wang Fuzhou", "Chen San", "Wu Tsung-yue", "Sodnam Doji", "Migmar Trashi", "Doji", "Yonten"],
      expedition: "1964 Chinese Shishapangma Expedition"
    },
    firstWinterAscent: {
      year: 2005,
      climbers: ["Piotr Morawski", "Simone Moro"]
    },
    difficulty: 2,
    fatalityRatePercent: 8.0,
    totalSummits: 350,
    nickname: "Gosainthan",
    description: "Shishapangma is the lowest of the 14 eight-thousanders and the only one located entirely within Chinese territory (Tibet). Because of its location, it was the final 8,000m peak to be summited.",
    climbingSeason: "April - May (Pre-monsoon)",
    notableFacts: [
      "The peak was closed to foreign climbers for decades, making its first ascent in 1964 a massive Chinese national effort.",
      "The Tibetan name 'Shisha Pangma' translates to 'Crest Above the Grassy Plains'.",
      "The crossing between the central summit (which most climbers reach) and the true summit is extremely narrow, steep, and prone to avalanches."
    ],
    heroImageQuery: "shishapangma mountain tibet",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600"
  }
];
