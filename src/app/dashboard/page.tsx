'use client'
import React, { useEffect } from 'react'
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Stack,
  Alert,
  Avatar,
  Divider,
  Chip,
  Paper,
} from '@mui/material'
import {
  Event,
  Add,
  CalendarToday,
  CheckCircle,
  Error,
  HourglassEmpty,
  Info,
  Person,
  Business,
  Email,
  Phone,
  Badge,
  Edit,
  Visibility,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import { useReservationStore, getStatusLabel, getStatusColor } from '@/stores/reservationStore'
import { useAuth } from '@/stores/authStore'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'

export default function DashboardPage() {
  const { userReservations, loading, error, fetchUserReservations } = useReservationStore()
  const { user, profile, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login')
      return
    }
    
    if (user) {
      fetchUserReservations(user.id)
    }
  }, [user, isAuthenticated, fetchUserReservations, router])

  // Filter reservations by status
  const pendingReservations = userReservations.filter(r => r.status === 'pending')
  const approvedReservations = userReservations.filter(r => r.status === 'approved')
  const completedReservations = userReservations.filter(r => r.status === 'completed')
  const rejectedReservations = userReservations.filter(r => r.status === 'rejected')

  // Upcoming reservations (approved and in the future)
  const upcomingReservations = approvedReservations.filter(r => 
    dayjs(r.start_date).isAfter(dayjs(), 'day') || 
    (dayjs(r.start_date).isSame(dayjs(), 'day') && dayjs(`${r.start_date} ${r.start_time}`).isAfter(dayjs()))
  )

  // Recent reservations (last 5)
  const recentReservations = userReservations.slice(0, 5)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <HourglassEmpty />
      case 'approved': return <CheckCircle />
      case 'rejected': return <Error />
      case 'completed': return <Info />
      default: return <Info />
    }
  }

  if (!isAuthenticated) {
    return null
  }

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
        {/* Welcome Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Selamat Datang, {profile?.full_name || 'User'}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Kelola reservasi ruangan perpustakaan Anda dengan mudah
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Left Column - Stats and Quick Actions */}
          <Grid xs={12} md={8}>
            {/* Quick Stats */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid xs={6} sm={3}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 3 }}>
                    <HourglassEmpty color="warning" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 600, color: 'warning.main' }}>
                      {pendingReservations.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Menunggu
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid xs={6} sm={3}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 3 }}>
                    <CheckCircle color="success" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 600, color: 'success.main' }}>
                      {approvedReservations.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Disetujui
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid xs={6} sm={3}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 3 }}>
                    <Info color="info" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 600, color: 'info.main' }}>
                      {completedReservations.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Selesai
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid xs={6} sm={3}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 3 }}>
                    <Event color="primary" sx={{ fontSize: 32, mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {userReservations.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Quick Actions */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Aksi Cepat
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    component={Link}
                    href="/rooms"
                    size="large"
                    fullWidth
                  >
                    Buat Reservasi Baru
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Visibility />}
                    component={Link}
                    href="/my-bookings"
                    size="large"
                    fullWidth
                  >
                    Lihat Semua Reservasi
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CalendarToday />}
                    component={Link}
                    href="/rooms"
                    size="large"
                    fullWidth
                  >
                    Jelajahi Ruangan
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Recent Reservations */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Reservasi Terbaru
                  </Typography>
                  <Button
                    component={Link}
                    href="/my-bookings"
                    size="small"
                  >
                    Lihat Semua
                  </Button>
                </Box>

                {loading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <Box key={index} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            Loading...
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))
                ) : recentReservations.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Event sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary">
                      Belum ada reservasi
                    </Typography>
                  </Box>
                ) : (
                  recentReservations.map((reservation) => (
                    <Box
                      key={reservation.id}
                      sx={{
                        mb: 2,
                        p: 2,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 500, mb: 0.5 }}>
                            {reservation.event_name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {reservation.room?.name} • {dayjs(reservation.start_date).format('DD MMM YYYY')}
                          </Typography>
                          <Chip
                            icon={getStatusIcon(reservation.status)}
                            label={getStatusLabel(reservation.status)}
                            color={getStatusColor(reservation.status)}
                            size="small"
                          />
                        </Box>
                        <Button
                          size="small"
                          component={Link}
                          href={`/reservations/${reservation.id}`}
                        >
                          Detail
                        </Button>
                      </Box>
                    </Box>
                  ))
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Right Column - Profile and Upcoming */}
          <Grid xs={12} md={4}>
            {/* Profile Card */}
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar
                    src={profile?.avatar_url || undefined}
                    sx={{ width: 64, height: 64 }}
                  >
                    {profile?.full_name?.charAt(0) || user?.email?.charAt(0)}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {profile?.full_name || 'User'}
                    </Typography>
                    <Chip
                      label={profile?.role?.toUpperCase()}
                      size="small"
                      color="primary"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>

                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email fontSize="small" color="action" />
                    <Typography variant="body2">{user?.email}</Typography>
                  </Box>
                  {profile?.institution && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Business fontSize="small" color="action" />
                      <Typography variant="body2">{profile.institution}</Typography>
                    </Box>
                  )}
                  {profile?.phone && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone fontSize="small" color="action" />
                      <Typography variant="body2">{profile.phone}</Typography>
                    </Box>
                  )}
                  {profile?.member_id && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Badge fontSize="small" color="action" />
                      <Typography variant="body2">ID: {profile.member_id}</Typography>
                    </Box>
                  )}
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Button
                  variant="outlined"
                  startIcon={<Edit />}
                  component={Link}
                  href="/profile"
                  fullWidth
                >
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Upcoming Reservations */}
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Reservasi Mendatang
                </Typography>

                {upcomingReservations.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <CalendarToday sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Tidak ada reservasi mendatang
                    </Typography>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Add />}
                      component={Link}
                      href="/rooms"
                    >
                      Buat Reservasi
                    </Button>
                  </Box>
                ) : (
                  <Stack spacing={2}>
                    {upcomingReservations.slice(0, 3).map((reservation) => (
                      <Paper
                        key={reservation.id}
                        variant="outlined"
                        sx={{ p: 2 }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                          {reservation.event_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                          {reservation.room?.name}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption">
                            {dayjs(reservation.start_date).format('DD MMM')} • {reservation.start_time}
                          </Typography>
                          <Chip
                            label={getStatusLabel(reservation.status)}
                            color={getStatusColor(reservation.status)}
                            size="small"
                          />
                        </Box>
                      </Paper>
                    ))}
                    {upcomingReservations.length > 3 && (
                      <Button
                        variant="text"
                        component={Link}
                        href="/my-bookings"
                        size="small"
                      >
                        Lihat {upcomingReservations.length - 3} lainnya
                      </Button>
                    )}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Pending Reservations Alert */}
        {pendingReservations.length > 0 && (
          <Alert 
            severity="info" 
            sx={{ mt: 4 }}
            action={
              <Button 
                color="inherit" 
                size="small"
                component={Link}
                href="/my-bookings"
              >
                Lihat Detail
              </Button>
            }
          >
            Anda memiliki {pendingReservations.length} reservasi yang sedang menunggu persetujuan admin.
          </Alert>
        )}

        {/* Quick Tips */}
        <Card sx={{ mt: 4, bgcolor: 'primary.50', borderLeft: 4, borderColor: 'primary.main' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
              Tips Reservasi
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2">
                • Reservasi dapat dibuat minimal untuk besok (tidak bisa hari ini)
              </Typography>
              <Typography variant="body2">
                • Pastikan jumlah tamu tidak melebihi kapasitas ruangan
              </Typography>
              <Typography variant="body2">
                • Sertakan informasi lengkap tentang acara untuk mempercepat persetujuan
              </Typography>
              <Typography variant="body2">
                • Hubungi admin jika ada kebutuhan khusus atau pertanyaan
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </MainLayout>
  )
}