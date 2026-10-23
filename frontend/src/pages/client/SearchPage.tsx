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

  // Sync state if URL query changes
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

  // Icon mapping for moods
  const renderMoodIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon':
        return <Moon className="w-5 h-5" />;
      case 'Brain':
        return <Brain className="w-5 h-5" />;
      case 'Coffee':
        return <Coffee className="w-5 h-5" />;
      default:
        return <Disc className="w-5 h-5" />;
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-8 space-y-8">
      
      {/* ─── Search Input Bar & Real-time Filter Tabs ────────────────────────── */}
      <div className="space-y-4">
        <div className="relative max-w-2xl">
          <Search className="w-5 h-5 text-[#8C877D] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Bạn muốn tìm bài hát, album hay nghệ sĩ nào?"
            className="w-full bg-white border border-[#DDD6C8] hover:border-[#BFB6A4] focus:border-[#1A1815] rounded-2xl pl-12 pr-12 py-3.5 text-[15px] text-[#1A1815] placeholder:text-[#9B958A] focus:outline-none focus:ring-2 focus:ring-[#1A1815]/10 shadow-sm transition-all"
            autoFocus
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-neutral-200 text-[#8C877D]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Selected Filter Badges */}
        {(selectedGenre || selectedMood) && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[12px] text-[#7C766C]">Đang lọc theo:</span>
            {selectedGenre && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1815] text-[#F5F2EB] text-[12px] font-medium">
                <span>Thể loại: {selectedGenre}</span>
                <button onClick={() => setSelectedGenre(null)}>
                  <X className="w-3 h-3 hover:text-red-400" />
                </button>
              </span>
            )}
            {selectedMood && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C25E38] text-white text-[12px] font-medium">
                <span>Tâm trạng: {selectedMood}</span>
                <button onClick={() => setSelectedMood(null)}>
                  <X className="w-3 h-3 hover:text-white/80" />
                </button>
              </span>
            )}
            <button
              onClick={handleClear}
              className="text-[12px] text-[#8C877D] hover:underline hover:text-[#1A1815] ml-2"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}

        {/* Filter Tabs when search query is active */}
        {!isBrowsingMode && (
          <div className="flex items-center gap-2 border-b border-[#EAE5DA] pb-3 text-[13.5px]">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeTab === 'all'
                  ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold'
                  : 'text-[#655F54] hover:bg-[#EAE5DA]'
              }`}
            >
              Tất cả kết quả ({filteredResults.songs.length + filteredResults.albums.length + filteredResults.artists.length})
            </button>
            <button
              onClick={() => setActiveTab('songs')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeTab === 'songs'
                  ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold'
                  : 'text-[#655F54] hover:bg-[#EAE5DA]'
              }`}
            >
              Bài hát ({filteredResults.songs.length})
            </button>
            <button
              onClick={() => setActiveTab('albums')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeTab === 'albums'
                  ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold'
                  : 'text-[#655F54] hover:bg-[#EAE5DA]'
              }`}
            >
              Album ({filteredResults.albums.length})
            </button>
            <button
              onClick={() => setActiveTab('artists')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeTab === 'artists'
                  ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold'
                  : 'text-[#655F54] hover:bg-[#EAE5DA]'
              }`}
            >
              Nghệ sĩ ({filteredResults.artists.length})
            </button>
          </div>
        )}
      </div>

      {/* ─── MODE A: Search Results View ────────────────────────────────────── */}
      {!isBrowsingMode ? (
        <div className="space-y-10">
          
          {/* Top Result Card (if any artist or song matches strongly) */}
          {activeTab === 'all' && filteredResults.songs.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Best Match Spotlight */}
              <div className="lg:col-span-4 space-y-2">
                <span className="text-[12px] font-mono uppercase tracking-wider text-[#8C877D] font-semibold">
                  Kết quả hàng đầu
                </span>
                <div
                  onClick={() => playSong(filteredResults.songs[0], filteredResults.songs)}
                  className="p-6 rounded-2xl bg-white border border-[#DDD6C8] hover:border-[#1A1815]/30 shadow-xs hover:shadow-md transition-all cursor-pointer group space-y-4"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#E0DACE] relative shadow-sm">
                    <img
                      src={filteredResults.songs[0].coverUrl}
                      alt={filteredResults.songs[0].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-6 h-6 text-white fill-current ml-0.5" />
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif-display font-bold text-xl text-[#1A1815] group-hover:text-[#C25E38] transition-colors leading-snug">
                      {filteredResults.songs[0].title}
                    </h3>
                    <p className="text-[13.5px] text-[#655F54] mt-1">
                      {filteredResults.songs[0].artist} • <span className="font-mono text-xs">{filteredResults.songs[0].genre}</span>
                    </p>
                  </div>

                  <span className="inline-block px-2.5 py-1 rounded-md bg-[#FAF7F0] border border-[#EAE5DA] text-[11px] font-mono text-[#8C877D]">
                    Tác phẩm đơn • {formatTime(filteredResults.songs[0].duration)}
                  </span>
                </div>
              </div>

              {/* Quick Songs List (4 tracks) */}
              <div className="lg:col-span-8 space-y-2">
                <span className="text-[12px] font-mono uppercase tracking-wider text-[#8C877D] font-semibold">
                  Bài hát liên quan ({filteredResults.songs.length})
                </span>
                <div className="space-y-1.5 bg-white/70 p-2 rounded-2xl border border-[#DDD6C8]">
                  {filteredResults.songs.slice(0, 4).map((song) => (
                    <div
                      key={song.id}
                      onClick={() => playSong(song, filteredResults.songs)}
                      className="p-2.5 rounded-xl hover:bg-[#F3EFE6] transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E0DACE] flex-shrink-0 relative">
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-medium text-[#1A1815] truncate group-hover:text-[#C25E38] transition-colors">
                            {song.title}
                          </p>
                          <p className="text-[12px] text-[#7C766C] truncate">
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
                          className={`p-1.5 rounded-full hover:bg-[#EAE5DA] transition-colors ${
                            likedSongIds.includes(song.id) ? 'text-[#C25E38]' : 'text-[#8C877D]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${likedSongIds.includes(song.id) ? 'fill-current' : ''}`} />
                        </button>
                        <span className="text-[11.5px] font-mono text-[#8C877D]">
                          {formatTime(song.duration)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Full Songs Table if tab is 'songs' or full list */}
          {(activeTab === 'songs' || (activeTab === 'all' && filteredResults.songs.length > 4)) && (
            <div className="space-y-3">
              <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
                Tất cả bài hát tìm thấy
              </h3>
              <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA]">
                {filteredResults.songs.map((song, idx) => (
                  <div
                    key={song.id}
                    onClick={() => playSong(song, filteredResults.songs)}
                    className="p-3.5 hover:bg-[#FAF7F0] transition-colors flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-[#8C877D] w-5 text-center">
                        {idx + 1}
                      </span>
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-10 h-10 rounded-lg object-cover border border-[#E0DACE]"
                      />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[#1A1815] truncate group-hover:text-[#C25E38] transition-colors">
                          {song.title}
                        </p>
                        <p className="text-[12px] text-[#7C766C] truncate">
                          {song.artist} • <span className="italic">{song.album}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => handleAddQueue(song, e)}
                        className="p-1.5 rounded-full hover:bg-[#EAE5DA] text-[#8C877D] hover:text-[#1A1815] transition-colors"
                        title="Thêm vào hàng đợi"
                      >
                        {addedFeedbackId === song.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <ListPlus className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLikeSong(song.id);
                        }}
                        className={`p-1.5 rounded-full hover:bg-[#EAE5DA] transition-colors ${
                          likedSongIds.includes(song.id) ? 'text-[#C25E38]' : 'text-[#8C877D]'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${likedSongIds.includes(song.id) ? 'fill-current' : ''}`} />
                      </button>
                      <span className="text-[12px] font-mono text-[#8C877D] w-12 text-right">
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
            <div className="space-y-4">
              <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
                Album ({filteredResults.albums.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredResults.albums.map((album) => (
                  <div
                    key={album.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#DDD6C8] hover:border-[#1A1815]/30 hover:shadow-md transition-all group cursor-pointer"
                  >
                    <div className="aspect-square rounded-xl overflow-hidden border border-[#E0DACE] relative mb-3">
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                      />
                    </div>
                    <h4 className="font-medium text-[13.5px] text-[#1A1815] truncate group-hover:text-[#C25E38] transition-colors">
                      {album.title}
                    </h4>
                    <p className="text-[12px] text-[#7C766C] truncate mt-0.5">
                      {album.artist} • {album.releaseYear}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Artists Results */}
          {(activeTab === 'all' || activeTab === 'artists') && filteredResults.artists.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
                Nghệ sĩ ({filteredResults.artists.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {filteredResults.artists.map((artist) => (
                  <div
                    key={artist.id}
                    className="p-4 rounded-2xl bg-white border border-[#DDD6C8] hover:border-[#1A1815]/30 hover:shadow-md transition-all text-center group cursor-pointer"
                  >
                    <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-3 border-2 border-[#DDD6C8] group-hover:border-[#1A1815] transition-colors">
                      <img
                        src={artist.avatarUrl}
                        alt={artist.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <h4 className="font-medium text-[14px] text-[#1A1815] truncate">
                      {artist.name}
                    </h4>
                    <p className="text-[11.5px] text-[#8C877D] mt-0.5">
                      {artist.monthlyListeners.toLocaleString()} người nghe hàng tháng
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
              <div className="p-12 text-center bg-white/60 border border-dashed border-[#DDD6C8] rounded-3xl space-y-3">
                <Music className="w-10 h-10 text-[#8C877D] mx-auto stroke-[1.5]" />
                <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
                  Không tìm thấy kết quả nào phù hợp với "{query}"
                </h3>
                <p className="text-[13px] text-[#7C766C] max-w-md mx-auto">
                  Hãy thử kiểm tra lại chính tả hoặc tìm theo thể loại đĩa than, phong cách acoustic hoặc tên album.
                </p>
                <button
                  onClick={handleClear}
                  className="px-5 py-2 rounded-full bg-[#1A1815] text-[#F5F2EB] text-[13px] font-medium hover:bg-[#322F2A] transition-colors mt-2"
                >
                  Khám phá toàn bộ danh mục
                </button>
              </div>
            )}

        </div>
      ) : (
        /* ─── MODE B: Category Browsing (Genres & Moods) ────────────────────── */
        <div className="space-y-12">
          
          {/* Section 1: Thể loại (Genres) with distinct editorial palettes */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif-display font-bold text-2xl text-[#1A1815]">
                  Duyệt theo Thể loại (Genres)
                </h2>
                <p className="text-[13px] text-[#7C766C]">
                  Khám phá kho lưu trữ âm thanh phân loại theo tinh thần và phối khí
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {MOCK_GENRES.map((genre) => (
                <div
                  key={genre.id}
                  onClick={() => setSelectedGenre(genre.name)}
                  className={`group relative rounded-2xl p-5 border border-[#DDD6C8] hover:border-[#1A1815]/40 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden bg-gradient-to-br ${genre.bgGradient} min-h-[140px] flex flex-col justify-between`}
                >
                  {/* Subtle cover preview peaking out */}
                  <div className="absolute -bottom-4 -right-4 w-28 h-28 rounded-xl overflow-hidden shadow-md rotate-12 group-hover:rotate-6 group-hover:scale-105 transition-all opacity-85">
                    <img
                      src={genre.coverUrl}
                      alt={genre.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="relative z-10 max-w-[70%]">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#1A1815]/70 font-semibold">
                      {genre.trackCount.toLocaleString()} tác phẩm
                    </span>
                    <h3 className="font-serif-display font-bold text-xl text-[#1A1815] group-hover:text-[#C25E38] transition-colors mt-1">
                      {genre.name}
                    </h3>
                    <p className="text-[12px] text-[#4A453C] mt-1 line-clamp-2 leading-relaxed">
                      {genre.description}
                    </p>
                  </div>

                  <div className="relative z-10 pt-2">
                    <span className="text-[11.5px] font-medium text-[#1A1815] group-hover:underline flex items-center gap-1">
                      Xem danh sách track →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: Tâm trạng & Bầu không khí (Moods & Ambience) */}
          <section className="space-y-4">
            <div>
              <h2 className="font-serif-display font-bold text-2xl text-[#1A1815]">
                Duyệt theo Tâm trạng & Hoàn cảnh nghe (Moods)
              </h2>
              <p className="text-[13px] text-[#7C766C]">
                Âm nhạc đồng điệu cùng từng khoảnh khắc trong ngày
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MOCK_MOODS.map((mood) => (
                <div
                  key={mood.id}
                  onClick={() => setSelectedMood(mood.name)}
                  className="p-5 rounded-2xl bg-white/70 hover:bg-white border border-[#DDD6C8] hover:border-[#1A1815]/30 hover:shadow-md transition-all cursor-pointer space-y-3 group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: mood.accentColor }}
                  >
                    {renderMoodIcon(mood.iconName)}
                  </div>

                  <div>
                    <h3 className="font-serif-display font-bold text-base text-[#1A1815] group-hover:text-[#C25E38] transition-colors">
                      {mood.name}
                    </h3>
                    <p className="text-[12px] text-[#7C766C] mt-1 leading-relaxed">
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
