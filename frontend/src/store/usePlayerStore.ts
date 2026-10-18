import { create } from 'zustand';

export interface Song {
  id: number;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl: string;
  duration: number; // in seconds
}

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number; // 0 to 1
  currentTime: number;
  duration: number;
  queue: Song[];
  currentIndex: number;

  // Actions
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  nextSong: () => void;
  prevSong: () => void;
  addToQueue: (song: Song) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  volume: 0.8,
  currentTime: 0,
  duration: 0,
  queue: [],
  currentIndex: -1,

  playSong: (song: Song, queue?: Song[]) => {
    const newQueue = queue && queue.length > 0 ? queue : [song];
    const index = newQueue.findIndex((s) => s.id === song.id);
    set({
      currentSong: song,
      isPlaying: true,
      queue: newQueue,
      currentIndex: index >= 0 ? index : 0,
      currentTime: 0,
    });
  },

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setPlaying: (playing: boolean) => set({ isPlaying: playing }),

  setVolume: (volume: number) => set({ volume }),

  setCurrentTime: (time: number) => set({ currentTime: time }),

  setDuration: (duration: number) => set({ duration }),

  nextSong: () => {
    const { queue, currentIndex } = get();
    if (queue.length === 0) return;
    const nextIndex = (currentIndex + 1) % queue.length;
    set({
      currentIndex: nextIndex,
      currentSong: queue[nextIndex],
      currentTime: 0,
      isPlaying: true,
    });
  },

  prevSong: () => {
    const { queue, currentIndex } = get();
    if (queue.length === 0) return;
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    set({
      currentIndex: prevIndex,
      currentSong: queue[prevIndex],
      currentTime: 0,
      isPlaying: true,
    });
  },

  addToQueue: (song: Song) =>
    set((state) => ({ queue: [...state.queue, song] })),
}));
