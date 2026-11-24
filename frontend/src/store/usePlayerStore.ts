import { create } from 'zustand';
import { type Song } from '../data/mockMusicData';
import { musicApi } from '../api/musicApi';
import { getErrorMessage } from '../api/axiosClient';
import { useAuthStore, hasGoPlus } from './useAuthStore';

export type RepeatMode = 'off' | 'all' | 'one';
export type AudioQualityMode = 'STANDARD_128' | 'HIRES_FLAC';

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number; // 0 to 1
  isMuted: boolean;
  currentTime: number;
  duration: number;
  queue: Song[];
  currentIndex: number;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  audioQuality: AudioQualityMode;
  djModeOpen: boolean;
  playbackRate: number;
  djLoopA: number | null;
  djLoopB: number | null;
  isQueueOpen: boolean;
  isLyricsOpen: boolean;
  likedSongIds: number[];
  audioError: string | null;

  // Core Actions
  playSong: (song: Song, customQueue?: Song[]) => void;
  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  seekTo: (time: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  nextSong: () => void;
  prevSong: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setAudioQuality: (q: AudioQualityMode) => void;
  toggleDjMode: () => void;
  setPlaybackRate: (rate: number) => void;
  setDjLoopPoint: (point: 'A' | 'B' | 'CLEAR') => void;
  exportDjCueXml: () => void;

  // Queue actions
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  syncInitialFeed: (songs: Song[]) => void;
  setLikedSongIds: (ids: number[]) => void;

  // UI state actions
  toggleQueue: () => void;
  setQueueOpen: (open: boolean) => void;
  toggleLyrics: () => void;
  setLyricsOpen: (open: boolean) => void;
  toggleLikeSong: (songId: number) => void;
  toggleLikeTrack: (song: Song) => Promise<void>;
}

let globalAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;
let lowShelfNode: BiquadFilterNode | null = null;
let highShelfNode: BiquadFilterNode | null = null;
let masteringConnected = false;

const applyMasteringDsp = (audio: HTMLAudioElement, preset?: string, quality?: AudioQualityMode) => {
  if (typeof window === 'undefined') return;
  const src = audio.src || '';
  const isSameOrigin = src.startsWith(window.location.origin) || src.startsWith('/uploads/');
  if (!isSameOrigin) return;
  try {
    if (!masteringConnected) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
      const source = audioCtx.createMediaElementSource(audio);
      lowShelfNode = audioCtx.createBiquadFilter();
      lowShelfNode.type = 'lowshelf';
      lowShelfNode.frequency.value = 180;
      highShelfNode = audioCtx.createBiquadFilter();
      highShelfNode.type = 'highshelf';
      highShelfNode.frequency.value = 4200;
      source.connect(lowShelfNode);
      lowShelfNode.connect(highShelfNode);
      highShelfNode.connect(audioCtx.destination);
      masteringConnected = true;
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (lowShelfNode && highShelfNode) {
      const hiResBoost = quality === 'HIRES_FLAC' ? 1 : 0;
      switch (preset) {
        case 'WARM_ANALOG':
          lowShelfNode.gain.value = 3 + hiResBoost;
          highShelfNode.gain.value = -1 + hiResBoost;
          break;
        case 'CLUB_PUNCH':
          lowShelfNode.gain.value = 5 + hiResBoost;
          highShelfNode.gain.value = 2 + hiResBoost;
          break;
        case 'VOCAL_CLARITY':
          lowShelfNode.gain.value = -2;
          highShelfNode.gain.value = 4 + hiResBoost;
          break;
        case 'LOSSLESS_WIDE':
          lowShelfNode.gain.value = 2 + hiResBoost;
          highShelfNode.gain.value = 3 + hiResBoost;
          break;
        default:
          lowShelfNode.gain.value = hiResBoost;
          highShelfNode.gain.value = hiResBoost * 1.5;
      }
    }
  } catch {
    // Ignore AudioContext restriction if any
  }
};

const getAudio = (): HTMLAudioElement => {
  if (!globalAudio && typeof window !== 'undefined') {
    globalAudio = new Audio();
    globalAudio.preload = 'metadata';
  }
  return globalAudio!;
};

export const usePlayerStore = create<PlayerState>((set, get) => {
  if (typeof window !== 'undefined') {
    const audio = getAudio();

    audio.addEventListener('timeupdate', () => {
      const { djLoopA, djLoopB } = get();
      if (djLoopA !== null && djLoopB !== null && djLoopB > djLoopA && audio.currentTime >= djLoopB) {
        audio.currentTime = djLoopA;
      }
      set({ currentTime: Math.floor(audio.currentTime) });
    });

    audio.addEventListener('loadedmetadata', () => {
      set({ duration: Math.floor(audio.duration) || get().currentSong?.duration || 0 });
    });

    audio.addEventListener('ended', () => {
      const { repeatMode, nextSong } = get();
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        nextSong();
      }
    });

    audio.addEventListener('play', () => {
      set({ isPlaying: true });
    });

    audio.addEventListener('pause', () => {
      set({ isPlaying: false });
    });

    audio.addEventListener('error', () => {
      set({
        isPlaying: false,
        audioError: 'Không tải được file âm thanh này (link hỏng hoặc mất kết nối).',
      });
    });
  }

  return {
    currentSong: null,
    isPlaying: false,
    volume: 0.8,
    isMuted: false,
    currentTime: 0,
    duration: 0,
    queue: [],
    currentIndex: 0,
    isShuffle: false,
    repeatMode: 'off',
    audioQuality: hasGoPlus(useAuthStore.getState().user) ? 'HIRES_FLAC' : 'STANDARD_128',
    djModeOpen: false,
    playbackRate: 1.0,
    djLoopA: null,
    djLoopB: null,
    isQueueOpen: false,
    isLyricsOpen: false,
    likedSongIds: [],
    audioError: null,

    syncInitialFeed: (songs: Song[]) => {
      if (!songs || songs.length === 0) return;
      const { currentSong, isPlaying } = get();
      if (!currentSong && !isPlaying) {
        set({
          currentSong: songs[0],
          duration: songs[0].duration,
          queue: songs.slice(0, 10),
          currentIndex: 0,
        });
      }
    },

    setLikedSongIds: (ids: number[]) => set({ likedSongIds: ids }),

    playSong: (song: Song, customQueue?: Song[]) => {
      if (song.isGoPlusOnly && !hasGoPlus(useAuthStore.getState().user)) {
        set({
          currentSong: song,
          isPlaying: false,
          audioError: 'Tác phẩm này thuộc Full Catalog Sonora Go+. Nâng cấp Go+ để nghe trọn vẹn!',
        });
        return;
      }
      const audio = getAudio();
      const currentQueue = customQueue && customQueue.length > 0 ? customQueue : get().queue;
      const queueToUse = currentQueue.some((s) => s.id === song.id)
        ? currentQueue
        : [song, ...currentQueue];
      const index = queueToUse.findIndex((s) => s.id === song.id);

      audio.src = song.audioUrl;
      audio.currentTime = 0;
      audio.playbackRate = get().playbackRate;
      audio.volume = get().isMuted ? 0 : get().volume;
      applyMasteringDsp(audio, song.masteringPreset, get().audioQuality);
      audio.play().catch((err) => {
        console.warn('Playback notice:', err.message);
      });

      set({
        currentSong: song,
        isPlaying: true,
        queue: queueToUse,
        currentIndex: index >= 0 ? index : 0,
        currentTime: 0,
        djLoopA: null,
        djLoopB: null,
        duration: song.duration,
        audioError: null,
      });

      // Record play count & user listening history on backend
      if (song.id > 0) {
        const path = typeof window !== 'undefined' ? window.location.pathname : '/';
        const source = path.startsWith('/search')
          ? 'Tìm kiếm & Thể loại'
          : path.startsWith('/track')
          ? 'Link chia sẻ & Demo'
          : path.startsWith('/artist') || path.startsWith('/album') || path.startsWith('/playlist')
          ? 'Repost & Following Feed'
          : 'Sonora Discovery Stream';
        const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
        const region =
          tz.includes('Ho_Chi_Minh') || tz.includes('Saigon')
            ? 'Việt Nam'
            : tz.includes('Tokyo')
            ? 'Nhật Bản'
            : tz.includes('Singapore')
            ? 'Singapore'
            : tz.startsWith('America/')
            ? 'Châu Mỹ'
            : tz.startsWith('Europe/')
            ? 'Châu Âu'
            : 'Việt Nam';
        musicApi.recordPlay(song.id, source, region).catch(() => {});
      }
    },

    togglePlay: () => {
      const { isPlaying, currentSong, queue, playSong } = get();
      const audio = getAudio();

      if (!currentSong) {
        if (queue.length > 0) playSong(queue[0]);
        return;
      }

      if (isPlaying) {
        audio.pause();
        set({ isPlaying: false });
      } else {
        if (!audio.src || audio.src === '' || !audio.src.includes(currentSong.audioUrl)) {
          audio.src = currentSong.audioUrl;
        }
        audio.play().catch((err) => console.warn('Audio play error:', err.message));
        set({ isPlaying: true });
      }
    },

    setPlaying: (playing: boolean) => {
      const audio = getAudio();
      if (playing) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
      set({ isPlaying: playing });
    },

    setVolume: (volume: number) => {
      const audio = getAudio();
      const clamped = Math.max(0, Math.min(1, volume));
      audio.volume = clamped;
      set({ volume: clamped, isMuted: clamped === 0 });
    },

    toggleMute: () => {
      const { isMuted, volume } = get();
      const audio = getAudio();
      if (isMuted) {
        audio.volume = volume > 0 ? volume : 0.8;
        set({ isMuted: false });
      } else {
        audio.volume = 0;
        set({ isMuted: true });
      }
    },

    seekTo: (time: number) => {
      const audio = getAudio();
      audio.currentTime = time;
      set({ currentTime: time });
    },

    setCurrentTime: (time: number) => set({ currentTime: time }),
    setDuration: (duration: number) => set({ duration }),

    nextSong: () => {
      const { queue, currentIndex, isShuffle, playSong, repeatMode } = get();
      if (queue.length === 0) return;

      if (isShuffle) {
        const randomIndex = Math.floor(Math.random() * queue.length);
        playSong(queue[randomIndex]);
        return;
      }

      const nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        if (repeatMode === 'all') {
          playSong(queue[0]);
        } else {
          const audio = getAudio();
          audio.pause();
          set({ isPlaying: false, currentTime: 0 });
        }
      } else {
        playSong(queue[nextIndex]);
      }
    },

    prevSong: () => {
      const { queue, currentIndex, currentTime, playSong, seekTo } = get();
      if (queue.length === 0) return;

      if (currentTime > 3) {
        seekTo(0);
        return;
      }

      const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
      playSong(queue[prevIndex]);
    },

    toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),

    toggleRepeat: () => {
      set((state) => {
        const order: RepeatMode[] = ['off', 'all', 'one'];
        const currentIdx = order.indexOf(state.repeatMode);
        const nextMode = order[(currentIdx + 1) % order.length];
        return { repeatMode: nextMode };
      });
    },

    setAudioQuality: (q: AudioQualityMode) => {
      const { currentSong } = get();
      if (q === 'HIRES_FLAC' && !hasGoPlus(useAuthStore.getState().user)) {
        set({ audioError: 'Chất lượng âm thanh Hi-Res 24-bit/FLAC yêu cầu gói Sonora Go+ hoặc Artist Pro.' });
        return;
      }
      applyMasteringDsp(getAudio(), currentSong?.masteringPreset, q);
      set({ audioQuality: q, audioError: null });
    },

    toggleDjMode: () => {
      if (!hasGoPlus(useAuthStore.getState().user)) {
        set({ audioError: 'DJ Integration Deck (Tempo/Pitch, Cue A-B Loop & Rekordbox XML) yêu cầu gói Sonora Go+.' });
        return;
      }
      set((state) => ({ djModeOpen: !state.djModeOpen, audioError: null }));
    },

    setPlaybackRate: (rate: number) => {
      const clamped = Math.max(0.8, Math.min(1.25, Math.round(rate * 100) / 100));
      getAudio().playbackRate = clamped;
      set({ playbackRate: clamped });
    },

    setDjLoopPoint: (point: 'A' | 'B' | 'CLEAR') => {
      if (point === 'CLEAR') {
        set({ djLoopA: null, djLoopB: null });
        return;
      }
      const nowSec = Math.floor(getAudio().currentTime);
      if (point === 'A') {
        set({ djLoopA: nowSec, djLoopB: null });
      } else {
        const { djLoopA } = get();
        const a = djLoopA ?? Math.max(0, nowSec - 4);
        if (nowSec > a) {
          set({ djLoopA: a, djLoopB: nowSec });
        }
      }
    },

    exportDjCueXml: () => {
      const { currentSong, djLoopA, djLoopB, playbackRate } = get();
      if (!currentSong) return;
      const effectiveBpm = ((currentSong.bpm || 120) * playbackRate).toFixed(2);
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<DJ_PLAYLISTS Version="1.0.0">',
        '  <PRODUCT Name="Sonora Go+ DJ Bridge" Version="1.0" Company="Sonora Sound System"/>',
        '  <COLLECTION Entries="1">',
        `    <TRACK TrackID="${currentSong.id}" Name="${currentSong.title.replace(/"/g, '')}" Artist="${currentSong.artist.replace(/"/g, '')}" TotalTime="${currentSong.duration}" AverageBpm="${effectiveBpm}" Location="${currentSong.audioUrl}">`,
        `      <TEMPO Inizio="0.000" Bpm="${effectiveBpm}" Metro="4/4" Battito="1"/>`,
        ...(djLoopA !== null ? [`      <POSITION_MARK Name="CUE_A" Type="${djLoopB !== null ? '4' : '0'}" Start="${djLoopA}.000" ${djLoopB !== null ? `End="${djLoopB}.000"` : ''} Num="0"/>`] : []),
        '    </TRACK>',
        '  </COLLECTION>',
        '</DJ_PLAYLISTS>',
      ].join('\n');
      const blob = new Blob([xml], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sonora-dj-cue-${currentSong.id}.xml`;
      a.click();
      URL.revokeObjectURL(url);
    },

    addToQueue: (song: Song) => {
      set((state) => ({ queue: [...state.queue, song] }));
    },

    removeFromQueue: (index: number) => {
      set((state) => {
        const newQueue = [...state.queue];
        newQueue.splice(index, 1);
        let newIndex = state.currentIndex;
        if (index < state.currentIndex) {
          newIndex -= 1;
        }
        return { queue: newQueue, currentIndex: Math.max(0, newIndex) };
      });
    },

    clearQueue: () => {
      const { currentSong } = get();
      set({ queue: currentSong ? [currentSong] : [], currentIndex: 0 });
    },

    toggleQueue: () => set((state) => ({ isQueueOpen: !state.isQueueOpen })),
    setQueueOpen: (open: boolean) => set({ isQueueOpen: open }),

    toggleLyrics: () => set((state) => ({ isLyricsOpen: !state.isLyricsOpen })),
    setLyricsOpen: (open: boolean) => set({ isLyricsOpen: open }),

    toggleLikeSong: (songId: number) => {
      const { currentSong, queue, toggleLikeTrack } = get();
      if (songId < 0) {
        const found = (currentSong?.id === songId ? currentSong : null) || queue.find((s) => s.id === songId);
        if (found) {
          void toggleLikeTrack(found);
        }
        return;
      }

      const { isAuthenticated } = useAuthStore.getState();
      const wasLiked = get().likedSongIds.includes(songId);
      set((state) => {
        const isLiked = state.likedSongIds.includes(songId);
        return {
          likedSongIds: isLiked
            ? state.likedSongIds.filter((id) => id !== songId)
            : [...state.likedSongIds, songId],
        };
      });

      if (isAuthenticated && songId > 0) {
        musicApi.toggleLike(songId).catch((err) => {
          set((state) => ({
            likedSongIds: wasLiked
              ? (state.likedSongIds.includes(songId) ? state.likedSongIds : [...state.likedSongIds, songId])
              : state.likedSongIds.filter((id) => id !== songId),
            audioError: getErrorMessage(err),
          }));
        });
      }
    },

    toggleLikeTrack: async (song: Song) => {
      const { isAuthenticated } = useAuthStore.getState();
      let targetId = song.id;

      if (targetId < 0) {
        try {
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
          targetId = saved.id;
          set((state) => ({
            currentSong: state.currentSong?.id === song.id ? { ...state.currentSong, id: targetId, artistId: saved.artistId } : state.currentSong,
            queue: state.queue.map((q) => (q.id === song.id ? { ...q, id: targetId, artistId: saved.artistId } : q)),
          }));
        } catch (err) {
          set({ audioError: getErrorMessage(err) });
          return;
        }
      }

      const wasLiked = get().likedSongIds.includes(targetId);
      set((state) => {
        const isLiked = state.likedSongIds.includes(targetId);
        return {
          likedSongIds: isLiked
            ? state.likedSongIds.filter((id) => id !== targetId)
            : [...state.likedSongIds, targetId],
          audioError: null,
        };
      });

      if (isAuthenticated && targetId > 0) {
        try {
          await musicApi.toggleLike(targetId);
        } catch (err) {
          set((state) => ({
            likedSongIds: wasLiked
              ? (state.likedSongIds.includes(targetId) ? state.likedSongIds : [...state.likedSongIds, targetId])
              : state.likedSongIds.filter((id) => id !== targetId),
            audioError: getErrorMessage(err),
          }));
        }
      }
    },
  };
});

if (typeof window !== 'undefined') {
  useAuthStore.subscribe((state, prevState) => {
    const userChanged = state.user?.id !== prevState.user?.id;
    const authChanged = state.isAuthenticated !== prevState.isAuthenticated;
    const tierChanged =
      state.user?.subscriptionTier !== prevState.user?.subscriptionTier ||
      state.user?.role !== prevState.user?.role;

    if (!userChanged && !authChanged && !tierChanged) return;

    const userHasGoPlus = hasGoPlus(state.user);
    const nextQuality: AudioQualityMode = userHasGoPlus ? 'HIRES_FLAC' : 'STANDARD_128';
    const audio = getAudio();

    if (userChanged || !state.isAuthenticated) {
      audio.playbackRate = 1.0;
      if (!userHasGoPlus && usePlayerStore.getState().currentSong?.isGoPlusOnly) {
        audio.pause();
      }
      applyMasteringDsp(audio, usePlayerStore.getState().currentSong?.masteringPreset, nextQuality);
      usePlayerStore.setState({
        audioQuality: nextQuality,
        djModeOpen: false,
        playbackRate: 1.0,
        djLoopA: null,
        djLoopB: null,
        ...( !state.isAuthenticated ? { likedSongIds: [] } : {} ),
      });
    } else if (tierChanged) {
      applyMasteringDsp(audio, usePlayerStore.getState().currentSong?.masteringPreset, nextQuality);
      usePlayerStore.setState((prev) => ({
        audioQuality: nextQuality,
        djModeOpen: userHasGoPlus ? prev.djModeOpen : false,
      }));
    }
  });
}
