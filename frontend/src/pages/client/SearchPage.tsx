import React, { useState, useMemo, useEffect } from 'react';
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  Play,
  Heart,
  ListPlus,
  Check,
  RotateCcw,
  Disc3,
  Plus,
} from 'lucide-react';
import { type Song } from '../../data/mockMusicData';
import {
  musicApi,
  type ApiAlbum,
  type ApiArtist,
  type ApiCategory,
  type ApiTrack,
} from '../../api/musicApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import { formatTime, toSong } from '../../utils/musicMapper';
import { Pagination, usePagination } from '../../components/common/Pagination';

type FilterTab = 'all' | 'vpop' | 'jamendo' | 'db' | 'albums' | 'artists';

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [selectedMoodId, setSelectedMoodId] = useState<number | null>(null);
  const [onlyInstrumental, setOnlyInstrumental] = useState(false);
  const [page, setPage] = useState(0);

  const [dbTracks, setDbTracks] = useState<ApiTrack[]>([]);
  const [liveVnTracks, setLiveVnTracks] = useState<ApiTrack[]>([]);
  const [liveJamendoTracks, setLiveJamendoTracks] = useState<ApiTrack[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [artists, setArtists] = useState<ApiArtist[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [addedFeedbackId, setAddedFeedbackId] = useState<number | null>(null);

  const { currentSong, isPlaying, playSong, addToQueue, likedSongIds, toggleLikeTrack } = usePlayerStore();

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
  }, [searchParams]);

  useEffect(() => {
    setPage(0);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      musicApi
        .search(
          {
            q: query.trim() || undefined,
            genreId: selectedGenreId || undefined,
            moodId: selectedMoodId || undefined,
            page: 0,
          },
          controller.signal
        )
        .then((res) => {
          setDbTracks(res.tracks || []);
          setLiveVnTracks(res.liveVnTracks || []);
          setLiveJamendoTracks(res.liveJamendoTracks || []);
          setAlbums(res.albums || []);
          setArtists(res.artists || []);
          setCategories(res.categories || []);
        })
        .catch((err) => {
          if (controller.signal.aborted || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
            return;
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedGenreId, selectedMoodId]);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await musicApi.search({
        q: query.trim() || undefined,
        genreId: selectedGenreId || undefined,
        moodId: selectedMoodId || undefined,
        page: nextPage,
      });
      setLiveVnTracks((prev) => [...prev, ...(res.liveVnTracks || [])]);
      setLiveJamendoTracks((prev) => [...prev, ...(res.liveJamendoTracks || [])]);
      setPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  };

  const genres = useMemo(() => categories.filter((c) => c.type === 'GENRE'), [categories]);
  const moods = useMemo(() => categories.filter((c) => c.type === 'MOOD'), [categories]);

  const allMergedTracks = useMemo(() => {
    const seen = new Set<string>();
    const out: ApiTrack[] = [];
    for (const t of [...dbTracks, ...liveVnTracks, ...liveJamendoTracks]) {
      const key = t.catalogCode || `ID-${t.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(t);
      }
    }
    return out;
  }, [dbTracks, liveVnTracks, liveJamendoTracks]);

  const displayedRawTracks = useMemo(() => {
    let base: ApiTrack[] = allMergedTracks;
    if (activeTab === 'vpop') base = liveVnTracks;
    else if (activeTab === 'jamendo') base = liveJamendoTracks;
    else if (activeTab === 'db') base = dbTracks;
    return onlyInstrumental ? base.filter((t) => t.isInstrumental) : base;
  }, [activeTab, allMergedTracks, liveVnTracks, liveJamendoTracks, dbTracks, onlyInstrumental]);

  const displayedSongs = useMemo(() => displayedRawTracks.map(toSong), [displayedRawTracks]);
  const tracksPager = usePagination(
    displayedRawTracks,
    12,
    `${query}|${activeTab}|${selectedGenreId}|${selectedMoodId}|${onlyInstrumental}`
  );
  const albumsPager = usePagination(albums, 8, `${query}|${activeTab}`);
  const artistsPager = usePagination(artists, 8, `${query}|${activeTab}`);

  const handleOpenTrackDetail = async (t: ApiTrack, e: React.MouseEvent) => {
    e.stopPropagation();
    if (t.id > 0) {
      navigate(`/track/${t.id}`);
      return;
    }
    try {
      const saved = await musicApi.ensureTrack(t);
      navigate(`/track/${saved.id}`);
    } catch {
      // ignore
    }
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim()) setSearchParams({ q: val.trim() });
    else setSearchParams({});
  };

  const handleReset = () => {
    setQuery('');
    setSelectedGenreId(null);
    setSelectedMoodId(null);
    setOnlyInstrumental(false);
    setSearchParams({});
  };

  const handleAddQueue = (song: Song, e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(song);
    setAddedFeedbackId(song.id);
    setTimeout(() => setAddedFeedbackId(null), 1600);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-7 select-none">
      {/* Header & Search Box */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
              Khám phá &amp; Tìm kiếm
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
              Tra cứu bài hát, nghệ sĩ, album theo thể loại và tâm trạng
            </p>
          </div>
          {(query || selectedGenreId || selectedMoodId || onlyInstrumental) && (
            <button
              onClick={handleReset}
              className="streaming-btn-secondary px-3.5 py-2 text-xs self-start cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại bộ lọc</span>
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex items-center flex-1 max-w-2xl">
            <Search className="w-4 h-4 text-[var(--ink-subtle)] absolute left-3.5 pointer-events-none" />
            <input
              id="archive-hero-search-input"
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Nhập tên bài hát, ca sĩ (VD: Sơn Tùng, Hoàng Dũng, Vũ...) hoặc thể loại..."
              className="w-full rounded-md bg-[var(--canvas-card)] border border-[var(--border-ink)] focus:border-[#FF5733] focus:ring-2 focus:ring-[#FF5733]/20 pl-10 pr-10 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none transition-all"
            />
            {query && (
              <button
                onClick={() => handleQueryChange('')}
                className="absolute right-3 p-1 rounded hover:bg-[var(--canvas-hover)] text-[var(--ink-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {['Sơn Tùng M-TP', 'Hoàng Dũng', 'Đen Vâu', 'Vũ.', 'Lo-Fi'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => handleQueryChange(suggestion)}
                className="px-2.5 py-1.5 rounded-md bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[#FF6B4A] hover:border-[#FF5733]/40 transition-colors cursor-pointer"
              >
                #{suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Genres & Moods */}
      <div className="space-y-4">
        {genres.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="font-display font-bold text-base text-[var(--ink)]">Thể loại âm nhạc</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {genres.map((g) => {
                const active = selectedGenreId === g.id;
                const accent = g.accentColor || '#FF5733';
                return (
                  <button
                    key={g.id}
                    onClick={() => setSelectedGenreId(active ? null : g.id)}
                    className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#FF5733] bg-[#FF5733]/12'
                        : 'border-[var(--border-hairline)] bg-[var(--canvas-card)] hover:bg-[var(--canvas-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-sm inline-block"
                        style={{ backgroundColor: accent }}
                      />
                      <Disc3 className="w-3.5 h-3.5 text-[var(--ink-subtle)]" />
                    </div>
                    <p className="font-display font-bold text-sm text-[var(--ink)]">
                      {g.vietnameseName}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5 line-clamp-1">
                      {g.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--ink-subtle)] mr-1">Tâm trạng:</span>
          {moods.map((m) => {
            const active = selectedMoodId === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMoodId(active ? null : m.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#FF5733] text-white'
                    : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {m.vietnameseName}
              </button>
            );
          })}

          <button
            onClick={() => setOnlyInstrumental(!onlyInstrumental)}
            className={`ml-auto px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              onlyInstrumental
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {onlyInstrumental ? '✓ Chỉ nhạc không lời' : 'Nhạc không lời'}
          </button>
        </div>
      </div>

      {/* Result Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold border-b border-[var(--border-hairline)] pb-3">
        {[
          { key: 'all', label: `Tất cả (${allMergedTracks.length})` },
          { key: 'vpop', label: `Nhạc Việt (${liveVnTracks.length})` },
          { key: 'jamendo', label: `Jamendo Full (${liveJamendoTracks.length})` },
          { key: 'db', label: `Studio (${dbTracks.length})` },
          { key: 'albums', label: `Album (${albums.length})` },
          { key: 'artists', label: `Nghệ sĩ (${artists.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as FilterTab)}
            className={`px-3.5 py-1.5 rounded-md cursor-pointer transition-colors ${
              activeTab === t.key
                ? 'bg-[#FF5733] text-white'
                : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="p-12 text-center text-sm text-[var(--ink-muted)]">
          Đang tìm kiếm trên hệ thống...
        </div>
      ) : (
        <div className="space-y-8">
          {activeTab !== 'albums' && activeTab !== 'artists' && (
            <section className="space-y-3.5">
              <h3 className="font-display font-bold text-lg text-[var(--ink)]">
                Bài hát ({displayedRawTracks.length})
              </h3>
              {displayedRawTracks.length === 0 ? (
                <div className="p-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-center text-sm text-[var(--ink-muted)]">
                  Không tìm thấy bài hát phù hợp.
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-0.5">
                    {tracksPager.pagedItems.map((rawTrack, pageIdx) => {
                      const idx = (tracksPager.page - 1) * tracksPager.pageSize + pageIdx;
                      const song = toSong(rawTrack);
                      const isThisPlaying = isPlaying && currentSong?.id === song.id;
                      const isLiked = likedSongIds.includes(song.id);
                      const isAdded = addedFeedbackId === song.id;
                      const isItunes = rawTrack.catalogCode?.startsWith('ITUNES-');
                      const isJamendo = rawTrack.catalogCode?.startsWith('JAM-');

                      return (
                        <div
                          key={`${rawTrack.catalogCode || rawTrack.id}-${idx}`}
                          onClick={() => playSong(song, displayedSongs)}
                          className={`p-2.5 rounded-md flex items-center justify-between gap-4 cursor-pointer group transition-colors ${
                            currentSong?.id === song.id
                              ? 'bg-[#FF5733]/12'
                              : 'hover:bg-[var(--canvas-hover)]'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <span className="font-mono text-xs text-[var(--ink-subtle)] w-6 text-center tabular-nums">
                              {isThisPlaying ? '▶' : idx + 1}
                            </span>
                            <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded object-cover flex-shrink-0" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => handleOpenTrackDetail(rawTrack, e)}
                                  className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] block truncate text-left cursor-pointer transition-colors"
                                >
                                  {song.title}
                                </button>
                                {isItunes ? (
                                  <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 text-[10px] font-medium">
                                    30s
                                  </span>
                                ) : isJamendo ? (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-medium">
                                    Full
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-[10px] font-medium">
                                    Studio
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                                {song.artist} • {song.genre}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                void toggleLikeTrack(song);
                              }}
                              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                isLiked
                                  ? 'text-rose-500 bg-rose-500/15'
                                  : 'text-[var(--ink-muted)] hover:text-rose-400 hover:bg-[var(--canvas-subtle)]'
                              }`}
                              title="Yêu thích"
                            >
                              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              onClick={(e) => handleAddQueue(song, e)}
                              className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] transition-colors cursor-pointer"
                              title="Thêm vào hàng đợi"
                            >
                              {isAdded ? <Check className="w-4 h-4 text-emerald-400" /> : <ListPlus className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                playSong(song, displayedSongs);
                              }}
                              className="p-2 rounded-md bg-[#FF5733] text-white hover:bg-[#E64522] transition-colors cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            </button>
                            <span className="font-mono text-xs text-[var(--ink-subtle)] w-11 text-right tabular-nums">
                              {formatTime(song.duration)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <Pagination
                    page={tracksPager.page}
                    totalItems={tracksPager.totalItems}
                    pageSize={tracksPager.pageSize}
                    onPageChange={tracksPager.setPage}
                  />

                  {activeTab !== 'db' && (
                    <div className="flex justify-center pt-2">
                      <button
                        disabled={loadingMore}
                        onClick={handleLoadMore}
                        className="streaming-btn px-5 py-2 text-xs cursor-pointer disabled:opacity-60"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{loadingMore ? 'Đang tải thêm...' : 'Tải thêm bài hát'}</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'albums') && albums.length > 0 && (
            <section className="space-y-3.5">
              <h3 className="font-display font-bold text-lg text-[var(--ink)]">
                Albums &amp; EP ({albums.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {albumsPager.pagedItems.map((alb) => (
                  <NavLink key={alb.id} to={`/album/${alb.id}`} className="glass-card p-3 group">
                    <div className="aspect-square rounded-md overflow-hidden mb-2.5 bg-[var(--canvas-subtle)]">
                      <img src={alb.coverUrl} alt={alb.title} className="w-full h-full object-cover neo-img-zoom" />
                    </div>
                    <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                      {alb.title}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                      {alb.artist} • {alb.trackCount} bài • {alb.releaseYear}
                    </p>
                  </NavLink>
                ))}
              </div>
              <Pagination
                page={albumsPager.page}
                totalItems={albumsPager.totalItems}
                pageSize={albumsPager.pageSize}
                onPageChange={albumsPager.setPage}
              />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'artists') && artists.length > 0 && (
            <section className="space-y-3.5">
              <h3 className="font-display font-bold text-lg text-[var(--ink)]">
                Nghệ sĩ ({artists.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {artistsPager.pagedItems.map((art) => (
                  <NavLink
                    key={art.id}
                    to={`/artist/${art.id}`}
                    className="glass-card p-4 text-center space-y-2.5 group"
                  >
                    <img
                      src={art.avatarUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=300&auto=format&fit=crop'}
                      alt={art.name}
                      className="w-20 h-20 mx-auto rounded-full object-cover shadow-md group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                        {art.name}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {art.followers.toLocaleString()} theo dõi
                      </p>
                    </div>
                  </NavLink>
                ))}
              </div>
              <Pagination
                page={artistsPager.page}
                totalItems={artistsPager.totalItems}
                pageSize={artistsPager.pageSize}
                onPageChange={artistsPager.setPage}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
};
