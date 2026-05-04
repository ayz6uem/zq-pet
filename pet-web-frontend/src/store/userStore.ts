import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: number
  username: string
  nickname?: string
  avatar?: string
  role: 'USER' | 'ADMIN' | 'SHELTER'
}

interface UserState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setUser: (user: User) => void
  setToken: (token: string) => void
  logout: () => void
  clearUser: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: true }),

      setToken: (token) => {
        localStorage.setItem('token', token)
        set({ token, isAuthenticated: true })
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null, isAuthenticated: false })
      },

      clearUser: () => set({ user: null, isAuthenticated: false })
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)

export const selectCurrentUser = (state: UserState) => state.user
export const selectToken = (state: UserState) => state.token
export const selectIsAuthenticated = (state: UserState) => state.isAuthenticated
export const selectIsAdmin = (state: UserState) => state.user?.role === 'ADMIN'
export const selectIsShelter = (state: UserState) => state.user?.role === 'SHELTER'
