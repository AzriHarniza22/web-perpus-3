'use client'

import React, { createContext, useContext, useEffect, useMemo, ReactNode } from 'react'
import { useAuthStore, Profile } from '@/stores/authStore'
import { User } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  initialized: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, userData: Partial<Profile>) => Promise<{ error: any }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any } | undefined>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const authStore = useAuthStore()

  useEffect(() => {
    if (!authStore.initialized) {
      authStore.initialize()
    }
  }, [authStore.initialized])

  const value = useMemo<AuthContextType>(() => ({
    user: authStore.user,
    profile: authStore.profile,
    loading: authStore.loading,
    initialized: authStore.initialized,
    signIn: authStore.signIn,
    signUp: authStore.signUp,
    signOut: authStore.signOut,
    updateProfile: authStore.updateProfile,
  }), [authStore])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}