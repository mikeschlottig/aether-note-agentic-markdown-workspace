import { create } from 'zustand';
interface AppState {
  activeSessionId: string | null;
  isSidebarOpen: boolean;
  isChatOpen: boolean;
  setActiveSessionId: (id: string | null) => void;
  toggleSidebar: () => void;
  toggleChat: () => void;
}
export const useAppStore = create<AppState>((set) => ({
  activeSessionId: null,
  isSidebarOpen: true,
  isChatOpen: true,
  setActiveSessionId: (id) => set({ activeSessionId: id }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
}));