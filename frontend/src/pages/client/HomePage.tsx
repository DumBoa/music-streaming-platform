import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Play,
  Pause,
  Heart,
  ListPlus,
  Check,
  Globe2,
  ArrowUpRight,
  Disc,
  Quote
} from 'lucide-react';
import {
  MOCK_SONGS,
  MOCK_ALBUMS,
  MOCK_ARTISTS,
  type Song
} from '../../data/mockMusicData';
import { usePlayerStore } from '../../store/usePlayerStore';

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

type StreamTab = 'all' | 'today' | 'weekly-top' | 'jamendo' | 'jazz' | 'indie';

export const HomePage: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlay,
    addToQueue,
    likedSongIds,
    toggleLikeSong
  } = usePlayerStore();

  const [activeTab, setActiveTab] = useState<StreamTab>('all');
  const [addedFeedbackId, setAddedFeedbackId] = useState<number | null>(null);
  const [followedArtistIds, setFollowedArtistIds] = useState<number[]>([101]);

  const featuredSong = MOCK_SONGS[0]; // Autumn Leaves on Vinyl
  const isFeaturedPlaying = isPlaying && currentSong?.id === featuredSong.id;

  const handleAddQueueWithFeedback = (song: Song, e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(song);
    setAddedFeedbackId(song.id);
    setTimeout(() => setAddedFeedbackId(null), 1800);
  };

  const toggleFollowArtist = (artistId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFollowedArtistIds((prev) =>
      prev.includes(artistId) ? prev.filter((id) => id !== artistId) : [...prev, artistId]
    );
  };

  // Filtered tracks for the main stream feed
  const streamTracks = useMemo(() => {
    switch (activeTab) {
      case 'today':
        return MOCK_SONGS.filter((s) => s.isNew || s.releaseYear === 2025);
      case 'weekly-top':
        return [...MOCK_SONGS].sort((a, b) => (b.weeklyPlays || 0) - (a.weeklyPlays || 0));
      case 'jamendo':
        return MOCK_SONGS.filter((s) => s.isJamendoCc);
      case 'jazz':
        return MOCK_SONGS.filter((s) => s.genre.toLowerCase().includes('jazz'));
      case 'indie':
        return MOCK_SONGS.filter((s) => s.genre.toLowerCase().includes('indie') || s.genre.toLowerCase().includes('acoustic'));
      case 'all':
      default:
        return MOCK_SONGS;
    }
  }, [activeTab]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-24 space-y-16 sm:space-y-20">
      
      {/* ─── 0. Editorial Header Bar ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD6C8]/80 pb-5">
        <div>
          <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#8C877D] block mb-1">
            Sonora Gazette • Tuyển tập Bản ghi & Luồng phát trực tiếp
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl text-[#1A1815] font-normal tracking-tight leading-[1.08]">
            Lưu trữ & Dòng chảy Âm thanh
          </h1>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 text-xs font-mono text-[#7C766C]">
          <span>PHÁT HÀNH THU ĐÔNG 2025</span>
          <span>•</span>
          <span className="text-[#C25E38] font-semibold">24-BIT / 96KHZ MASTER</span>
        </div>
      </div>

      {/* ─── 1. Cover Story: Asymmetric Editorial Centerpiece ───────────────── */}
      <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* Left Column: Story & Typography */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-[#1A1815] text-[#F5F2EB] text-[10.5px] font-mono tracking-widest uppercase">
              BẢN THU TIÊU ĐIỂM
            </span>
            <span className="text-xs font-mono text-[#8C877D]">
              CATALOG NO. SNR-2025-01
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl text-[#1A1815] font-normal leading-[1.1]">
              Autumn Leaves <span className="italic font-light text-[#7C766C]">on Vinyl</span>
            </h2>
            <p className="font-serif-display italic text-xl sm:text-2xl text-[#5A554C]">
              Tác phẩm biểu diễn bởi The Velvet Quartet tại Munich Analog Sessions
            </p>
          </div>

          {/* Curatorial Quote Block */}
          <div className="relative pl-5 border-l-2 border-[#C25E38]/60 space-y-2 py-1">
            <Quote className="w-5 h-5 text-[#C25E38]/40 -ml-1" />
            <p className="text-[14px] sm:text-[15px] text-[#4A453C] leading-relaxed max-w-xl">
              "Khi cần kim chạm nhẹ xuống mặt đĩa than, tiếng nổ lách tách hòa quyện cùng dải âm kèn saxophone mộc mạc đưa thính giả trở về với không gian nhạc jazz nguyên bản của những năm 1970."
            </p>
            <span className="text-[11.5px] font-mono text-[#8C877D] block">
              — Biên tập viên âm nhạc Sonora Archives
            </span>
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={() => {
                if (currentSong?.id === featuredSong.id) togglePlay();
                else playSong(featuredSong, MOCK_SONGS);
              }}
              className="px-7 py-3 rounded-full bg-[#1A1815] text-[#F5F2EB] font-sans-ui text-sm font-semibold hover:bg-[#322F2A] hover:scale-102 active:scale-98 transition-all shadow-md flex items-center gap-2.5"
            >
              {isFeaturedPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Tạm dừng bản ghi</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                  <span>Lắng nghe tác phẩm</span>
                </>
              )}
            </button>

            <button
              onClick={() => toggleLikeSong(featuredSong.id)}
              className={`p-3 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] transition-colors ${
                likedSongIds.includes(featuredSong.id) ? 'text-[#C25E38] bg-[#C25E38]/10 border-[#C25E38]' : 'text-[#7C766C]'
              }`}
              title="Lưu vào bộ sưu tập cá nhân"
            >
              <Heart className={`w-4 h-4 ${likedSongIds.includes(featuredSong.id) ? 'fill-current' : ''}`} />
            </button>

            <NavLink
              to="/album/201"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1815] hover:text-[#C25E38] transition-colors border-b border-[#1A1815] hover:border-[#C25E38] pb-0.5"
            >
              <span>Xem chi tiết Album</span>
              <ArrowUpRight className="w-4 h-4" />
            </NavLink>
          </div>
        </div>

        {/* Right Column: Physical Vinyl Artwork Presentation */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div
            className="relative cursor-pointer group"
            onClick={() => {
              if (currentSong?.id === featuredSong.id) togglePlay();
              else playSong(featuredSong, MOCK_SONGS);
            }}
          >
            {/* Real Vinyl sliding out with sheen and grooves */}
            <div
              className={`w-56 sm:w-64 lg:w-72 h-56 sm:h-64 lg:h-72 rounded-full bg-[#11100E] border-4 border-[#25221E] shadow-2xl absolute -top-4 -right-8 sm:-right-14 z-0 vinyl-grooves transition-transform duration-700 group-hover:translate-x-6 ${
                isFeaturedPlaying ? 'animate-vinyl-33' : ''
              }`}
            >
              <div className="absolute inset-0 vinyl-sheen rounded-full pointer-events-none" />
              <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border border-white/20 overflow-hidden shadow-inner">
                <img
                  src={featuredSong.coverUrl}
                  alt="vinyl center label"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Album Cardboard Sleeve */}
            <div className="w-56 sm:w-64 lg:w-72 h-56 sm:h-64 lg:h-72 rounded-2xl overflow-hidden shadow-[0_20px_40px_rgba(26,24,21,0.18)] border border-[#DDD6C8] relative z-10 bg-[#1D1B18]">
              <img
                src={featuredSong.coverUrl}
                alt={featuredSong.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-5">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-white/70 block">
                    ORIGINAL MASTER RECORDING
                  </span>
                  <span className="font-serif-display italic text-white text-sm">
                    The Velvet Quartet (1974 / 2025 Remaster)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. Continuous Stream: Typographic Minimalist Tracklist ─────────── */}
      <section className="space-y-6 pt-4">
        {/* Stream Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD6C8]/80 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { key: 'all', label: 'Tất cả dòng nhạc' },
              { key: 'today', label: 'Phát hành hôm nay' },
              { key: 'weekly-top', label: 'Top 10 tuần này' },
              { key: 'jamendo', label: 'Jamendo CC Vault' },
              { key: 'jazz', label: 'Jazz & Đĩa than' },
              { key: 'indie', label: 'Indie Folk & Acoustic' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as StreamTab)}
                className={`px-3.5 py-1.5 text-[13px] transition-all relative ${
                  activeTab === tab.key
                    ? 'font-serif-display italic text-lg font-bold text-[#1A1815]'
                    : 'font-sans-ui text-[#7C766C] hover:text-[#1A1815]'
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-[-13px] left-0 right-0 h-[2px] bg-[#1A1815]" />
                )}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-[#8C877D] self-end sm:self-auto">
            {streamTracks.length} bản ghi âm tuyển chọn
          </span>
        </div>

        {/* Minimalist Border-Free Track Rows (như mục lục tạp chí âm nhạc) */}
        <div className="divide-y divide-[#DDD6C8]/50">
          {streamTracks.map((song, index) => {
            const isThisPlaying = isPlaying && currentSong?.id === song.id;
            const isLiked = likedSongIds.includes(song.id);
            const isJustAdded = addedFeedbackId === song.id;

            return (
              <div
                key={song.id}
                onClick={() => playSong(song, streamTracks)}
                className={`group py-4 px-2 sm:px-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                  currentSong?.id === song.id ? 'bg-[#EFEAE0]/80' : 'hover:bg-[#FAF7F0]'
                }`}
              >
                {/* Left: Index + Artwork + Title + Artist */}
                <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
                  {/* Subtle Rank / Index */}
                  <div className="w-6 text-center font-serif-display text-base text-[#8C877D] group-hover:text-[#1A1815] flex-shrink-0">
                    <span className="group-hover:hidden">{index < 9 ? `0${index + 1}` : index + 1}</span>
                    <Play className="w-3.5 h-3.5 fill-current hidden group-hover:inline-block translate-x-0.5" />
                  </div>

                  {/* Thumbnail Cover */}
                  <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#DDD6C8] flex-shrink-0 relative shadow-2xs">
                    <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                    {isThisPlaying && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Disc className="w-5 h-5 text-white animate-spin-slow" />
                      </div>
                    )}
                  </div>

                  {/* Titles */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={`font-serif-display text-lg sm:text-xl truncate transition-colors ${
                          currentSong?.id === song.id
                            ? 'text-[#C25E38] font-bold italic'
                            : 'text-[#1A1815] group-hover:text-[#C25E38]'
                        }`}
                      >
                        {song.title}
                      </p>
                      {song.isNew && (
                        <span className="px-1.5 py-0.2 rounded bg-[#C25E38]/15 text-[#C25E38] text-[9.5px] font-mono uppercase font-bold tracking-wider">
                          MỚI
                        </span>
                      )}
                      {song.isJamendoCc && (
                        <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-emerald-700/10 text-emerald-800 text-[9.5px] font-mono tracking-wider">
                          JAMENDO CC
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#655F54] truncate mt-0.5">
                      {song.artist} <span className="text-[#8C877D]">•</span> <span className="italic font-serif-display text-xs">{song.album}</span>
                    </p>
                  </div>
                </div>

                {/* Center: Genre & Weekly Plays (Desktop) */}
                <div className="hidden md:flex items-center gap-6 text-xs font-mono text-[#8C877D] flex-shrink-0">
                  <span className="w-32 truncate">{song.genre}</span>
                  <span className="w-24 text-right">
                    {song.weeklyPlays ? `${(song.weeklyPlays / 1000).toFixed(1)}k tuần` : `${(song.plays / 1000).toFixed(0)}k plays`}
                  </span>
                </div>

                {/* Right: Actions & Duration */}
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                    }}
                    className={`p-1.5 rounded-full hover:bg-[#EAE5DA] transition-colors ${
                      isLiked ? 'text-[#C25E38]' : 'text-[#8C877D] hover:text-[#1A1815]'
                    }`}
                    title="Yêu thích"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={(e) => handleAddQueueWithFeedback(song, e)}
                    className="p-1.5 rounded-full hover:bg-[#EAE5DA] text-[#8C877D] hover:text-[#1A1815] transition-colors"
                    title="Thêm vào danh sách chờ"
                  >
                    {isJustAdded ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <ListPlus className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <span className="w-10 text-right font-mono text-xs text-[#8C877D]">
                    {formatTime(song.duration)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── 3. Album Showcase Gallery (Border-free Catalog) ─────────────────── */}
      <section className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#DDD6C8]/80 pb-3">
          <div>
            <span className="text-[11px] font-mono tracking-widest uppercase text-[#8C877D]">
              BỘ SƯU TẬP ĐĨA THAN & ALBUM TUYỂN CHỌN
            </span>
            <h3 className="font-serif-display text-3xl sm:text-4xl text-[#1A1815] font-normal mt-0.5">
              Những ấn phẩm phát hành tiêu biểu
            </h3>
          </div>

          <NavLink
            to="/search"
            className="text-xs font-mono text-[#1A1815] hover:text-[#C25E38] inline-flex items-center gap-1 border-b border-[#1A1815] pb-0.5"
          >
            <span>Duyệt toàn bộ kho đĩa</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </NavLink>
        </div>

        {/* Gallery Grid (No enclosing boxes, images breathe naturally) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 sm:gap-8">
          {MOCK_ALBUMS.map((album) => (
            <div
              key={album.id}
              className="group space-y-3 cursor-pointer"
              onClick={() => {
                const song = MOCK_SONGS.find((s) => s.albumId === album.id) || MOCK_SONGS[0];
                playSong(song, MOCK_SONGS);
              }}
            >
              {/* Artwork with subtle shadow and vinyl peak on hover */}
              <div className="aspect-square w-full rounded-xl overflow-hidden border border-[#DDD6C8] shadow-sm relative group-hover:shadow-md transition-all">
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                />
                <button
                  className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-[#1A1815] text-[#F5F2EB] flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all hover:scale-105"
                  title="Phát album"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>

              {/* Typography */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-wider uppercase text-[#C25E38] font-bold block">
                  {album.genre} • {album.releaseYear}
                </span>
                <NavLink
                  to={`/album/${album.id}`}
                  className="font-serif-display font-medium text-base sm:text-lg text-[#1A1815] group-hover:text-[#C25E38] transition-colors block truncate leading-snug"
                >
                  {album.title}
                </NavLink>
                <p className="text-xs text-[#7C766C] truncate">
                  {album.artist}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 4. Jamendo Creative Commons Vault Spotlight ─────────────────────── */}
      <section className="pt-4 border-t border-[#DDD6C8]/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-800 uppercase tracking-wider font-semibold">
              <Globe2 className="w-4 h-4 text-emerald-700" />
              <span>Mạng lưới Jamendo Open API & Tác giả Độc lập</span>
            </div>
            <h3 className="font-serif-display text-3xl sm:text-4xl text-[#1A1815] font-normal">
              Kho nhạc Mở & Bản quyền Tự do
            </h3>
            <p className="text-xs sm:text-sm text-[#655F54] leading-relaxed">
              Tất cả các bản thu trong mục này được phát hành dưới giấy phép Creative Commons tự do chia sẻ từ các nhà sản xuất độc lập khắp năm châu.
            </p>
          </div>

          <button
            onClick={() => {
              const jamendoTracks = MOCK_SONGS.filter((s) => s.isJamendoCc);
              playSong(jamendoTracks[0], jamendoTracks);
            }}
            className="px-6 py-2.5 rounded-full border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-[#F5F2EB] text-xs font-semibold font-sans-ui transition-all flex items-center gap-2 self-start sm:self-auto"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.2" />
            <span>Phát toàn bộ tuyển tập Jamendo</span>
          </button>
        </div>

        {/* Horizontal Jamendo Stream Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOCK_SONGS.filter((s) => s.isJamendoCc).map((song) => (
            <div
              key={song.id}
              onClick={() => playSong(song, MOCK_SONGS)}
              className="group space-y-2.5 cursor-pointer pb-2 border-b border-[#DDD6C8]/40 hover:border-[#1A1815] transition-colors"
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#DDD6C8] relative">
                <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300" />
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-white/90">
                  CC-BY 4.0
                </span>
              </div>
              <div>
                <h4 className="font-serif-display font-medium text-base text-[#1A1815] group-hover:text-[#C25E38] truncate transition-colors">
                  {song.title}
                </h4>
                <p className="text-xs text-[#7C766C] truncate mt-0.5">
                  {song.artist} • <span className="font-mono text-[11px]">{formatTime(song.duration)}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 5. Featured Artists Profile Strip ───────────────────────────────── */}
      <section className="pt-4 border-t border-[#DDD6C8]/80 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono tracking-widest uppercase text-[#8C877D]">
              NGHỆ SĨ TIÊU BIỂU TRÊN NỀN TẢNG
            </span>
            <h3 className="font-serif-display text-3xl sm:text-4xl text-[#1A1815] font-normal mt-0.5">
              Gặp gỡ những người sáng tác
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {MOCK_ARTISTS.map((artist) => {
            const isFollowed = followedArtistIds.includes(artist.id);

            return (
              <div key={artist.id} className="space-y-3 text-center group cursor-pointer">
                <NavLink to={`/artist/${artist.id}`} className="block">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden mx-auto border border-[#DDD6C8] group-hover:border-[#1A1815] transition-all shadow-xs relative">
                    <img src={artist.avatarUrl} alt={artist.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                </NavLink>

                <div>
                  <NavLink
                    to={`/artist/${artist.id}`}
                    className="font-serif-display font-bold text-base text-[#1A1815] group-hover:text-[#C25E38] block truncate"
                  >
                    {artist.name}
                  </NavLink>
                  <p className="text-[11px] font-mono text-[#8C877D] mt-0.5">
                    {(artist.monthlyListeners / 1000).toFixed(0)}k monthly
                  </p>
                </div>

                <button
                  onClick={(e) => toggleFollowArtist(artist.id, e)}
                  className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                    isFollowed
                      ? 'bg-[#1A1815] text-[#F5F2EB]'
                      : 'border border-[#DDD6C8] hover:border-[#1A1815] text-[#1A1815]'
                  }`}
                >
                  {isFollowed ? 'Đang theo dõi ✓' : '+ Theo dõi'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};
