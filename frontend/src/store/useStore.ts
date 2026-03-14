import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  profile_picture?: string;
  monthly_income: number;
  currency_preference: string;
  date_format_preference: string;
  language_preference: string;
  theme_preference: string;
  onboarding_completed: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

interface ThemeState {
  isDarkMode: boolean;
  toggleTheme: () => void;
  setTheme: (isDark: boolean) => void;
}

interface Store extends AuthState, ThemeState {}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      // Auth state
      user: null,
      token: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: true }),
      setToken: (token) => {
        localStorage.setItem('token', token);
        set({ token, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
      },

      // Theme state
      isDarkMode: false,
      toggleTheme: () => set((state) => {
        const newTheme = !state.isDarkMode;
        document.documentElement.classList.toggle('dark', newTheme);
        return { isDarkMode: newTheme };
      }),
      setTheme: (isDark) => {
        document.documentElement.classList.toggle('dark', isDark);
        set({ isDarkMode: isDark });
      },
    }),
    {
      name: 'wealthy-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);
