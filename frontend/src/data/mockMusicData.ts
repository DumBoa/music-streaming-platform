export interface LyricLine {
  time: number; // in seconds
  text: string;
}

export interface Song {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  album: string;
  albumId: number;
  coverUrl: string;
  audioUrl: string;
  duration: number; // seconds
  releaseYear: number;
  releaseDate?: string; // YYYY-MM-DD
  plays: number;
  weeklyPlays?: number;
  genre: string;
  mood: string;
  isNew?: boolean;
  isTrending?: boolean;
  isJamendoCc?: boolean;
  lyrics?: LyricLine[];
}

export interface Album {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  coverUrl: string;
  releaseYear: number;
  releaseDate?: string;
  trackCount: number;
  genre: string;
  description: string;
  isFresh?: boolean;
  tracks?: Song[];
}

export interface Artist {
  id: number;
  name: string;
  avatarUrl: string;
  bannerUrl: string;
  bio: string;
  monthlyListeners: number;
  followers: number;
  genres: string[];
  isVerified: boolean;
  trendingRank?: number;
}

export interface Genre {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  accentColor: string;
  bgGradient: string;
  coverUrl: string;
  trackCount: number;
}

export interface Mood {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  accentColor: string;
  iconName: string;
}

export interface Playlist {
  id: number;
  title: string;
  description: string;
  coverUrl: string;
  curator: string;
  trackCount: number;
  followerCount: number;
  isOfficial: boolean;
  songIds: number[];
}

export interface QuickMix {
  id: number;
  title: string;
  subtitle: string;
  coverUrl: string;
  accentColor: string;
  songIds: number[];
}

// Sample Synced Lyrics
const autumnLeavesLyrics: LyricLine[] = [
  { time: 0, text: "♪ Giai điệu mộc mạc của tiếng guitar vang lên..." },
  { time: 4, text: "The falling leaves drift by the window" },
  { time: 9, text: "The autumn leaves of red and gold" },
  { time: 15, text: "I see your lips, the summer kisses" },
  { time: 21, text: "The sunburned hands I used to hold" },
  { time: 27, text: "Since you went away the days grow long" },
  { time: 33, text: "And soon I'll hear old winter's song" },
  { time: 40, text: "But I miss you most of all, my darling" },
  { time: 48, text: "When autumn leaves start to fall..." },
  { time: 55, text: "♪ Khúc solo saxophone hòa quyện cùng tiếng đĩa than xước nhẹ..." },
];

const midnightEchoesLyrics: LyricLine[] = [
  { time: 0, text: "♪ Tiếng đàn piano réo rắt giữa đêm muộn..." },
  { time: 6, text: "Ánh đèn đường hắt qua khung kính mờ sương" },
  { time: 13, text: "Phố dài hun hút, chỉ còn tiếng bước chân quen" },
  { time: 20, text: "Từng giai điệu như đưa ta về miền hoài niệm" },
  { time: 28, text: "Những tháng năm không thể nào quên..." },
  { time: 35, text: "Echoes in the quiet midnight air" },
  { time: 42, text: "Remembering when you were right there" },
  { time: 50, text: "♪ Âm vang chậm rãi dần tắt vào hư không..." }
];

export const MOCK_SONGS: Song[] = [
  {
    id: 1,
    title: "Autumn Leaves on Vinyl",
    artist: "The Velvet Quartet",
    artistId: 101,
    album: "Echoes of Blue & Ochre",
    albumId: 201,
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
    duration: 184,
    releaseYear: 2025,
    releaseDate: "2025-10-18",
    plays: 284190,
    weeklyPlays: 42800,
    genre: "Jazz & Vinyl",
    mood: "Hoài niệm",
    isTrending: true,
    lyrics: autumnLeavesLyrics
  },
  {
    id: 2,
    title: "Midnight Echoes (Hà Nội Đêm Mưa)",
    artist: "An Vũ & The Soundscapes",
    artistId: 102,
    album: "Phố Khuya Tĩnh Lặng",
    albumId: 202,
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg",
    duration: 215,
    releaseYear: 2025,
    releaseDate: "2025-10-20",
    plays: 198420,
    weeklyPlays: 38200,
    genre: "Indie Folk",
    mood: "Thư giãn đêm muộn",
    isNew: true,
    isTrending: true,
    lyrics: midnightEchoesLyrics
  },
  {
    id: 3,
    title: "Analog Reverie",
    artist: "Copenhagen Tape Lab",
    artistId: 103,
    album: "Magnetic Memories Vol. 2",
    albumId: 203,
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/fireplace.ogg",
    duration: 242,
    releaseYear: 2025,
    releaseDate: "2025-10-15",
    plays: 341050,
    weeklyPlays: 51200,
    genre: "Ambient Drone",
    mood: "Tập trung sâu",
    isTrending: true
  },
  {
    id: 4,
    title: "Sài Gòn 1975 Warmth",
    artist: "Minh Trang & Acoustic Trio",
    artistId: 104,
    album: "Giai Điệu Thời Gian",
    albumId: 204,
    coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
    duration: 198,
    releaseYear: 2025,
    releaseDate: "2025-10-19",
    plays: 412090,
    weeklyPlays: 64100,
    genre: "Acoustic Warmth",
    mood: "Cà phê sáng",
    isTrending: true
  },
  {
    id: 5,
    title: "Shibuya Sunset Groove",
    artist: "Kento Takahashi",
    artistId: 105,
    album: "City Lights & Cassettes",
    albumId: 205,
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg",
    duration: 228,
    releaseYear: 2025,
    releaseDate: "2025-10-21",
    plays: 154200,
    weeklyPlays: 29800,
    genre: "City Pop & Lo-Fi",
    mood: "Chill chiều tà",
    isNew: true,
    isJamendoCc: true
  },
  {
    id: 6,
    title: "Nordic Strings in D Minor",
    artist: "The Oslo Philharmonic Soloists",
    artistId: 106,
    album: "Silence Between Notes",
    albumId: 206,
    coverUrl: "https://images.unsplash.com/photo-1520523839898-50712704043b?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/fireplace.ogg",
    duration: 285,
    releaseYear: 2024,
    releaseDate: "2025-10-10",
    plays: 89300,
    weeklyPlays: 14200,
    genre: "Modern Classical",
    mood: "Tĩnh lặng"
  },
  {
    id: 7,
    title: "Lạc Bước Hoàng Hôn",
    artist: "An Vũ & The Soundscapes",
    artistId: 102,
    album: "Phố Khuya Tĩnh Lặng",
    albumId: 202,
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
    duration: 204,
    releaseYear: 2025,
    releaseDate: "2025-10-21",
    plays: 112400,
    weeklyPlays: 25400,
    genre: "Indie Folk",
    mood: "Hoài niệm",
    isNew: true
  },
  {
    id: 8,
    title: "Tape Deck Nocturne No. 4",
    artist: "Copenhagen Tape Lab",
    artistId: 103,
    album: "Magnetic Memories Vol. 2",
    albumId: 203,
    coverUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/fireplace.ogg",
    duration: 260,
    releaseYear: 2025,
    releaseDate: "2025-10-17",
    plays: 94100,
    weeklyPlays: 18900,
    genre: "Ambient Drone",
    mood: "Thư giãn đêm muộn",
    isJamendoCc: true
  },
  {
    id: 9,
    title: "Cafe Rain & Warm Rhodes",
    artist: "Kento Takahashi",
    artistId: 105,
    album: "City Lights & Cassettes",
    albumId: 205,
    coverUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
    duration: 192,
    releaseYear: 2025,
    releaseDate: "2025-10-21",
    plays: 78500,
    weeklyPlays: 31200,
    genre: "City Pop & Lo-Fi",
    mood: "Cà phê sáng",
    isNew: true,
    isJamendoCc: true
  },
  {
    id: 10,
    title: "Golden Hour Reverie",
    artist: "The Velvet Quartet",
    artistId: 101,
    album: "Echoes of Blue & Ochre",
    albumId: 201,
    coverUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg",
    duration: 218,
    releaseYear: 2025,
    releaseDate: "2025-10-12",
    plays: 145000,
    weeklyPlays: 22100,
    genre: "Jazz & Vinyl",
    mood: "Chill chiều tà",
    isTrending: true
  },
  {
    id: 11,
    title: "Phố Cũ Rêu Phong (Acoustic Solo)",
    artist: "Minh Trang & Acoustic Trio",
    artistId: 104,
    album: "Giai Điệu Thời Gian",
    albumId: 204,
    coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
    duration: 231,
    releaseYear: 2025,
    releaseDate: "2025-10-20",
    plays: 86400,
    weeklyPlays: 19400,
    genre: "Acoustic Warmth",
    mood: "Hoài niệm",
    isNew: true
  },
  {
    id: 12,
    title: "Synthwave Horizon 1984",
    artist: "Retro Wave Syndicate",
    artistId: 107,
    album: "Neon Dreams & Cassettes",
    albumId: 207,
    coverUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/fireplace.ogg",
    duration: 247,
    releaseYear: 2025,
    releaseDate: "2025-10-18",
    plays: 230900,
    weeklyPlays: 45800,
    genre: "Electronic Synth",
    mood: "Tập trung sâu",
    isJamendoCc: true,
    isTrending: true
  }
];

export const MOCK_QUICK_MIXES: QuickMix[] = [
  {
    id: 1,
    title: "Sonora Daily Mix 1",
    subtitle: "The Velvet Quartet, An Vũ, Kento",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=300&auto=format&fit=crop",
    accentColor: "#9C4221",
    songIds: [1, 2, 5, 10]
  },
  {
    id: 2,
    title: "Phố Mưa Hà Nội (Đêm Khuya)",
    subtitle: "Indie Folk & Acoustic mộc mạc",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=300&auto=format&fit=crop",
    accentColor: "#4B6B4A",
    songIds: [2, 7, 4, 11]
  },
  {
    id: 3,
    title: "Analog Tape & Lo-Fi Beats",
    subtitle: "Nhịp thư giãn cho giờ làm việc sâu",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=300&auto=format&fit=crop",
    accentColor: "#2F5061",
    songIds: [3, 8, 9, 12]
  },
  {
    id: 4,
    title: "Top 50 Tuần Này",
    subtitle: "Các bài hát được stream nhiều nhất tuần",
    coverUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=300&auto=format&fit=crop",
    accentColor: "#C25E38",
    songIds: [4, 1, 3, 2, 12]
  },
  {
    id: 5,
    title: "Jamendo Open Music Vault",
    subtitle: "Kho nhạc bản quyền mở Creative Commons",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=300&auto=format&fit=crop",
    accentColor: "#B5537A",
    songIds: [5, 8, 9, 12]
  },
  {
    id: 6,
    title: "Acoustic Cà Phê Sáng",
    subtitle: "Tình khúc ghi-ta gỗ & dương cầm",
    coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=300&auto=format&fit=crop",
    accentColor: "#8C6D46",
    songIds: [4, 11, 1, 7]
  }
];

export const MOCK_ARTISTS: Artist[] = [
  {
    id: 101,
    name: "The Velvet Quartet",
    avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&auto=format&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop",
    bio: "Ban tứ tấu jazz độc lập với triết lý thu âm thuần analog trực tiếp trên băng từ 2-inch tape tại Munich.",
    monthlyListeners: 624100,
    followers: 128900,
    genres: ["Jazz & Vinyl", "Acoustic Warmth"],
    isVerified: true,
    trendingRank: 1
  },
  {
    id: 102,
    name: "An Vũ & The Soundscapes",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1200&auto=format&fit=crop",
    bio: "Nhạc sĩ/nhà sản xuất độc lập tại Hà Nội. Kết hợp tiếng ghita mộc, âm hưởng mưa phố cổ và nhạc cụ dân gian cách tân.",
    monthlyListeners: 418200,
    followers: 94500,
    genres: ["Indie Folk", "Acoustic Warmth"],
    isVerified: true,
    trendingRank: 2
  },
  {
    id: 103,
    name: "Copenhagen Tape Lab",
    avatarUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&auto=format&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=1200&auto=format&fit=crop",
    bio: "Dự án âm thanh thử nghiệm từ Đan Mạch, khai thác tiếng rít tự nhiên của băng cassette và bộ lọc modular analog.",
    monthlyListeners: 350800,
    followers: 78200,
    genres: ["Ambient Drone", "Lo-Fi Tape"],
    isVerified: true,
    trendingRank: 3
  },
  {
    id: 104,
    name: "Minh Trang & Acoustic Trio",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=1200&auto=format&fit=crop",
    bio: "Giọng ca mộc mạc lưu giữ những bản tình ca vượt thời gian cùng dàn nhạc cụ dây mộc.",
    monthlyListeners: 512000,
    followers: 142000,
    genres: ["Acoustic Warmth", "Vocal Jazz"],
    isVerified: true,
    trendingRank: 4
  },
  {
    id: 105,
    name: "Kento Takahashi",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1200&auto=format&fit=crop",
    bio: "Nhà sản xuất âm nhạc City Pop & Lo-Fi tại Tokyo, phát hành nhạc bản quyền mở trên mạng lưới Jamendo.",
    monthlyListeners: 295000,
    followers: 67100,
    genres: ["City Pop & Lo-Fi", "Electronic"],
    isVerified: true,
    trendingRank: 5
  },
  {
    id: 107,
    name: "Retro Wave Syndicate",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop",
    bio: "Tập hợp synth cổ điển Yamaha DX7 và Roland Juno-106 tái hiện không gian thập niên 80.",
    monthlyListeners: 384000,
    followers: 82000,
    genres: ["Electronic Synth", "Synthwave"],
    isVerified: false,
    trendingRank: 6
  }
];

export const MOCK_ALBUMS: Album[] = [
  {
    id: 201,
    title: "Echoes of Blue & Ochre",
    artist: "The Velvet Quartet",
    artistId: 101,
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop",
    releaseYear: 2025,
    releaseDate: "2025-10-18",
    trackCount: 9,
    genre: "Jazz & Vinyl",
    description: "Tuyển tập những bản thu âm đĩa than kinh điển được làm lại (remastered) với dải động 24-bit/96kHz.",
    isFresh: true
  },
  {
    id: 202,
    title: "Phố Khuya Tĩnh Lặng",
    artist: "An Vũ & The Soundscapes",
    artistId: 102,
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
    releaseYear: 2025,
    releaseDate: "2025-10-20",
    trackCount: 7,
    genre: "Indie Folk",
    description: "Một hành trình âm thanh lãng mạn qua những ngõ nhỏ đêm mưa mùa thu Hà Nội.",
    isFresh: true
  },
  {
    id: 203,
    title: "Magnetic Memories Vol. 2",
    artist: "Copenhagen Tape Lab",
    artistId: 103,
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
    releaseYear: 2025,
    releaseDate: "2025-10-15",
    trackCount: 11,
    genre: "Ambient Drone",
    description: "Tác phẩm đoạt giải thưởng Audiophile Sound Design Copenhagen 2024.",
    isFresh: false
  },
  {
    id: 204,
    title: "Giai Điệu Thời Gian",
    artist: "Minh Trang & Acoustic Trio",
    artistId: 104,
    coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop",
    releaseYear: 2025,
    releaseDate: "2025-10-19",
    trackCount: 8,
    genre: "Acoustic Warmth",
    description: "Những bản acoustic mộc mạc thu âm trực tiếp trong không gian tĩnh mịch.",
    isFresh: true
  },
  {
    id: 205,
    title: "City Lights & Cassettes",
    artist: "Kento Takahashi",
    artistId: 105,
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=600&auto=format&fit=crop",
    releaseYear: 2025,
    releaseDate: "2025-10-21",
    trackCount: 10,
    genre: "City Pop & Lo-Fi",
    description: "Nhịp điệu retro phong cách Shibuya thập niên 80s, phân phối theo giấy phép Jamendo Creative Commons.",
    isFresh: true
  },
  {
    id: 207,
    title: "Neon Dreams & Cassettes",
    artist: "Retro Wave Syndicate",
    artistId: 107,
    coverUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop",
    releaseYear: 2025,
    releaseDate: "2025-10-18",
    trackCount: 8,
    genre: "Electronic Synth",
    description: "Dòng chảy synth hoài niệm ngập tràn ánh sáng neon đêm.",
    isFresh: false
  }
];

export const MOCK_GENRES: Genre[] = [
  {
    id: "jazz-vinyl",
    name: "Jazz & Vinyl",
    vietnameseName: "Jazz & Đĩa than",
    description: "Âm hưởng ấm áp của kèn trumpet, double bass và tiếng nổ lách tách của mặt đĩa vinyl.",
    accentColor: "#9C4221",
    bgGradient: "from-[#9C4221]/20 to-[#38180E]/40",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500&auto=format&fit=crop",
    trackCount: 1420
  },
  {
    id: "indie-folk",
    name: "Indie Folk & Acoustic",
    vietnameseName: "Indie Folk & Mộc mạc",
    description: "Tiếng đàn guitar gỗ, lời tự sự chân thành và không gian tĩnh lặng của vùng đồi núi.",
    accentColor: "#4B6B4A",
    bgGradient: "from-[#4B6B4A]/20 to-[#192918]/40",
    coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=500&auto=format&fit=crop",
    trackCount: 2310
  },
  {
    id: "ambient-drone",
    name: "Ambient & Deep Drone",
    vietnameseName: "Âm hưởng Ambient",
    description: "Không gian âm thanh vô tận giúp tâm trí lắng đọng, phục vụ thiền định và làm việc sâu.",
    accentColor: "#2F5061",
    bgGradient: "from-[#2F5061]/20 to-[#0F1E26]/40",
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=500&auto=format&fit=crop",
    trackCount: 980
  },
  {
    id: "city-pop",
    name: "City Pop & Tape Cassette",
    vietnameseName: "City Pop & Băng từ",
    description: "Nhịp funk/disco retro của thập niên 80s với màu sắc hoàng hôn thành phố rực rỡ.",
    accentColor: "#B5537A",
    bgGradient: "from-[#B5537A]/20 to-[#421627]/40",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=500&auto=format&fit=crop",
    trackCount: 840
  },
  {
    id: "modern-classical",
    name: "Modern Neo-Classical",
    vietnameseName: "Cổ điển Đương đại",
    description: "Sự kết hợp tinh tế giữa đại dương cầm và dàn dây thính phòng với tinh thần tối giản.",
    accentColor: "#6A5D7B",
    bgGradient: "from-[#6A5D7B]/20 to-[#231E2B]/40",
    coverUrl: "https://images.unsplash.com/photo-1520523839898-50712704043b?q=80&w=500&auto=format&fit=crop",
    trackCount: 1150
  },
  {
    id: "lofi-beats",
    name: "Lo-Fi Dusty Beats",
    vietnameseName: "Lo-Fi Thư giãn",
    description: "Nhịp boom-bap nhẹ nhàng, nốt Rhodes trầm ấm cùng mưa rơi lách tách trên bậu cửa.",
    accentColor: "#8C6D46",
    bgGradient: "from-[#8C6D46]/20 to-[#291D11]/40",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500&auto=format&fit=crop",
    trackCount: 3410
  }
];

export const MOCK_MOODS: Mood[] = [
  {
    id: "late-night",
    name: "Thư giãn đêm muộn",
    vietnameseName: "Đêm khuya & Suy ngẫm",
    description: "Khi cả thành phố đã ngủ, chỉ còn bạn và những giai điệu êm đềm.",
    accentColor: "#394867",
    iconName: "Moon"
  },
  {
    id: "deep-focus",
    name: "Tập trung sâu & Đọc sách",
    vietnameseName: "Deep Focus",
    description: "Dòng chảy âm thanh không lời hỗ trợ tối đa năng suất làm việc sáng tạo.",
    accentColor: "#4E6E58",
    iconName: "Brain"
  },
  {
    id: "morning-coffee",
    name: "Cà phê sáng & Khởi đầu mới",
    vietnameseName: "Morning Brew",
    description: "Nhẹ nhàng, ấm áp như tách pour-over đầu ngày ngập nắng.",
    accentColor: "#A27B5C",
    iconName: "Coffee"
  },
  {
    id: "vinyl-nostalgia",
    name: "Hoài niệm Đĩa than",
    vietnameseName: "Vintage Memories",
    description: "Trở về những thập niên vàng son với chất âm analog mộc mạc.",
    accentColor: "#8F3A2A",
    iconName: "Disc"
  }
];

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: 301,
    title: "Sonora Vinyl Club: Volume I",
    description: "Tuyển tập những kiệt tác jazz và soul được biên tập độc quyền bởi Sonora Editors.",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop",
    curator: "Sonora Editorial",
    trackCount: 18,
    followerCount: 42100,
    isOfficial: true,
    songIds: [1, 3, 4, 6]
  },
  {
    id: 302,
    title: "Mưa Đêm Quán Cũ",
    description: "Giai điệu acoustic và tiếng guitar thùng dành riêng cho những buổi tối tĩnh mịch.",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
    curator: "An Vũ Curator",
    trackCount: 14,
    followerCount: 28900,
    isOfficial: true,
    songIds: [2, 4, 7, 11]
  },
  {
    id: 303,
    title: "Audiophile Tape Sessions",
    description: "Thu âm analog độ phân giải cao cho người sành thưởng thức âm thanh trung thực.",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
    curator: "Audiophile Society",
    trackCount: 22,
    followerCount: 51200,
    isOfficial: false,
    songIds: [3, 8, 1, 5, 12]
  }
];

export const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: "Tác phẩm mới từ thần tượng",
    message: "The Velvet Quartet vừa phát hành album mới 'Echoes of Blue & Ochre'.",
    time: "10 phút trước",
    isRead: false,
    type: "new_release"
  },
  {
    id: 2,
    title: "Gói Sonora Artist",
    message: "Chúc mừng bạn đã hoàn tất đăng ký! Hãy khám phá Creator Studio ngay.",
    time: "2 giờ trước",
    isRead: false,
    type: "system"
  },
  {
    id: 3,
    title: "Playlist đề xuất cho bạn",
    message: "Playlist 'Sonora Vinyl Club: Volume I' được cập nhật 5 bài hát mới tuần này.",
    time: "1 ngày trước",
    isRead: true,
    type: "recommendation"
  }
];
