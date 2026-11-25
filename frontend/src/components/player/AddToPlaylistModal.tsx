import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Check, FolderPlus } from 'lucide-react';
import { musicApi, type ApiPlaylist } from '../../api/musicApi';
import type { Song } from '../../data/mockMusicData';
import { useAuthStore } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';

interface AddToPlaylistModalProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({ song, isOpen, onClose }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [playlists, setPlaylists] = useState<ApiPlaylist[]>([]);
  const [loading, setLoading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [addingId, setAddingId] = useState<number | null>(null);
  const [doneIds, setDoneIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;
    setLoading(true);
    setError(null);
    setDoneIds([]);
    musicApi
      .getLibrary()
      .then((lib) => setPlaylists(lib.playlists || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [isOpen, isAuthenticated]);

  if (!isOpen || !song) return null;

  const ensureSongId = async (): Promise<number> => {
    if (song.id > 0) return song.id;
    const saved = await musicApi.ensureTrack({
      catalogCode: song.catalogCode,
      title: song.title,
      artist: song.artist,
      album: song.album,
      coverUrl: song.coverUrl,
      audioUrl: song.audioUrl,
      duration: song.duration,
      releaseYear: song.releaseYear,
      genre: song.genre,
      formatLabel: song.formatLabel,
      isInstrumental: song.isInstrumental,
    });
    return saved.id;
  };

  const handleAddToPlaylist = async (playlistId: number) => {
    setAddingId(playlistId);
    setError(null);
    try {
      const realTrackId = await ensureSongId();
      await musicApi.addTrackToPlaylist(playlistId, realTrackId);
      setDoneIds((prev) => [...prev, playlistId]);
      setPlaylists((prev) =>
        prev.map((p) => (p.id === playlistId ? { ...p, trackCount: p.trackCount + 1 } : p))
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAddingId(null);
    }
  };

  const handleCreateAndAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setError(null);
    try {
      const created = await musicApi.createPlaylist({ title: newTitle.trim() });
      const realTrackId = await ensureSongId();
      await musicApi.addTrackToPlaylist(created.id, realTrackId);
      setPlaylists((prev) => [{ ...created, trackCount: 1 }, ...prev]);
      setDoneIds((prev) => [...prev, created.id]);
      setNewTitle('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-ink)] rounded-lg shadow-2xl max-w-md w-full p-6 space-y-4 animate-modal-pop">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] flex items-center justify-center">
              <FolderPlus className="w-4 h-4" />
            </div>
            <h3 className="font-display font-bold text-base">Thêm vào Playlist</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-[var(--canvas-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Track Preview */}
        <div className="flex items-center gap-3 p-3 rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-hairline)]">
          <img src={song.coverUrl} alt={song.title} className="w-11 h-11 rounded object-cover" />
          <div className="min-w-0">
            <p className="font-display font-semibold text-sm truncate">{song.title}</p>
            <p className="text-xs text-[var(--ink-muted)] truncate">{song.artist}</p>
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="p-6 rounded-md bg-[var(--canvas-subtle)] text-center space-y-3">
            <p className="text-xs text-[var(--ink-muted)]">
              Vui lòng đăng nhập để lưu bài hát vào Playlist cá nhân của bạn.
            </p>
            <button
              onClick={() => {
                onClose();
                navigate('/login');
              }}
              className="streaming-btn px-5 py-2 text-xs cursor-pointer"
            >
              Đăng nhập ngay
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateAndAdd} className="flex gap-2">
              <input
                type="text"
                placeholder="Tạo playlist mới & thêm bài này..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="flex-1 rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-hairline)] focus:border-[#FF5733] px-3.5 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              />
              <button type="submit" className="streaming-btn px-4 py-2 text-xs cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
                <span>Tạo</span>
              </button>
            </form>

            <div className="max-h-60 overflow-y-auto divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)]">
              {loading ? (
                <div className="p-6 text-center text-xs text-[var(--ink-muted)]">Đang tải playlist...</div>
              ) : playlists.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--ink-muted)]">
                  Bạn chưa có playlist nào. Hãy tạo nhanh ở ô trên!
                </div>
              ) : (
                playlists.map((pl) => {
                  const isDone = doneIds.includes(pl.id);
                  const isBusy = addingId === pl.id;
                  return (
                    <div key={pl.id} className="p-3 flex items-center justify-between gap-3 hover:bg-[var(--canvas-hover)] transition-colors">
                      <div className="min-w-0">
                        <p className="font-display font-semibold text-sm truncate">{pl.title}</p>
                        <p className="text-xs text-[var(--ink-muted)]">{pl.trackCount} bài hát</p>
                      </div>
                      <button
                        disabled={isBusy || isDone}
                        onClick={() => handleAddToPlaylist(pl.id)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                          isDone
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'streaming-btn'
                        }`}
                      >
                        {isDone ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="w-3 h-3" /> Đã thêm
                          </span>
                        ) : isBusy ? (
                          '...'
                        ) : (
                          '+ Thêm'
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
