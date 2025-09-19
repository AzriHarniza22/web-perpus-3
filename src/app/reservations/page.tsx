'use client'
import React, { useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Button,
  Chip,
} from '@mui/material'
import {
  CalendarToday,
  FilterList,
  Refresh,
  Add,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import ReservationCalendar from '@/components/calendar/ReservationCalendar'
import { useRoomStore, getRoomTypeLabel } from '@/stores/roomStore'
import { useAuth } from '@/stores/authStore'
import Link from 'next/link'

export default function ReservationsPage() {
  const { rooms } = useRoomStore()
  const { isAuthenticated } = useAuth()
  const [selectedRoom, setSelectedRoom] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar')

  return (
    <MainLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Kalender Reservasi
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Lihat jadwal reservasi ruangan perpustakaan secara real-time
          </Typography>
        </Box>

        {/* Filters and Actions */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', md: 'center' }}
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel>Filter Ruangan</InputLabel>
                  <Select
                    value={selectedRoom}
                    label="Filter Ruangan"
                    onChange={(e) => setSelectedRoom(e.target.value)}
                    startAdornment={<FilterList sx={{ mr: 1 }} />}
                  >
                    <MenuItem value="all">Semua Ruangan</MenuItem>
                    {rooms.map((room) => (
                      <MenuItem key={room.id} value={room.id}>
                        {room.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Stack direction="row" spacing={1}>
                  <Chip
                    label="Kalender"
                    color={viewMode === 'calendar' ? 'primary' : 'default'}
                    onClick={() => setViewMode('calendar')}
                    clickable
                  />
                  <Chip
                    label="Daftar"
                    color={viewMode === 'list' ? 'primary' : 'default'}
                    onClick={() => setViewMode('list')}
                    clickable
                  />
                </Stack>
              </Stack>

              <Stack direction="row" spacing={2}>
                {isAuthenticated && (
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    component={Link}
                    href="/rooms"
                  >
                    Buat Reservasi
                  </Button>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Calendar View */}
        {viewMode === 'calendar' && (
          <ReservationCalendar
            roomId={selectedRoom === 'all' ? undefined : selectedRoom}
            showAllRooms={selectedRoom === 'all'}
            height={700}
          />
        )}

        {/* List View - TODO: Implement list view */}
        {viewMode === 'list' && (
          <Card>
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <CalendarToday sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                List View
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tampilan daftar akan segera tersedia
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* Info Cards */}
        <Grid container spacing={3} sx={{ mt: 4 }}>
          <Grid xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <CalendarToday color="primary" sx={{ fontSize: 40, mb: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Real-time Updates
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Kalender diperbarui secara real-time untuk menampilkan status reservasi terkini
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <FilterList color="primary" sx={{ fontSize: 40, mb: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Filter Fleksibel
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Filter berdasarkan ruangan tertentu atau lihat semua reservasi sekaligus
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Add color="primary" sx={{ fontSize: 40, mb: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Booking Mudah
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Klik tanggal di kalender atau gunakan tombol "Buat Reservasi" untuk booking baru
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </MainLayout>
  )
}