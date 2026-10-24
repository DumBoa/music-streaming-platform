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
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-24 space-y-16 select-none">
      
      {/* ─── 0. Swiss Editorial Gazette Header ───────────────────────────────── */}
      <div className="border-b-2 border-[#0D0D0D] pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">ISSUE #25.01</span>
              <span className="text-[11px] font-mono tracking-widest uppercase text-[#525049] font-bold">
                SONORA ARCHIVAL REPERTOIRE // SWISS INTERNATIONAL AUDIO
              </span>
            </div>
            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl text-[#0D0D0D] tracking-tighter uppercase leading-[0.95]">
              Lưu trữ & Dòng chảy Âm thanh
            </h1>
          </div>

          {/* Technical Specs Matrix Badge */}
          <div className="border-2 border-[#0D0D0D] bg-white p-3 shadow-[3px_3px_0px_#0D0D0D] flex flex-wrap items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-[10px] text-[#828075] block">SPEED</span>
              <span className="font-bold text-[#0D0D0D]">33⅓ RPM</span>
            </div>
            <div className="w-[1px] h-6 bg-[#0D0D0D]" />
            <div>
              <span className="text-[10px] text-[#828075] block">SAMPLING</span>
              <span className="font-bold text-[#FF3700]">24-BIT / 96KHZ</span>
            </div>
            <div className="w-[1px] h-6 bg-[#0D0D0D]" />
            <div>
              <span className="text-[10px] text-[#828075] block">CURATION</span>
              <span className="font-bold text-[#0D0D0D]">ANALOG TAPE</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 1. Cover Story: Asymmetric Modular Editorial Feature ────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white border-2 border-[#0D0D0D] p-6 sm:p-10 shadow-[5px_5px_0px_#0D0D0D]">
        
        {/* Left Column: Headline, Audio Story & Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3">
            <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D] font-bold">
              BẢN THU TIÊU ĐIỂM
            </span>
            <span className="text-xs font-mono font-bold text-[#525049]">
              CATALOG NO. SNR-2025-01
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-[#0D0D0D] uppercase tracking-tight leading-[0.98]">
              Autumn Leaves <span className="text-[#FF3700]">on Vinyl</span>
            </h2>
            <p className="font-mono text-sm sm:text-base font-bold text-[#525049] uppercase tracking-wide">
              The Velvet Quartet — Munich Analog Sessions
            </p>
          </div>

          {/* Technical Specs Data Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono border-2 border-[#0D0D0D] bg-[#F4F3EE] p-3">
            <div>
              <span className="text-[10px] text-[#828075] block">FORMAT</span>
              <span className="font-bold text-[#0D0D0D]">Analog 2-Track</span>
            </div>
            <div>
              <span className="text-[10px] text-[#828075] block">STUDIO</span>
              <span className="font-bold text-[#0D0D0D]">Munich Tonstudio</span>
            </div>
            <div>
              <span className="text-[10px] text-[#828075] block">GENRE</span>
              <span className="font-bold text-[#FF3700]">Classic Jazz</span>
            </div>
            <div>
              <span className="text-[10px] text-[#828075] block">PRESSING</span>
              <span className="font-bold text-[#0D0D0D]">180g Virgin Vinyl</span>
            </div>
          </div>

          {/* Curatorial Quote Block */}
          <div className="border-l-4 border-[#FF3700] bg-[#FAF8F5] p-4 border border-[#0D0D0D] space-y-1.5">
            <Quote className="w-5 h-5 text-[#FF3700]" />
            <p className="text-xs sm:text-sm text-[#0D0D0D] font-medium leading-relaxed">
              "Khi cần kim chạm nhẹ xuống mặt đĩa than, tiếng nổ lách tách hòa quyện cùng dải âm kèn saxophone mộc mạc đưa thính giả trở về với không gian nhạc jazz nguyên bản của những năm 1970."
            </p>
            <span className="text-[11px] font-mono font-bold text-[#525049] block pt-1">
              — Biên tập viên âm nhạc Sonora Archives
            </span>
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                if (currentSong?.id === featuredSong.id) togglePlay();
                else playSong(featuredSong, MOCK_SONGS);
              }}
              className="neo-btn px-6 py-3 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2"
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
              className={`p-3 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] transition-all ${
                likedSongIds.includes(featuredSong.id) ? 'bg-[#FF3700] text-[#0D0D0D]' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
              }`}
              title="Lưu vào bộ sưu tập cá nhân"
            >
              <Heart className={`w-4 h-4 ${likedSongIds.includes(featuredSong.id) ? 'fill-current' : ''}`} />
            </button>

            <NavLink
              to="/album/201"
              className="neo-btn-outline px-5 py-3 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5"
            >
              <span>Xem Album</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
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
              className={`w-52 sm:w-64 lg:w-72 h-52 sm:h-64 lg:h-72 rounded-full bg-[#11100E] border-4 border-[#25221E] shadow-2xl absolute -top-4 -right-8 sm:-right-12 z-0 vinyl-grooves transition-transform duration-500 group-hover:translate-x-6 ${
                isFeaturedPlaying ? 'animate-vinyl-33' : ''
              }`}
            >
              <div className="absolute inset-0 vinyl-sheen rounded-full pointer-events-none" />
              <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-[#FF3700] overflow-hidden bg-[#FF3700] shadow-inner">
                <img
                  src={featuredSong.coverUrl}
                  alt="vinyl center label"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Album Cardboard Sleeve in Neo-Brutalist Frame */}
            <div className="w-52 sm:w-64 lg:w-72 h-52 sm:h-64 lg:h-72 border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] relative z-10 bg-[#0D0D0D] overflow-hidden">
              <img
                src={featuredSong.coverUrl}
                alt={featuredSong.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-[#0D0D0D] border-t-2 border-[#0D0D0D] p-3 text-white">
                <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-white text-[8.5px]">
                  ORIGINAL MASTER TAPE
                </span>
                <span className="font-mono text-xs text-white block mt-1 truncate">
                  The Velvet Quartet (1974 Remaster)
                </span>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* ─── 2. Continuous Stream: Swiss Typographic Tracklist Table ─────────── */}
      <section className="space-y-4">
        {/* Stream Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#0D0D0D] pb-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { key: 'all', label: 'TẤT CẢ DÒNG NHẠC' },
              { key: 'today', label: 'HÔM NAY' },
              { key: 'weekly-top', label: 'TOP TUẦN' },
              { key: 'jamendo', label: 'JAMENDO CC VAULT' },
              { key: 'jazz', label: 'JAZZ & ĐĨA THAN' },
              { key: 'indie', label: 'INDIE FOLK' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as StreamTab)}
                className={`px-3 py-1.5 text-xs font-mono font-bold tracking-wider transition-all duration-140 border-2 border-[#0D0D0D] whitespace-nowrap active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                  activeTab === tab.key
                    ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                    : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono font-bold text-[#525049] self-end sm:self-auto">
            [ {streamTracks.length} BẢN THU TUYỂN CHỌN ]
          </span>
        </div>

        {/* Table Header Row (Swiss tabular grid) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 bg-[#0D0D0D] text-[#F4F3EE] font-mono text-[10.5px] font-bold uppercase tracking-wider border-2 border-[#0D0D0D]">
          <span className="col-span-1 text-center">NO.</span>
          <span className="col-span-5">TIÊU ĐỀ & ALBUM</span>
          <span className="col-span-2">THỂ LOẠI</span>
          <span className="col-span-2 text-right">LƯỢT PHÁT</span>
          <span className="col-span-2 text-right">THỜI LƯỢNG / THAO TÁC</span>
        </div>

        {/* Track Rows in Neo-Brutalist Grid */}
        <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D]">
          {streamTracks.map((song, index) => {
            const isThisPlaying = isPlaying && currentSong?.id === song.id;
            const isLiked = likedSongIds.includes(song.id);
            const isJustAdded = addedFeedbackId === song.id;

            return (
              <div
                key={song.id}
                onClick={() => playSong(song, streamTracks)}
                className={`neo-track-row group py-3.5 px-3 sm:px-4 flex items-center justify-between gap-4 cursor-pointer select-none ${
                  currentSong?.id === song.id
                    ? 'bg-[#FFF2EE] border-l-4 border-l-[#FF3700]'
                    : 'border-l-4 border-l-transparent hover:bg-[#FAF8F2] hover:border-l-[#0D0D0D]'
                }`}
              >
                {/* Left: Index + Equalizer + Artwork + Title + Artist */}
                <div className="flex items-center gap-3 sm:gap-5 min-w-0 flex-1">
                  {/* Rank / Playing Equalizer Indicator */}
                  <div className="w-6 text-center font-mono text-xs font-bold text-[#525049] group-hover:text-[#0D0D0D] flex-shrink-0 flex items-center justify-center">
                    {isThisPlaying ? (
                      <div className="flex items-end justify-center gap-0.5 h-3.5" title="Đang phát">
                        <span className="w-1 bg-[#FF3700] animate-equalizer-1 h-3" />
                        <span className="w-1 bg-[#FF3700] animate-equalizer-2 h-2" />
                        <span className="w-1 bg-[#FF3700] animate-equalizer-3 h-3.5" />
                      </div>
                    ) : (
                      <>
                        <span className="group-hover:hidden transition-opacity duration-120">{index < 9 ? `0${index + 1}` : index + 1}</span>
                        <Play className="w-3.5 h-3.5 fill-current hidden group-hover:inline-block text-[#FF3700] transition-transform duration-120 group-hover:scale-110" />
                      </>
                    )}
                  </div>

                  {/* Thumbnail Cover */}
                  <div className="w-10 h-10 border border-[#0D0D0D] flex-shrink-0 relative overflow-hidden bg-[#0D0D0D]">
                    <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover neo-img-zoom" />
                    {isThisPlaying && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Disc className="w-4 h-4 text-[#FF3700] animate-spin-slow" />
                      </div>
                    )}
                  </div>

                  {/* Titles */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={`font-display font-bold text-sm sm:text-base truncate transition-colors duration-140 ${
                          currentSong?.id === song.id
                            ? 'text-[#FF3700]'
                            : 'text-[#0D0D0D] group-hover:text-[#FF3700]'
                        }`}
                      >
                        {song.title}
                      </p>
                      {song.isNew && (
                        <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] text-[9px] py-0 px-1 border-[#0D0D0D]">
                          MỚI
                        </span>
                      )}
                      {song.isJamendoCc && (
                        <span className="hidden sm:inline-block neo-badge bg-emerald-100 text-emerald-900 text-[9px] py-0 px-1 border-emerald-900">
                          CC-BY
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#525049] truncate mt-0.5">
                      {song.artist} <span className="text-[#828075]">•</span> <span className="text-[#0D0D0D] font-semibold">{song.album}</span>
                    </p>
                  </div>
                </div>

                {/* Center: Genre & Weekly Plays (Desktop) */}
                <div className="hidden md:flex items-center gap-8 text-xs font-mono flex-shrink-0">
                  <span className="w-28 truncate font-bold text-[#0D0D0D]">{song.genre}</span>
                  <span className="w-24 text-right text-[#525049]">
                    {song.weeklyPlays ? `${(song.weeklyPlays / 1000).toFixed(1)}k tuần` : `${(song.plays / 1000).toFixed(0)}k stream`}
                  </span>
                </div>

                {/* Right: Actions & Duration with tactile feedback */}
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(song.id);
                    }}
                    className={`p-1.5 border border-[#0D0D0D] transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 shadow-[1px_1px_0px_#0D0D0D] ${
                      isLiked ? 'bg-[#FF3700] text-[#0D0D0D]' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
                    }`}
                    title="Yêu thích"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={(e) => handleAddQueueWithFeedback(song, e)}
                    className="p-1.5 border border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 shadow-[1px_1px_0px_#0D0D0D]"
                    title="Thêm vào hàng đợi"
                  >
                    {isJustAdded ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700 stroke-[3]" />
                    ) : (
                      <ListPlus className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <span className="w-12 text-right font-mono text-xs font-bold text-[#0D0D0D]">
                    {formatTime(song.duration)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── 3. Album Showcase Gallery (Swiss Poster Grid) ──────────────────── */}
      <section className="space-y-6 pt-4 animate-reveal">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b-2 border-[#0D0D0D] pb-3">
          <div>
            <span className="text-[11px] font-mono tracking-widest uppercase text-[#525049] font-bold">
              BỘ SƯU TẬP ĐĨA THAN & ALBUM TUYỂN CHỌN
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl text-[#0D0D0D] uppercase mt-0.5">
              Những ấn phẩm phát hành tiêu biểu
            </h3>
          </div>

          <NavLink
            to="/search"
            className="neo-btn-outline px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider flex items-center gap-1 active:translate-x-0.5 active:translate-y-0.5"
          >
            <span>Duyệt toàn bộ kho đĩa</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </NavLink>
        </div>

        {/* Gallery Grid with Neo-Brutalist Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {MOCK_ALBUMS.map((album) => (
            <div
              key={album.id}
              className="neo-card p-3 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] group cursor-pointer flex flex-col justify-between"
              onClick={() => {
                const song = MOCK_SONGS.find((s) => s.albumId === album.id) || MOCK_SONGS[0];
                playSong(song, MOCK_SONGS);
              }}
            >
              {/* Square Artwork with inner border & smooth play button reveal */}
              <div className="aspect-square w-full border border-[#0D0D0D] overflow-hidden relative mb-2.5 bg-[#0D0D0D]">
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  className="w-full h-full object-cover neo-img-zoom"
                />
                <button
                  className="absolute bottom-2 right-2 w-9 h-9 bg-[#FF3700] text-[#0D0D0D] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-180 ease-out active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  title="Phát album"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>

              {/* Typography */}
              <div className="space-y-1">
                <span className="neo-badge bg-[#F4F3EE] text-[#0D0D0D] border-[#0D0D0D] text-[8.5px] py-0 px-1">
                  {album.genre} // {album.releaseYear}
                </span>
                <NavLink
                  to={`/album/${album.id}`}
                  className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors block truncate leading-tight mt-1"
                >
                  {album.title}
                </NavLink>
                <p className="text-[11px] font-mono text-[#525049] truncate">
                  {album.artist}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 4. Jamendo Creative Commons Vault Spotlight ─────────────────────── */}
      <section className="border-2 border-[#0D0D0D] bg-[#0D0D0D] text-[#F4F3EE] p-6 sm:p-8 shadow-[5px_5px_0px_#FF3700] space-y-6 animate-reveal">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-mono text-[#FF3700] uppercase tracking-wider font-bold">
              <Globe2 className="w-4 h-4 stroke-[2.5]" />
              <span>Mạng lưới Jamendo Open API & Tác giả Độc lập</span>
            </div>
            <h3 className="font-display font-black text-2xl sm:text-4xl text-white uppercase tracking-tight">
              Kho nhạc Mở & Bản quyền Tự do
            </h3>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-sans-ui">
              Tất cả các bản thu trong mục này được phát hành dưới giấy phép Creative Commons tự do chia sẻ từ các nhà sản xuất độc lập khắp năm châu.
            </p>
          </div>

          <button
            onClick={() => {
              const jamendoTracks = MOCK_SONGS.filter((s) => s.isJamendoCc);
              playSong(jamendoTracks[0], jamendoTracks);
            }}
            className="px-5 py-2.5 bg-[#FF3700] text-[#0D0D0D] border-2 border-white shadow-[2px_2px_0px_white] hover:bg-white text-xs font-mono font-bold uppercase transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center gap-2 self-start sm:self-auto"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Phát tuyển tập Jamendo</span>
          </button>
        </div>

        {/* Horizontal Jamendo Stream Cards in Neo-Brutalist Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOCK_SONGS.filter((s) => s.isJamendoCc).map((song) => (
            <div
              key={song.id}
              onClick={() => playSong(song, MOCK_SONGS)}
              className="group p-3 bg-white/5 border border-white/20 hover:border-white hover:bg-white/10 transition-all duration-140 active:scale-[0.99] cursor-pointer space-y-2.5"
            >
              <div className="aspect-[4/3] border border-white/20 overflow-hidden relative bg-black">
                <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover neo-img-zoom" />
                <span className="absolute top-2 left-2 neo-badge bg-black text-white border-white text-[9px]">
                  CC-BY 4.0
                </span>
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-white group-hover:text-[#FF3700] truncate transition-colors duration-140">
                  {song.title}
                </h4>
                <p className="text-xs font-mono text-white/60 truncate mt-0.5">
                  {song.artist} • <span>{formatTime(song.duration)}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 5. Featured Artists Profile Strip ───────────────────────────────── */}
      <section className="space-y-6 pt-4 border-t-2 border-[#0D0D0D] animate-reveal">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono tracking-widest uppercase text-[#525049] font-bold">
              NGHỆ SĨ TIÊU BIỂU TRÊN NỀN TẢNG
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl text-[#0D0D0D] uppercase mt-0.5">
              Gặp gỡ những người sáng tác
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {MOCK_ARTISTS.map((artist) => {
            const isFollowed = followedArtistIds.includes(artist.id);

            return (
              <div key={artist.id} className="neo-card p-4 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] space-y-3 text-center group cursor-pointer flex flex-col justify-between">
                <NavLink to={`/artist/${artist.id}`} className="block">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto border-2 border-[#0D0D0D] overflow-hidden relative shadow-[2px_2px_0px_#0D0D0D] group-hover:shadow-[3px_3px_0px_#FF3700] transition-all duration-140 bg-[#0D0D0D]">
                    <img src={artist.avatarUrl} alt={artist.name} className="w-full h-full object-cover neo-img-zoom" />
                  </div>
                </NavLink>

                <div>
                  <NavLink
                    to={`/artist/${artist.id}`}
                    className="font-display font-bold text-sm text-[#0D0D0D] group-hover:text-[#FF3700] block truncate transition-colors duration-140"
                  >
                    {artist.name}
                  </NavLink>
                  <p className="text-[11px] font-mono text-[#525049] mt-0.5">
                    {(artist.monthlyListeners / 1000).toFixed(0)}k monthly
                  </p>
                </div>

                <button
                  onClick={(e) => toggleFollowArtist(artist.id, e)}
                  className={`w-full py-1 text-xs font-mono font-bold uppercase transition-all duration-120 border border-[#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 ${
                    isFollowed
                      ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[1px_1px_0px_#FF3700]'
                      : 'bg-white hover:bg-[#0D0D0D] hover:text-[#F4F3EE] text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D]'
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
