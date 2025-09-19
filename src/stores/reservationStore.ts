import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export interface Reservation {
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
  // Relations
  room?: {
    id: string
    name: string
    type: string
    capacity: number
  }
  user?: {
    id: string
    full_name: string
    email: string
    institution: string
  }
}

export interface CreateReservationData {
  room_id: string
  event_name: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
  estimated_guests: number
  institution: string
  additional_notes?: string
}

interface ReservationState {
  reservations: Reservation[]
  userReservations: Reservation[]
  loading: boolean
  error: string | null
  selectedReservation: Reservation | null
  
  // Actions
  fetchReservations: () => Promise<void>
  fetchUserReservations: (userId: string) => Promise<void>
  fetchReservationById: (id: string) => Promise<Reservation | null>
  createReservation: (data: CreateReservationData) => Promise<{ error: any; data?: Reservation }>
  updateReservation: (id: string, updates: Partial<Reservation>) => Promise<{ error: any }>
  approveReservation: (id: string, approvedBy: string) => Promise<{ error: any }>
  rejectReservation: (id: string, reason: string, rejectedBy: string) => Promise<{ error: any }>
  completeReservation: (id: string) => Promise<{ error: any }>
  cancelReservation: (id: string) => Promise<{ error: any }>
  checkAvailability: (roomId: string, startDate: string, endDate: string, startTime: string, endTime: string, excludeId?: string) => Promise<boolean>
  
  // Setters
  setSelectedReservation: (reservation: Reservation | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useReservationStore = create<ReservationState>((set, get) => ({
  reservations: [],
  userReservations: [],
  loading: false,
  error: null,
  selectedReservation: null,

  fetchReservations: async () => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select(`
          *,
          room:rooms(id, name, type, capacity),
          user:profiles(id, full_name, email, institution)
        `)
        .order('created_at', { ascending: false })

      if (error) {
        set({ error: error.message, loading: false })
        return
      }

      set({ reservations: data || [], loading: false })
    } catch (error) {
      set({ error: 'Failed to fetch reservations', loading: false })
    }
  },

  fetchUserReservations: async (userId: string) => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select(`
          *,
          room:rooms(id, name, type, capacity)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        set({ error: error.message, loading: false })
        return
      }

      set({ userReservations: data || [], loading: false })
    } catch (error) {
      set({ error: 'Failed to fetch user reservations', loading: false })
    }
  },

  fetchReservationById: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select(`
          *,
          room:rooms(id, name, type, capacity),
          user:profiles(id, full_name, email, institution)
        `)
        .eq('id', id)
        .single()

      if (error) {
        set({ error: error.message, loading: false })
        return null
      }

      set({ selectedReservation: data, loading: false })
      return data
    } catch (error) {
      set({ error: 'Failed to fetch reservation', loading: false })
      return null
    }
  },

  createReservation: async (data: CreateReservationData) => {
    set({ loading: true, error: null })
    
    try {
      // Check availability first
      const isAvailable = await get().checkAvailability(
        data.room_id,
        data.start_date,
        data.end_date,
        data.start_time,
        data.end_time
      )

      if (!isAvailable) {
        set({ error: 'Ruangan tidak tersedia pada waktu yang dipilih', loading: false })
        return { error: new Error('Room not available') }
      }

      const { data: reservation, error } = await supabase
        .from('reservations')
        .insert({
          ...data,
          status: 'pending',
        })
        .select(`
          *,
          room:rooms(id, name, type, capacity)
        `)
        .single()

      if (error) {
        set({ error: error.message, loading: false })
        return { error }
      }

      // Update user reservations
      const { userReservations } = get()
      set({ 
        userReservations: [reservation, ...userReservations],
        loading: false 
      })
      
      return { error: null, data: reservation }
    } catch (error) {
      set({ error: 'Failed to create reservation', loading: false })
      return { error }
    }
  },

  updateReservation: async (id: string, updates) => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('reservations')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        set({ error: error.message, loading: false })
        return { error }
      }

      // Update reservations list
      const { reservations, userReservations } = get()
      const updatedReservations = reservations.map(res => 
        res.id === id ? { ...res, ...data } : res
      )
      const updatedUserReservations = userReservations.map(res => 
        res.id === id ? { ...res, ...data } : res
      )
      
      set({ 
        reservations: updatedReservations,
        userReservations: updatedUserReservations,
        loading: false 
      })
      
      return { error: null }
    } catch (error) {
      set({ error: 'Failed to update reservation', loading: false })
      return { error }
    }
  },

  approveReservation: async (id: string, approvedBy: string) => {
    return get().updateReservation(id, {
      status: 'approved',
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
    })
  },

  rejectReservation: async (id: string, reason: string, rejectedBy: string) => {
    return get().updateReservation(id, {
      status: 'rejected',
      rejection_reason: reason,
      approved_by: rejectedBy,
      approved_at: new Date().toISOString(),
    })
  },

  completeReservation: async (id: string) => {
    return get().updateReservation(id, {
      status: 'completed',
    })
  },

  cancelReservation: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      const { error } = await supabase
        .from('reservations')
        .delete()
        .eq('id', id)

      if (error) {
        set({ error: error.message, loading: false })
        return { error }
      }

      // Remove from lists
      const { reservations, userReservations } = get()
      const filteredReservations = reservations.filter(res => res.id !== id)
      const filteredUserReservations = userReservations.filter(res => res.id !== id)
      
      set({ 
        reservations: filteredReservations,
        userReservations: filteredUserReservations,
        loading: false 
      })
      
      return { error: null }
    } catch (error) {
      set({ error: 'Failed to cancel reservation', loading: false })
      return { error }
    }
  },

  checkAvailability: async (roomId: string, startDate: string, endDate: string, startTime: string, endTime: string, excludeId?: string) => {
    try {
      const { data, error } = await supabase.rpc('check_reservation_conflict', {
        p_room_id: roomId,
        p_start_date: startDate,
        p_end_date: endDate,
        p_start_time: startTime,
        p_end_time: endTime,
        p_reservation_id: excludeId || null,
      })

      if (error) {
        console.error('Error checking availability:', error)
        return false
      }

      return !data // Function returns true if there's a conflict, so we invert it
    } catch (error) {
      console.error('Error checking availability:', error)
      return false
    }
  },

  setSelectedReservation: (reservation: Reservation | null) => set({ selectedReservation: reservation }),
  setLoading: (loading: boolean) => set({ loading }),
  setError: (error: string | null) => set({ error }),
}))

// Helper functions
export const getStatusLabel = (status: Reservation['status']): string => {
  const labels = {
    pending: 'Menunggu Persetujuan',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    completed: 'Selesai',
  }
  return labels[status]
}

export const getStatusColor = (status: Reservation['status']): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
  const colors = {
    pending: 'warning',
    approved: 'success',
    rejected: 'error',
    completed: 'info',
  }
  return colors[status] as any
}

export const canEditReservation = (reservation: Reservation): boolean => {
  return reservation.status === 'pending'
}

export const canCancelReservation = (reservation: Reservation): boolean => {
  return reservation.status === 'pending' || reservation.status === 'approved'
}