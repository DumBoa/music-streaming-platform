import { create } from 'zustand';
import { type Song, MOCK_SONGS } from '../data/mockMusicData';

export type RepeatMode = 'off' | 'all' | 'one';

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
  isQueueOpen: boolean;
  isLyricsOpen: boolean;
  likedSongIds: number[];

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

  // Queue actions
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;

  // UI state actions
  toggleQueue: () => void;
  setQueueOpen: (open: boolean) => void;
  toggleLyrics: () => void;
  setLyricsOpen: (open: boolean) => void;
  toggleLikeSong: (songId: number) => void;
}

// Global persistent HTMLAudioElement instance for real playback
let globalAudio: HTMLAudioElement | null = null;

const getAudio = (): HTMLAudioElement => {
  if (!globalAudio && typeof window !== 'undefined') {
    globalAudio = new Audio();
    globalAudio.preload = 'metadata';
  }
  return globalAudio!;
};

export const usePlayerStore = create<PlayerState>((set, get) => {
  // Initialize audio event listeners if in browser
  if (typeof window !== 'undefined') {
    const audio = getAudio();

    audio.addEventListener('timeupdate', () => {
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
  }

  // Initial default track (from curated list)
  const defaultTrack = MOCK_SONGS[0];

  return {
    currentSong: defaultTrack,
    isPlaying: false,
    volume: 0.8,
    isMuted: false,
    currentTime: 0,
    duration: defaultTrack.duration,
    queue: MOCK_SONGS.slice(0, 5),
    currentIndex: 0,
    isShuffle: false,
    repeatMode: 'off',
    isQueueOpen: false,
    isLyricsOpen: false,
    likedSongIds: [1, 2],

    playSong: (song: Song, customQueue?: Song[]) => {
      const audio = getAudio();
      const currentQueue = customQueue && customQueue.length > 0 ? customQueue : get().queue;
      const queueToUse = currentQueue.some((s) => s.id === song.id)
        ? currentQueue
        : [song, ...currentQueue];
      const index = queueToUse.findIndex((s) => s.id === song.id);

      audio.src = song.audioUrl;
      audio.currentTime = 0;
      audio.volume = get().isMuted ? 0 : get().volume;
      audio.play().catch((err) => {
        console.warn('Playback notice:', err.message);
      });

      set({
        currentSong: song,
        isPlaying: true,
        queue: queueToUse,
        currentIndex: index >= 0 ? index : 0,
        currentTime: 0,
        duration: song.duration,
      });
    },

    togglePlay: () => {
      const { isPlaying, currentSong, playSong } = get();
      const audio = getAudio();

      if (!currentSong) {
        if (MOCK_SONGS.length > 0) playSong(MOCK_SONGS[0]);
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
          // stop at end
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

      // If already played more than 3 seconds, restart current track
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

    addToQueue: (song: Song) => {
      set((state) => {
        // avoid immediate duplicate if already the very next
        return { queue: [...state.queue, song] };
      });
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
      set((state) => {
        const isLiked = state.likedSongIds.includes(songId);
        return {
          likedSongIds: isLiked
            ? state.likedSongIds.filter((id) => id !== songId)
            : [...state.likedSongIds, songId],
        };
      });
    },
  };
});
