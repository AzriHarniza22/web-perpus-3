import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// For client-side operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// For browser client with SSR support
export const createSupabaseBrowserClient = () =>
  createBrowserClient(supabaseUrl, supabaseAnonKey)

// Test connection function
export const testSupabaseConnection = async () => {
  try {
    console.log('Testing Supabase connection...')
    console.log('Supabase URL:', supabaseUrl)
    console.log('Supabase Key exists:', !!supabaseAnonKey)

    // Test basic connection - try auth endpoint first
    const { data: authData, error: authError } = await supabase.auth.getSession()

    console.log('Auth test result:', { authData, authError })

    // Test database connection - try to call a function that exists
    const { data, error } = await supabase.rpc('check_reservation_conflict', {
      p_room_id: '00000000-0000-0000-0000-000000000000',
      p_start_date: '2025-01-01',
      p_end_date: '2025-01-01',
      p_start_time: '10:00:00',
      p_end_time: '11:00:00'
    })

    if (error) {
      console.error('Database function test failed:', error)
      // If function fails, the schema might not be fully applied
      return { success: false, error }
    }

    console.log('Database connection and schema test successful:', data)
    return { success: true, data }
  } catch (err) {
    console.error('Supabase connection test error:', err)
    return { success: false, error: err }
  }
}

// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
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
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'staff' | 'member'
          institution?: string | null
          member_id?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'staff' | 'member'
          institution?: string | null
          member_id?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      rooms: {
        Row: {
          id: string
          name: string
          type: 'library_theater' | 'aula_full' | 'aula_half' | 'inklusi_sosial' | 'ruang_rapat' | 'library_tour' | 'library_stage_outdoor'
          capacity: number
          description: string | null
          facilities: string[]
          rules: string | null
          images: string[]
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'library_theater' | 'aula_full' | 'aula_half' | 'inklusi_sosial' | 'ruang_rapat' | 'library_tour' | 'library_stage_outdoor'
          capacity: number
          description?: string | null
          facilities?: string[]
          rules?: string | null
          images?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'library_theater' | 'aula_full' | 'aula_half' | 'inklusi_sosial' | 'ruang_rapat' | 'library_tour' | 'library_stage_outdoor'
          capacity?: number
          description?: string | null
          facilities?: string[]
          rules?: string | null
          images?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      reservations: {
        Row: {
          id: string
          user_id: string
          room_id: string
          event_name: string
          start_date: string
          end_date: string
          start_time: string
          end_time: string
          estimated_guests: number
          institution: string
          additional_notes: string | null
          status: 'pending' | 'approved' | 'rejected' | 'completed'
          rejection_reason: string | null
          approved_by: string | null
          approved_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          room_id: string
          event_name: string
          start_date: string
          end_date: string
          start_time: string
          end_time: string
          estimated_guests: number
          institution: string
          additional_notes?: string | null
          status?: 'pending' | 'approved' | 'rejected' | 'completed'
          rejection_reason?: string | null
          approved_by?: string | null
          approved_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          room_id?: string
          event_name?: string
          start_date?: string
          end_date?: string
          start_time?: string
          end_time?: string
          estimated_guests?: number
          institution?: string
          additional_notes?: string | null
          status?: 'pending' | 'approved' | 'rejected' | 'completed'
          rejection_reason?: string | null
          approved_by?: string | null
          approved_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'staff' | 'member'
      room_type: 'library_theater' | 'aula_full' | 'aula_half' | 'inklusi_sosial' | 'ruang_rapat' | 'library_tour' | 'library_stage_outdoor'
      reservation_status: 'pending' | 'approved' | 'rejected' | 'completed'
    }
  }
}