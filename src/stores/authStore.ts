import { create } from 'zustand'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'admin' | 'staff' | 'member'
  institution: string | null
  member_id: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

interface AuthState {
  user: User | null
  profile: Profile | null
  loading: boolean
  initialized: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, userData: Partial<Profile>) => Promise<{ error: any }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any } | undefined>
  initialize: () => Promise<void>
  setUser: (user: User | null) => void
  setProfile: (profile: Profile | null) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    try {
      set({ loading: true })

      // Get initial session with timeout
      const getSessionPromise = supabase.auth.getSession()
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Session fetch timeout')), 3000)
      )

      let result
      try {
        result = await Promise.race([getSessionPromise, timeoutPromise]) as any
      } catch (timeoutError) {
        // Handle timeout gracefully - proceed without session
        set({ user: null, profile: null, loading: false, initialized: true })
        return
      }

      const { data: { session }, error } = result

      if (error) {
        console.error('Error getting session:', error)
        set({ user: null, profile: null, loading: false, initialized: true })
        return
      }

      if (session?.user) {
        set({ user: session.user })
        
        // Fetch user profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (profileError) {
          console.error('Error fetching profile:', profileError)
        } else {
          set({ profile })
        }
      }

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          set({ user: session.user })
          
          // Fetch user profile
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (!profileError && profile) {
            set({ profile })
          }
        } else if (event === 'SIGNED_OUT') {
          set({ user: null, profile: null })
        }
      })

      set({ loading: false, initialized: true })
    } catch (error) {
      console.error('Error initializing auth:', error)
      set({ user: null, profile: null, loading: false, initialized: true })
    }
  },

  signIn: async (email: string, password: string) => {
    console.log('[DEBUG] signIn called with:', { email, password: '***' })
    set({ loading: true })

    try {
      console.log('[DEBUG] Calling supabase.auth.signInWithPassword...')
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      console.log('[DEBUG] Supabase signIn result:', { data: !!data, error })

      if (!error && data.user) {
        console.log('[DEBUG] User authenticated, fetching profile...')
        console.log('[DEBUG] User ID:', data.user.id)

        try {
          console.log('[DEBUG] Starting profile fetch...')
          // Fetch user profile without timeout
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single()

          console.log('[DEBUG] Profile query result:', { profile, profileError })

          if (profileError) {
            console.error('[DEBUG] Profile fetch error:', profileError)

            // If profile doesn't exist, return error
            if (profileError.code === 'PGRST116') {
              console.log('[DEBUG] Profile not found for authenticated user')
              set({ loading: false })
              return { error: new Error('Profile tidak ditemukan. Silakan daftar ulang atau hubungi administrator.') }
            }

            // For other errors, return error
            set({ loading: false })
            return { error: new Error('Gagal memuat profile. Silakan coba lagi.') }
          } else if (profile) {
            console.log('[DEBUG] Profile found:', profile)
            set({ profile })
          }
        } catch (profileException) {
          console.error('[DEBUG] Profile fetch exception:', profileException)
          set({ loading: false })
          return { error: new Error('Terjadi kesalahan saat memuat profile.') }
        }

        console.log('[DEBUG] Profile fetch process completed')
      }

      console.log('[DEBUG] signIn completed, returning result')
      set({ loading: false })
      return { error }
    } catch (err) {
      console.error('[DEBUG] signIn exception:', err)
      set({ loading: false })
      return { error: err }
    }
  },

  signUp: async (email: string, password: string, userData: Partial<Profile>) => {
    set({ loading: true })

    console.log('SignUp called with:', { email, userData })

    const signUpData = {
      email,
      password,
      options: {
        data: {
          full_name: userData.full_name || '',
          role: userData.role || 'member',
          institution: userData.institution || '',
          phone: userData.phone || '',
          member_id: userData.member_id || '',
        }
      }
    }

    console.log('Calling supabase.auth.signUp with:', signUpData)

    const { data, error } = await supabase.auth.signUp(signUpData)

    console.log('Supabase signUp response:', { data, error })

    if (error) {
      console.error('SignUp error:', error)
    } else if (data.user) {
      console.log('User registered successfully:', data.user.id)
      console.log('User metadata:', data.user.user_metadata)
      console.log('User app_metadata:', data.user.app_metadata)

      // Check if profile was created
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single()

      if (profileError) {
        console.error('Profile creation error:', profileError)
      } else {
        console.log('Profile created successfully:', profile)
      }
    }

    set({ loading: false })
    return { error }
  },

  signOut: async () => {
    set({ loading: true })
    await supabase.auth.signOut()
    set({ user: null, profile: null, loading: false })
  },

  updateProfile: async (updates: Partial<Profile>) => {
    const { user } = get()
    if (!user) return { error: new Error('No user logged in') }

    set({ loading: true })
    
    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select()
      .single()

    if (!error && data) {
      set({ profile: data })
    }

    set({ loading: false })
    return { error }
  },

  setUser: (user: User | null) => set({ user }),
  setProfile: (profile: Profile | null) => set({ profile }),
  setLoading: (loading: boolean) => set({ loading }),
}))

// Helper functions for role-based access control
export const useAuth = () => {
  const { user, profile, loading, initialized } = useAuthStore()
  
  const isAdmin = profile?.role === 'admin'
  const isStaff = profile?.role === 'staff'
  const isMember = profile?.role === 'member'
  const isAuthenticated = !!user && initialized
  
  const hasRole = (roles: Array<'admin' | 'staff' | 'member'>) => {
    return profile ? roles.includes(profile.role) : false
  }

  return {
    user,
    profile,
    loading,
    initialized,
    isAdmin,
    isStaff,
    isMember,
    isAuthenticated,
    hasRole,
  }
}