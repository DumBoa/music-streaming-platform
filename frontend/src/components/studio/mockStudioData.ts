import type { StudioStats, StudioComment, GeographicMetric, TrafficSource } from './types';

export const INITIAL_STUDIO_STATS: StudioStats = {
  plays: 0,
  reposts: 0,
  downloads: 0,
  likes: 0,
  comments: 0,
  totalFollowers: 0,
  newFollowersMonth: 0,
  usedHours: 0,
  maxHours: 3,
};

export const MOCK_STUDIO_COMMENTS: StudioComment[] = [];

export const MOCK_GEOGRAPHY_METRICS: GeographicMetric[] = [
  { country: 'Việt Nam', code: 'VN', flag: '🇻🇳', listeners: 1420, percentage: 71.2 },
  { country: 'Hoa Kỳ', code: 'US', flag: '🇺🇸', listeners: 268, percentage: 13.4 },
  { country: 'Nhật Bản', code: 'JP', flag: '🇯🇵', listeners: 145, percentage: 7.3 },
  { country: 'Hàn Quốc', code: 'KR', flag: '🇰🇷', listeners: 82, percentage: 4.1 },
  { country: 'Khác', code: 'OTHER', flag: '🌐', listeners: 78, percentage: 4.0 },
];

export const MOCK_TRAFFIC_SOURCES: TrafficSource[] = [
  { source: 'Sonora / SoundCloud Search', channel: 'Tìm kiếm trực tiếp', shares: 890, percentage: 44.7 },
  { source: 'Artist Profile Visits', channel: 'Truy cập trang cá nhân', shares: 512, percentage: 25.7 },
  { source: 'Home Feed & Discovery', channel: 'Gợi ý trang chủ', shares: 340, percentage: 17.1 },
  { source: 'External Links & Social', channel: 'Facebook / TikTok Bio', shares: 165, percentage: 8.3 },
  { source: 'Embedded Players', channel: 'Widget nhúng website', shares: 86, percentage: 4.2 },
];

export const PRO_BENEFITS = [
  {
    id: 'splice',
    title: 'Tặng 2 tháng Splice Sounds+ & Kho Sample Bản Quyền',
    partner: 'Splice',
    discount: 'Tiết kiệm $25.98',
    badge: 'EXCLUSIVE PERK',
    description: 'Tải không giới hạn hàng triệu one-shot, loop, synth preset chuẩn công nghiệp âm nhạc quốc tế.',
    bgTone: 'bg-[#121212]',
    imgUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'groover',
    title: 'Giảm 20% các chiến dịch PR trên Groover & Tặng add-on',
    partner: 'Groover',
    discount: 'Tiết kiệm $21',
    badge: 'PR CAMPAIGN',
    description: 'Gửi nhạc trực tiếp đến hơn 100+ label, radio curator và playlist editor uy tín hàng đầu.',
    bgTone: 'bg-[#18181b]',
    imgUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'traktor',
    title: 'Tặng 1 tháng bộ Native Instruments 360 Pro Suite',
    partner: 'Native Instruments',
    discount: 'Tiết kiệm $50',
    badge: 'STUDIO GEAR',
    description: 'Trọn bộ hiệu ứng Massive X, Kontakt, Guitar Rig Pro phục vụ hòa âm phối khí chuyên nghiệp.',
    bgTone: 'bg-[#0f172a]',
    imgUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'arcade',
    title: '3 tháng miễn phí Output Arcade & Độc quyền Preset VST',
    partner: 'Output Arcade',
    discount: 'Tiết kiệm $39',
    badge: 'SOUND ENGINE',
    description: 'Vô vàn chất liệu âm thanh biến hóa theo thời gian thực cho producer và nghệ sĩ sáng tác.',
    bgTone: 'bg-[#27272a]',
    imgUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500&auto=format&fit=crop',
  },
];
