'use client'
import React, { useEffect, useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ImageList,
  ImageListItem,
  Skeleton,
  Alert,
  Breadcrumbs,
  Link as MuiLink,
} from '@mui/material'
import {
  ArrowBack,
  People,
  CheckCircle,
  Info,
  BookOnline,
  Share,
  Favorite,
  FavoriteBorder,
  AccessTime,
  LocationOn,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import { useRoomStore, getRoomTypeLabel, getRoomTypeIcon, getRoomTypeColor } from '@/stores/roomStore'
import { useAuth } from '@/stores/authStore'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface RoomDetailPageProps {
  params: {
    id: string
  }
}

export default function RoomDetailPage({ params }: RoomDetailPageProps) {
  const { selectedRoom, loading, error, fetchRoomById } = useRoomStore()
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchRoomById(params.id)
    }
  }, [params.id, fetchRoomById])

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: selectedRoom?.name,
          text: selectedRoom?.description || '',
          url: window.location.href,
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      // You could show a toast notification here
    }
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite)
    // Here you would typically save to user preferences
  }

  if (loading) {
    return (
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Skeleton variant="text" width={200} height={40} sx={{ mb: 2 }} />
          <Grid container spacing={4}>
            <Grid item xs={12} md={8}>
              <Skeleton variant="rectangular" height={400} sx={{ mb: 3 }} />
              <Skeleton variant="text" height={40} />
              <Skeleton variant="text" height={20} />
              <Skeleton variant="text" height={20} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          </Grid>
        </Container>
      </MainLayout>
    )
  }

  if (error || !selectedRoom) {
    return (
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 4 }}>
            {error || 'Ruangan tidak ditemukan'}
          </Alert>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => router.back()}
          >
            Kembali
          </Button>
        </Container>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 3 }}>
          <MuiLink component={Link} href="/" color="inherit">
            Beranda
          </MuiLink>
          <MuiLink component={Link} href="/rooms" color="inherit">
            Ruangan
          </MuiLink>
          <Typography color="text.primary">{selectedRoom.name}</Typography>
        </Breadcrumbs>

        {/* Back Button */}
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => router.back()}
          sx={{ mb: 3 }}
        >
          Kembali
        </Button>

        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Room Images */}
            <Box sx={{ mb: 4 }}>
              {selectedRoom.images.length > 0 ? (
                <ImageList variant="quilted" cols={4} rowHeight={200}>
                  {selectedRoom.images.map((image, index) => (
                    <ImageListItem
                      key={index}
                      cols={index === 0 ? 2 : 1}
                      rows={index === 0 ? 2 : 1}
                    >
                      <img
                        src={image}
                        alt={`${selectedRoom.name} ${index + 1}`}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: 8,
                        }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              ) : (
                <Box
                  sx={{
                    height: 400,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: getRoomTypeColor(selectedRoom.type),
                    color: 'white',
                    borderRadius: 2,
                    fontSize: 120,
                  }}
                >
                  {getRoomTypeIcon(selectedRoom.type)}
                </Box>
              )}
            </Box>

            {/* Room Info */}
            <Box sx={{ mb: 4 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
                    {selectedRoom.name}
                  </Typography>
                  <Chip
                    label={getRoomTypeLabel(selectedRoom.type)}
                    sx={{
                      bgcolor: getRoomTypeColor(selectedRoom.type),
                      color: 'white',
                      mb: 2,
                    }}
                  />
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={isFavorite ? <Favorite /> : <FavoriteBorder />}
                    onClick={toggleFavorite}
                    color={isFavorite ? 'error' : 'inherit'}
                  >
                    {isFavorite ? 'Tersimpan' : 'Simpan'}
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Share />}
                    onClick={handleShare}
                  >
                    Bagikan
                  </Button>
                </Stack>
              </Stack>

              <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
                {selectedRoom.description || 'Tidak ada deskripsi tersedia untuk ruangan ini.'}
              </Typography>

              {/* Quick Info */}
              <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={6} sm={3}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <People color="primary" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedRoom.capacity}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Kapasitas
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <LocationOn color="primary" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Aktif
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <AccessTime color="primary" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      24/7
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tersedia
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <CheckCircle color="primary" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedRoom.facilities.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Fasilitas
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Box>

            {/* Facilities */}
            {selectedRoom.facilities.length > 0 && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                  Fasilitas Tersedia
                </Typography>
                <Grid container spacing={1}>
                  {selectedRoom.facilities.map((facility, index) => (
                    <Grid item key={index}>
                      <Chip
                        label={facility}
                        variant="outlined"
                        icon={<CheckCircle />}
                        sx={{ mb: 1 }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* Rules */}
            {selectedRoom.rules && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                  Aturan Penggunaan
                </Typography>
                <Card variant="outlined" sx={{ p: 3 }}>
                  <Stack direction="row" spacing={2}>
                    <Info color="info" />
                    <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                      {selectedRoom.rules}
                    </Typography>
                  </Stack>
                </Card>
              </Box>
            )}
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <Card sx={{ position: 'sticky', top: 24 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Reservasi Ruangan
                </Typography>
                
                <Divider sx={{ my: 2 }} />

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Kapasitas Maksimal
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedRoom.capacity} orang
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Tipe Ruangan
                    </Typography>
                    <Typography variant="body1">
                      {getRoomTypeLabel(selectedRoom.type)}
                    </Typography>
                  </Box>

                  <Divider />

                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    startIcon={<BookOnline />}
                    component={Link}
                    href={isAuthenticated ? `/rooms/${selectedRoom.id}/book` : '/auth/login'}
                    sx={{ py: 1.5 }}
                  >
                    {isAuthenticated ? 'Buat Reservasi' : 'Login untuk Reservasi'}
                  </Button>

                  {!isAuthenticated && (
                    <Typography variant="body2" color="text.secondary" textAlign="center">
                      Anda perlu login untuk membuat reservasi
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card sx={{ mt: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Butuh Bantuan?
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Tim kami siap membantu Anda dengan reservasi ruangan
                </Typography>
                <Stack spacing={1}>
                  <Button variant="outlined" fullWidth href="mailto:info@library.com">
                    Email Kami
                  </Button>
                  <Button variant="outlined" fullWidth href="tel:+62123456789">
                    Telepon
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </MainLayout>
  )
}