import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export interface Room {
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

interface RoomState {
  rooms: Room[]
  loading: boolean
  error: string | null
  selectedRoom: Room | null
  fetchRooms: () => Promise<void>
  fetchRoomById: (id: string) => Promise<Room | null>
  createRoom: (room: Omit<Room, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error: any }>
  updateRoom: (id: string, updates: Partial<Room>) => Promise<{ error: any }>
  deleteRoom: (id: string) => Promise<{ error: any }>
  setSelectedRoom: (room: Room | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useRoomStore = create<RoomState>((set, get) => ({
  rooms: [],
  loading: false,
  error: null,
  selectedRoom: null,

  fetchRooms: async () => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (error) {
        set({ error: error.message, loading: false })
        return
      }

      set({ rooms: data || [], loading: false })
    } catch (error) {
      set({ error: 'Failed to fetch rooms', loading: false })
    }
  },

  fetchRoomById: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        set({ error: error.message, loading: false })
        return null
      }

      set({ selectedRoom: data, loading: false })
      return data
    } catch (error) {
      set({ error: 'Failed to fetch room', loading: false })
      return null
    }
  },

  createRoom: async (room) => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('rooms')
        .insert(room)
        .select()
        .single()

      if (error) {
        set({ error: error.message, loading: false })
        return { error }
      }

      // Refresh rooms list
      get().fetchRooms()
      set({ loading: false })
      return { error: null }
    } catch (error) {
      set({ error: 'Failed to create room', loading: false })
      return { error }
    }
  },

  updateRoom: async (id: string, updates) => {
    set({ loading: true, error: null })
    
    try {
      const { data, error } = await supabase
        .from('rooms')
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

      // Update rooms list
      const { rooms } = get()
      const updatedRooms = rooms.map(room => 
        room.id === id ? data : room
      )
      set({ rooms: updatedRooms, loading: false })
      
      return { error: null }
    } catch (error) {
      set({ error: 'Failed to update room', loading: false })
      return { error }
    }
  },

  deleteRoom: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      const { error } = await supabase
        .from('rooms')
        .update({ is_active: false })
        .eq('id', id)

      if (error) {
        set({ error: error.message, loading: false })
        return { error }
      }

      // Remove from rooms list
      const { rooms } = get()
      const filteredRooms = rooms.filter(room => room.id !== id)
      set({ rooms: filteredRooms, loading: false })
      
      return { error: null }
    } catch (error) {
      set({ error: 'Failed to delete room', loading: false })
      return { error }
    }
  },

  setSelectedRoom: (room: Room | null) => set({ selectedRoom: room }),
  setLoading: (loading: boolean) => set({ loading }),
  setError: (error: string | null) => set({ error }),
}))

// Helper functions for room types
export const getRoomTypeLabel = (type: Room['type']): string => {
  const labels = {
    library_theater: 'Library Theater',
    aula_full: 'Aula Gedung (Full)',
    aula_half: 'Aula Gedung (Setengah)',
    inklusi_sosial: 'Ruang Inklusi Sosial',
    ruang_rapat: 'Ruang Rapat',
    library_tour: 'Library Tour',
    library_stage_outdoor: 'Library Stage Outdoor',
  }
  return labels[type]
}

export const getRoomTypeIcon = (type: Room['type']): string => {
  const icons = {
    library_theater: '🎭',
    aula_full: '🏢',
    aula_half: '🏛️',
    inklusi_sosial: '♿',
    ruang_rapat: '💼',
    library_tour: '🚶',
    library_stage_outdoor: '🌳',
  }
  return icons[type]
}

export const getRoomTypeColor = (type: Room['type']): string => {
  const colors = {
    library_theater: '#e91e63',
    aula_full: '#2196f3',
    aula_half: '#3f51b5',
    inklusi_sosial: '#4caf50',
    ruang_rapat: '#ff9800',
    library_tour: '#9c27b0',
    library_stage_outdoor: '#8bc34a',
  }
  return colors[type]
}