'use client'
import React from 'react'
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Container,
  Chip,
  Stack,
  Paper,
  useTheme,
} from '@mui/material'
import {
  EventSeat,
  Groups,
  AccessTime,
  CheckCircle,
  ArrowForward,
  MenuBook,
  Business,
  Accessible,
  VideoCall,
  Park as Outdoor,
  Theaters as Theater,
  MeetingRoom,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import { useAuth } from '@/stores/authStore'

const roomTypes = [
  {
    id: 'library_theater',
    name: 'Library Theater',
    capacity: '100-200 orang',
    icon: <Theater sx={{ fontSize: 40 }} />,
    features: ['Proyektor', 'Sound System', 'Stage', 'AC'],
    description: 'Theater modern dengan peralatan audio-visual canggih',
    image: '/images/theater.jpg',
  },
  {
    id: 'aula_full',
    name: 'Aula Gedung (Full)',
    capacity: '300+ orang',
    icon: <Business sx={{ fontSize: 40 }} />,
    features: ['AC', 'Sound System', 'Catering Facility', 'Stage'],
    description: 'Aula besar untuk konferensi dan acara besar',
    image: '/images/aula-full.jpg',
  },
  {
    id: 'aula_half',
    name: 'Aula Gedung (Setengah)',
    capacity: '150 orang',
    icon: <Groups sx={{ fontSize: 40 }} />,
    features: ['AC', 'Sound System', 'Partisi Fleksibel', 'WiFi'],
    description: 'Setengah bagian aula dengan partisi fleksibel',
    image: '/images/aula-half.jpg',
  },
  {
    id: 'inklusi_sosial',
    name: 'Ruang Inklusi Sosial',
    capacity: '30 orang',
    icon: <Accessible sx={{ fontSize: 40 }} />,
    features: ['Wheelchair Accessible', 'Assistive Technology', 'AC'],
    description: 'Ruang pertemuan yang dapat diakses untuk program komunitas',
    image: '/images/inklusi.jpg',
  },
  {
    id: 'ruang_rapat',
    name: 'Ruang Rapat',
    capacity: '20 orang',
    icon: <VideoCall sx={{ fontSize: 40 }} />,
    features: ['Video Conference', 'Whiteboard', 'AC', 'WiFi'],
    description: 'Ruang rapat profesional dengan fasilitas video conference',
    image: '/images/rapat.jpg',
  },
  {
    id: 'library_stage_outdoor',
    name: 'Library Stage Outdoor',
    capacity: '200 orang',
    icon: <Outdoor sx={{ fontSize: 40 }} />,
    features: ['Outdoor Stage', 'Sound System', 'Lighting'],
    description: 'Panggung terbuka untuk acara outdoor dan pertunjukan',
    image: '/images/outdoor.jpg',
  },
]

const features = [
  {
    icon: <EventSeat color="primary" sx={{ fontSize: 48 }} />,
    title: 'Reservasi Mudah',
    description: 'Sistem booking online yang mudah dan intuitif untuk semua jenis ruangan perpustakaan.',
  },
  {
    icon: <AccessTime color="primary" sx={{ fontSize: 48 }} />,
    title: 'Real-time Availability',
    description: 'Cek ketersediaan ruangan secara real-time dan hindari konflik jadwal.',
  },
  {
    icon: <CheckCircle color="primary" sx={{ fontSize: 48 }} />,
    title: 'Approval System',
    description: 'Sistem persetujuan yang terstruktur dengan notifikasi otomatis.',
  },
  {
    icon: <Groups color="primary" sx={{ fontSize: 48 }} />,
    title: 'Multi-User Support',
    description: 'Mendukung berbagai jenis pengguna dengan role-based access control.',
  },
]

export default function HomePage() {
  const theme = useTheme()
  const { isAuthenticated } = useAuth()

  return (
    <MainLayout maxWidth={false} disableGutters>
      {/* Hero Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white',
          py: { xs: 8, md: 12 },
          px: 3,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant="h2"
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                  mb: 3,
                }}
              >
                Sistem Reservasi Ruangan Perpustakaan
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  mb: 4,
                  opacity: 0.9,
                  lineHeight: 1.6,
                }}
              >
                Platform enterprise untuk mengelola reservasi ruangan perpustakaan dengan mudah, 
                efisien, dan terintegrasi. Dukung berbagai jenis acara dengan fasilitas terlengkap.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  component={Link}
                  href={isAuthenticated ? "/rooms" : "/auth/login"}
                  sx={{
                    bgcolor: 'white',
                    color: 'primary.main',
                    '&:hover': {
                      bgcolor: 'grey.100',
                    },
                    py: 1.5,
                    px: 4,
                  }}
                >
                  {isAuthenticated ? 'Lihat Ruangan' : 'Mulai Reservasi'}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  component={Link}
                  href="/rooms"
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': {
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                    py: 1.5,
                    px: 4,
                  }}
                >
                  Jelajahi Ruangan
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <MenuBook sx={{ fontSize: { xs: 200, md: 300 }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          component="h2"
          textAlign="center"
          gutterBottom
          sx={{ mb: 6, fontWeight: 600 }}
        >
          Mengapa Memilih Sistem Kami?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: 'center',
                  height: '100%',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[8],
                  },
                }}
              >
                <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Room Types Section */}
      <Box sx={{ bgcolor: 'background.default', py: 8 }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            component="h2"
            textAlign="center"
            gutterBottom
            sx={{ mb: 6, fontWeight: 600 }}
          >
            Jenis Ruangan Tersedia
          </Typography>
          <Grid container spacing={4}>
            {roomTypes.map((room) => (
              <Grid item xs={12} sm={6} md={4} key={room.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: theme.shadows[12],
                    },
                  }}
                >
                  <CardMedia
                    sx={{
                      height: 200,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'primary.main',
                      color: 'white',
                    }}
                  >
                    {room.icon}
                  </CardMedia>
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {room.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {room.description}
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Chip
                        label={`Kapasitas: ${room.capacity}`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                      {room.features.slice(0, 3).map((feature, index) => (
                        <Chip
                          key={index}
                          label={feature}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {room.features.length > 3 && (
                        <Chip
                          label={`+${room.features.length - 3} lainnya`}
                          size="small"
                          variant="outlined"
                          color="secondary"
                        />
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Box sx={{ textAlign: 'center', mt: 6 }}>
            <Button
              variant="contained"
              size="large"
              component={Link}
              href="/rooms"
              endIcon={<ArrowForward />}
              sx={{ py: 1.5, px: 4 }}
            >
              Lihat Semua Ruangan
            </Button>
          </Box>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Paper
          sx={{
            p: 6,
            textAlign: 'center',
            background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
            color: 'white',
            borderRadius: 4,
          }}
        >
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Siap Memulai Reservasi?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Bergabunglah dengan sistem reservasi perpustakaan yang modern dan efisien
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
          >
            <Button
              variant="contained"
              size="large"
              component={Link}
              href={isAuthenticated ? "/rooms" : "/auth/register"}
              sx={{
                bgcolor: 'white',
                color: 'info.main',
                '&:hover': {
                  bgcolor: 'grey.100',
                },
                py: 1.5,
                px: 4,
              }}
            >
              {isAuthenticated ? 'Buat Reservasi' : 'Daftar Sekarang'}
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={Link}
              href="/about"
              sx={{
                borderColor: 'white',
                color: 'white',
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
                py: 1.5,
                px: 4,
              }}
            >
              Pelajari Lebih Lanjut
            </Button>
          </Stack>
        </Paper>
      </Container>
    </MainLayout>
  )
}
