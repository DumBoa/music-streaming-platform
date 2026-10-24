import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  Play,
  Heart,
  ListPlus,
  Music,
  Coffee,
  Moon,
  Brain,
  Disc,
  Check
} from 'lucide-react';
import {
  MOCK_SONGS,
  MOCK_ALBUMS,
  MOCK_ARTISTS,
  MOCK_GENRES,
  MOCK_MOODS,
  type Song
} from '../../data/mockMusicData';
import { usePlayerStore } from '../../store/usePlayerStore';

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

type FilterTab = 'all' | 'songs' | 'albums' | 'artists';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState<number | null>(null);

  const {
    playSong,
    addToQueue,
    likedSongIds,
    toggleLikeSong
  } = usePlayerStore();

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== query) {
      setQuery(q);
    }
  }, [searchParams]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setSelectedGenre(null);
    setSelectedMood(null);
    if (val.trim()) {
      setSearchParams({ q: val.trim() });
    } else {
      setSearchParams({});
    }
  };

  const handleClear = () => {
    setQuery('');
    setSelectedGenre(null);
    setSelectedMood(null);
    setSearchParams({});
  };

  const handleAddQueue = (song: Song, e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(song);
    setAddedFeedbackId(song.id);
    setTimeout(() => setAddedFeedbackId(null), 1800);
  };

  // Filter logic
  const filteredResults = useMemo(() => {
    const q = query.toLowerCase().trim();

    let songs = MOCK_SONGS;
    let albums = MOCK_ALBUMS;
    let artists = MOCK_ARTISTS;

    if (selectedGenre) {
      songs = songs.filter((s) => s.genre.toLowerCase().includes(selectedGenre.toLowerCase()));
      albums = albums.filter((a) => a.genre.toLowerCase().includes(selectedGenre.toLowerCase()));
    }

    if (selectedMood) {
      songs = songs.filter((s) => s.mood.toLowerCase().includes(selectedMood.toLowerCase()));
    }

    if (q) {
      songs = songs.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q) ||
          s.genre.toLowerCase().includes(q)
      );

      albums = albums.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.artist.toLowerCase().includes(q) ||
          a.genre.toLowerCase().includes(q)
      );

      artists = artists.filter(
        (ar) =>
          ar.name.toLowerCase().includes(q) ||
          ar.genres.some((g) => g.toLowerCase().includes(q))
      );
    }

    return { songs, albums, artists };
  }, [query, selectedGenre, selectedMood]);

  const isBrowsingMode = !query && !selectedGenre && !selectedMood;

  const renderMoodIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon':
        return <Moon className="w-5 h-5 stroke-[2.2]" />;
      case 'Brain':
        return <Brain className="w-5 h-5 stroke-[2.2]" />;
      case 'Coffee':
        return <Coffee className="w-5 h-5 stroke-[2.2]" />;
      default:
        return <Disc className="w-5 h-5 stroke-[2.2]" />;
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-8 space-y-8 select-none">
      
      {/* ─── Search Input Bar & Real-time Filter Tabs ────────────────────────── */}
      <div className="space-y-4">
        <div>
          <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE] mb-2 block w-fit">
            TÌM KIẾM TRUY CẬP TRỰC TIẾP
          </span>
          <div className="relative max-w-3xl">
            <Search className="w-5 h-5 text-[#0D0D0D] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Nhập tên bài hát, album, nghệ sĩ hoặc mã catalog..."
              className="w-full bg-white border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] focus:shadow-[4px_4px_0px_#FF3700] pl-12 pr-12 py-3.5 text-sm sm:text-base font-mono font-medium text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none transition-all"
              autoFocus
            />
            {query && (
              <button
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 border border-[#0D0D0D] bg-[#F4F3EE] hover:bg-[#FF3700] text-[#0D0D0D] active:scale-90 transition-all duration-120"
                title="Xóa tìm kiếm"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Selected Filter Badges */}
        {(selectedGenre || selectedMood) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs animate-reveal">
            <span className="font-bold text-[#525049]">ĐANG LỌC:</span>
            {selectedGenre && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0D0D0D] text-[#F4F3EE] border border-[#0D0D0D] shadow-[1px_1px_0px_#FF3700]">
                <span>THỂ LOẠI: {selectedGenre}</span>
                <button onClick={() => setSelectedGenre(null)} className="hover:text-[#FF3700] active:scale-90 transition-transform">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedMood && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FF3700] text-[#0D0D0D] border border-[#0D0D0D] font-bold shadow-[1px_1px_0px_#0D0D0D]">
                <span>TÂM TRẠNG: {selectedMood}</span>
                <button onClick={() => setSelectedMood(null)} className="hover:text-white active:scale-90 transition-transform">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            <button
              onClick={handleClear}
              className="underline text-[#0D0D0D] hover:text-[#FF3700] ml-2 font-bold active:translate-x-0.5 transition-all"
            >
              [ Xóa toàn bộ ]
            </button>
          </div>
        )}

        {/* Filter Tabs when search query is active */}
        {!isBrowsingMode && (
          <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#0D0D0D] pb-3 text-xs font-mono font-bold animate-reveal">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                activeTab === 'all'
                  ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                  : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
              }`}
            >
              TẤT CẢ ({filteredResults.songs.length + filteredResults.albums.length + filteredResults.artists.length})
            </button>
            <button
              onClick={() => setActiveTab('songs')}
              className={`px-3 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                activeTab === 'songs'
                  ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                  : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
              }`}
            >
              BÀI HÁT ({filteredResults.songs.length})
            </button>
            <button
              onClick={() => setActiveTab('albums')}
              className={`px-3 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                activeTab === 'albums'
                  ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                  : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
              }`}
            >
              ALBUM ({filteredResults.albums.length})
            </button>
            <button
              onClick={() => setActiveTab('artists')}
              className={`px-3 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                activeTab === 'artists'
                  ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                  : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
              }`}
            >
              NGHỆ SĨ ({filteredResults.artists.length})
            </button>
          </div>
        )}
      </div>

      {/* ─── MODE A: Search Results View ────────────────────────────────────── */}
      {!isBrowsingMode ? (
        <div className="space-y-10">
          
          {/* Top Result Card & Quick Matches */}
          {activeTab === 'all' && filteredResults.songs.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Best Match Spotlight */}
              <div className="lg:col-span-4 space-y-2">
                <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">
                  KẾT QUẢ HÀNG ĐẦU
                </span>
                <div
                  onClick={() => playSong(filteredResults.songs[0], filteredResults.songs)}
                  className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] hover:shadow-[5px_5px_0px_#FF3700] transition-all cursor-pointer group space-y-4"
                >
                  <div className="w-20 h-20 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] relative overflow-hidden bg-[#0D0D0D]">
                    <img
                      src={filteredResults.songs[0].coverUrl}
                      alt={filteredResults.songs[0].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-6 h-6 text-[#FF3700] fill-current ml-0.5" />
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-black text-xl text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors uppercase leading-snug">
                      {filteredResults.songs[0].title}
                    </h3>
                    <p className="font-mono text-xs text-[#525049] mt-1">
                      {filteredResults.songs[0].artist} • <span className="text-[#0D0D0D] font-bold">{filteredResults.songs[0].genre}</span>
                    </p>
                  </div>

                  <span className="inline-block neo-badge bg-[#F4F3EE] text-[#0D0D0D]">
                    MASTER • {formatTime(filteredResults.songs[0].duration)}
                  </span>
                </div>
              </div>

              {/* Quick Songs List (4 tracks) */}
              <div className="lg:col-span-8 space-y-2">
                <span className="neo-badge bg-[#F4F3EE] text-[#0D0D0D]">
                  BÀI HÁT LIÊN QUAN ({filteredResults.songs.length})
                </span>
                <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D]">
                  {filteredResults.songs.slice(0, 4).map((song) => (
                    <div
                      key={song.id}
                      onClick={() => playSong(song, filteredResults.songs)}
                      className="neo-track-row p-3 hover:bg-[#FAF8F2] flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 border border-[#0D0D0D] flex-shrink-0 relative overflow-hidden bg-[#0D0D0D]">
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="w-full h-full object-cover neo-img-zoom"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] truncate group-hover:text-[#FF3700] transition-colors duration-140">
                            {song.title}
                          </p>
                          <p className="font-mono text-[11px] text-[#525049] truncate">
                            {song.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLikeSong(song.id);
                          }}
                          className={`p-1.5 border border-[#0D0D0D] transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 shadow-[1px_1px_0px_#0D0D0D] ${
                            likedSongIds.includes(song.id) ? 'bg-[#FF3700] text-[#0D0D0D]' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${likedSongIds.includes(song.id) ? 'fill-current' : ''}`} />
                        </button>
                        <span className="font-mono text-xs font-bold text-[#0D0D0D]">
                          {formatTime(song.duration)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Full Songs Table */}
          {(activeTab === 'songs' || (activeTab === 'all' && filteredResults.songs.length > 4)) && (
            <div className="space-y-3 animate-reveal">
              <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight">
                Tất cả bản thu tìm thấy
              </h3>
              <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D]">
                {filteredResults.songs.map((song, idx) => (
                  <div
                    key={song.id}
                    onClick={() => playSong(song, filteredResults.songs)}
                    className="neo-track-row p-3 sm:p-3.5 hover:bg-[#FAF8F2] flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#525049] w-6 text-center">
                        {idx + 1}
                      </span>
                      <div className="w-10 h-10 border border-[#0D0D0D] flex-shrink-0 overflow-hidden bg-[#0D0D0D]">
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-full h-full object-cover neo-img-zoom"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] truncate group-hover:text-[#FF3700] transition-colors duration-140">
                          {song.title}
                        </p>
                        <p className="font-mono text-xs text-[#525049] truncate">
                          {song.artist} • <span className="font-bold text-[#0D0D0D]">{song.album}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        onClick={(e) => handleAddQueue(song, e)}
                        className="p-1.5 border border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 shadow-[1px_1px_0px_#0D0D0D]"
                        title="Thêm vào hàng đợi"
                      >
                        {addedFeedbackId === song.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700 stroke-[3]" />
                        ) : (
                          <ListPlus className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLikeSong(song.id);
                        }}
                        className={`p-1.5 border border-[#0D0D0D] transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 shadow-[1px_1px_0px_#0D0D0D] ${
                          likedSongIds.includes(song.id) ? 'bg-[#FF3700] text-[#0D0D0D]' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${likedSongIds.includes(song.id) ? 'fill-current' : ''}`} />
                      </button>
                      <span className="font-mono text-xs font-bold text-[#0D0D0D] w-12 text-right">
                        {formatTime(song.duration)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums Results */}
          {(activeTab === 'all' || activeTab === 'albums') && filteredResults.albums.length > 0 && (
            <div className="space-y-4 animate-reveal">
              <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight">
                Album ({filteredResults.albums.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredResults.albums.map((album) => (
                  <div
                    key={album.id}
                    className="neo-card p-3.5 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] group cursor-pointer"
                  >
                    <div className="aspect-square border border-[#0D0D0D] overflow-hidden relative mb-3 bg-[#0D0D0D]">
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        className="w-full h-full object-cover neo-img-zoom"
                      />
                    </div>
                    <h4 className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] truncate group-hover:text-[#FF3700] transition-colors duration-140">
                      {album.title}
                    </h4>
                    <p className="font-mono text-xs text-[#525049] truncate mt-0.5">
                      {album.artist} • {album.releaseYear}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Artists Results */}
          {(activeTab === 'all' || activeTab === 'artists') && filteredResults.artists.length > 0 && (
            <div className="space-y-4 animate-reveal">
              <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight">
                Nghệ sĩ ({filteredResults.artists.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {filteredResults.artists.map((artist) => (
                  <div
                    key={artist.id}
                    className="neo-card p-4 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] text-center group cursor-pointer"
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] group-hover:shadow-[3px_3px_0px_#FF3700] transition-all duration-140 bg-[#0D0D0D] overflow-hidden">
                      <img
                        src={artist.avatarUrl}
                        alt={artist.name}
                        className="w-full h-full object-cover neo-img-zoom"
                      />
                    </div>
                    <h4 className="font-display font-bold text-sm text-[#0D0D0D] truncate group-hover:text-[#FF3700] transition-colors duration-140">
                      {artist.name}
                    </h4>
                    <p className="font-mono text-[11px] text-[#525049] mt-0.5">
                      {artist.monthlyListeners.toLocaleString()} monthly
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredResults.songs.length === 0 &&
            filteredResults.albums.length === 0 &&
            filteredResults.artists.length === 0 && (
              <div className="p-12 text-center bg-white border-2 border-dashed border-[#0D0D0D] space-y-3">
                <Music className="w-10 h-10 text-[#828075] mx-auto stroke-[1.5]" />
                <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase">
                  Không tìm thấy kết quả phù hợp với "{query}"
                </h3>
                <p className="text-xs font-mono text-[#525049] max-w-md mx-auto">
                  Hãy thử kiểm tra lại chính tả hoặc tìm theo thể loại đĩa than, phong cách acoustic hoặc tên album.
                </p>
                <button
                  onClick={handleClear}
                  className="neo-btn px-5 py-2 text-xs uppercase font-mono font-bold mt-2"
                >
                  Khám phá toàn bộ kho
                </button>
              </div>
            )}

        </div>
      ) : (
        /* ─── MODE B: Category Browsing (Genres & Moods) ────────────────────── */
        <div className="space-y-12 animate-reveal">
          
          {/* Section 1: Thể loại (Genres) in Swiss Poster Cards */}
          <section className="space-y-4">
            <div className="border-b-2 border-[#0D0D0D] pb-3">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#0D0D0D] uppercase tracking-tight">
                Duyệt theo Thể loại // Audio Genres
              </h2>
              <p className="font-mono text-xs text-[#525049]">
                Khám phá kho lưu trữ âm thanh phân loại theo tinh thần và phối khí
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {MOCK_GENRES.map((genre) => (
                <div
                  key={genre.id}
                  onClick={() => setSelectedGenre(genre.name)}
                  className="neo-card p-5 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] hover:shadow-[4px_4px_0px_#FF3700] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-140 cursor-pointer bg-white relative overflow-hidden flex flex-col justify-between min-h-[150px] group"
                >
                  {/* Subtle cover preview peaking out with border */}
                  <div className="absolute -bottom-4 -right-4 w-28 h-28 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-200 bg-[#0D0D0D] overflow-hidden">
                    <img
                      src={genre.coverUrl}
                      alt={genre.name}
                      className="w-full h-full object-cover neo-img-zoom"
                    />
                  </div>

                  <div className="relative z-10 max-w-[70%] space-y-1">
                    <span className="neo-badge bg-[#F4F3EE] text-[#0D0D0D] text-[9.5px]">
                      {genre.trackCount.toLocaleString()} BẢN THU
                    </span>
                    <h3 className="font-display font-black text-xl text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140 uppercase leading-tight pt-1">
                      {genre.name}
                    </h3>
                    <p className="text-xs text-[#525049] line-clamp-2 leading-relaxed font-sans-ui">
                      {genre.description}
                    </p>
                  </div>

                  <div className="relative z-10 pt-3">
                    <span className="text-xs font-mono font-bold text-[#0D0D0D] group-hover:text-[#FF3700] flex items-center gap-1 uppercase transition-colors duration-140">
                      [ Xem danh mục track → ]
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: Tâm trạng & Bầu không khí (Moods & Ambience) */}
          <section className="space-y-4">
            <div className="border-b-2 border-[#0D0D0D] pb-3">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#0D0D0D] uppercase tracking-tight">
                Duyệt theo Tâm trạng & Hoàn cảnh nghe // Moods
              </h2>
              <p className="font-mono text-xs text-[#525049]">
                Âm nhạc đồng điệu cùng từng khoảnh khắc trong ngày
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MOCK_MOODS.map((mood) => (
                <div
                  key={mood.id}
                  onClick={() => setSelectedMood(mood.name)}
                  className="neo-card p-5 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] hover:shadow-[4px_4px_0px_#FF3700] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-140 cursor-pointer space-y-3 group bg-white"
                >
                  <div
                    className="w-10 h-10 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-[#0D0D0D] group-hover:scale-105 transition-transform duration-140"
                    style={{ backgroundColor: mood.accentColor }}
                  >
                    {renderMoodIcon(mood.iconName)}
                  </div>

                  <div>
                    <h3 className="font-display font-black text-base text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140 uppercase">
                      {mood.name}
                    </h3>
                    <p className="text-xs text-[#525049] mt-1 leading-relaxed font-sans-ui">
                      {mood.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      )}

    </div>
  );
};
