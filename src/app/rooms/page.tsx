'use client'
import React, { useEffect, useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Avatar,
  Skeleton,
  Alert,
} from '@mui/material'
import {
  Search,
  People,
  LocationOn,
  AccessTime,
  FilterList,
  BookOnline,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import { useRoomStore, getRoomTypeLabel, getRoomTypeIcon, getRoomTypeColor } from '@/stores/roomStore'
import { useAuth } from '@/stores/authStore'
import Link from 'next/link'

export default function RoomsPage() {
  const { rooms, loading, error, fetchRooms } = useRoomStore()
  const { isAuthenticated } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterCapacity, setFilterCapacity] = useState<string>('all')

  useEffect(() => {
    fetchRooms()
  }, [fetchRooms])

  // Filter rooms based on search and filters
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getRoomTypeLabel(room.type).toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = filterType === 'all' || room.type === filterType
    
    const matchesCapacity = filterCapacity === 'all' || 
                           (filterCapacity === 'small' && room.capacity <= 30) ||
                           (filterCapacity === 'medium' && room.capacity > 30 && room.capacity <= 100) ||
                           (filterCapacity === 'large' && room.capacity > 100)

    return matchesSearch && matchesType && matchesCapacity
  })

  const roomTypes = [
    { value: 'all', label: 'Semua Tipe' },
    { value: 'library_theater', label: 'Library Theater' },
    { value: 'aula_full', label: 'Aula Gedung (Full)' },
    { value: 'aula_half', label: 'Aula Gedung (Setengah)' },
    { value: 'inklusi_sosial', label: 'Ruang Inklusi Sosial' },
    { value: 'ruang_rapat', label: 'Ruang Rapat' },
    { value: 'library_tour', label: 'Library Tour' },
    { value: 'library_stage_outdoor', label: 'Library Stage Outdoor' },
  ]

  const capacityFilters = [
    { value: 'all', label: 'Semua Kapasitas' },
    { value: 'small', label: 'Kecil (≤30 orang)' },
    { value: 'medium', label: 'Sedang (31-100 orang)' },
    { value: 'large', label: 'Besar (>100 orang)' },
  ]

  if (error) {
    return (
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 4 }}>
            {error}
          </Alert>
        </Container>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{ fontWeight: 600, mb: 2 }}
          >
            Ruangan Perpustakaan
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ mb: 4 }}
          >
            Pilih ruangan yang sesuai dengan kebutuhan acara Anda
          </Typography>

          {/* Search and Filters */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <TextField
              fullWidth
              placeholder="Cari ruangan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { md: 400 } }}
            />

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Tipe Ruangan</InputLabel>
              <Select
                value={filterType}
                label="Tipe Ruangan"
                onChange={(e) => setFilterType(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <FilterList />
                  </InputAdornment>
                }
              >
                {roomTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Kapasitas</InputLabel>
              <Select
                value={filterCapacity}
                label="Kapasitas"
                onChange={(e) => setFilterCapacity(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <People />
                  </InputAdornment>
                }
              >
                {capacityFilters.map((filter) => (
                  <MenuItem key={filter.value} value={filter.value}>
                    {filter.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {/* Results count */}
          <Typography variant="body2" color="text.secondary">
            Menampilkan {filteredRooms.length} dari {rooms.length} ruangan
          </Typography>
        </Box>

        {/* Room Cards */}
        <Grid container spacing={3}>
          {loading ? (
            // Loading skeletons
            Array.from({ length: 6 }).map((_, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card sx={{ height: '100%' }}>
                  <Skeleton variant="rectangular" height={200} />
                  <CardContent>
                    <Skeleton variant="text" height={32} />
                    <Skeleton variant="text" height={20} />
                    <Skeleton variant="text" height={20} />
                    <Box sx={{ mt: 2 }}>
                      <Skeleton variant="rectangular" height={36} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : filteredRooms.length === 0 ? (
            <Grid item xs={12}>
              <Box
                sx={{
                  textAlign: 'center',
                  py: 8,
                }}
              >
                <LocationOn sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Tidak ada ruangan ditemukan
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Coba ubah kriteria pencarian atau filter Anda
                </Typography>
              </Box>
            </Grid>
          ) : (
            filteredRooms.map((room) => (
              <Grid item xs={12} sm={6} md={4} key={room.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardMedia
                    sx={{
                      height: 200,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: getRoomTypeColor(room.type),
                      color: 'white',
                      fontSize: 48,
                    }}
                  >
                    {room.images.length > 0 ? (
                      <Box
                        component="img"
                        src={room.images[0]}
                        alt={room.name}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <Typography variant="h2">
                        {getRoomTypeIcon(room.type)}
                      </Typography>
                    )}
                  </CardMedia>

                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Box sx={{ mb: 2 }}>
                      <Typography
                        variant="h6"
                        component="h3"
                        gutterBottom
                        sx={{ fontWeight: 600 }}
                      >
                        {room.name}
                      </Typography>
                      <Chip
                        label={getRoomTypeLabel(room.type)}
                        size="small"
                        sx={{
                          bgcolor: getRoomTypeColor(room.type),
                          color: 'white',
                          mb: 1,
                        }}
                      />
                    </Box>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2, minHeight: 40 }}
                    >
                      {room.description || 'Tidak ada deskripsi tersedia'}
                    </Typography>

                    <Stack spacing={1} sx={{ mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <People fontSize="small" color="action" />
                        <Typography variant="body2">
                          Kapasitas: {room.capacity} orang
                        </Typography>
                      </Box>
                      
                      {room.facilities.length > 0 && (
                        <Box>
                          <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                            Fasilitas:
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {room.facilities.slice(0, 3).map((facility, index) => (
                              <Chip
                                key={index}
                                label={facility}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                            {room.facilities.length > 3 && (
                              <Chip
                                label={`+${room.facilities.length - 3} lainnya`}
                                size="small"
                                variant="outlined"
                                color="secondary"
                              />
                            )}
                          </Box>
                        </Box>
                      )}
                    </Stack>

                    <Stack direction="row" spacing={1}>
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<BookOnline />}
                        component={Link}
                        href={isAuthenticated ? `/rooms/${room.id}/book` : '/auth/login'}
                        sx={{ py: 1 }}
                      >
                        {isAuthenticated ? 'Reservasi' : 'Login untuk Reservasi'}
                      </Button>
                      <Button
                        variant="outlined"
                        component={Link}
                        href={`/rooms/${room.id}`}
                        sx={{ minWidth: 'auto', px: 2 }}
                      >
                        Detail
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>

        {/* Call to Action */}
        {!loading && filteredRooms.length > 0 && (
          <Box sx={{ textAlign: 'center', mt: 6, py: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
              Butuh bantuan memilih ruangan?
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Tim kami siap membantu Anda menemukan ruangan yang tepat untuk acara Anda
            </Typography>
            <Button
              variant="outlined"
              size="large"
              href="mailto:info@library.com"
              sx={{ px: 4 }}
            >
              Hubungi Kami
            </Button>
          </Box>
        )}
      </Container>
    </MainLayout>
  )
}