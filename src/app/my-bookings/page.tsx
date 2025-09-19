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
  Alert,
  Tabs,
  Tab,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Skeleton,
} from '@mui/material'
import {
  Event,
  AccessTime,
  People,
  Business,
  MoreVert,
  Edit,
  Cancel,
  Visibility,
  Add,
  CalendarToday,
  Schedule,
  CheckCircle,
  Error,
  HourglassEmpty,
  Info,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import { useReservationStore, getStatusLabel, getStatusColor, canEditReservation, canCancelReservation } from '@/stores/reservationStore'
import { useAuth } from '@/stores/authStore'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`booking-tabpanel-${index}`}
      aria-labelledby={`booking-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export default function MyBookingsPage() {
  const { userReservations, loading, error, fetchUserReservations, cancelReservation } = useReservationStore()
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  const [tabValue, setTabValue] = useState(0)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedReservation, setSelectedReservation] = useState<any>(null)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login')
      return
    }
    
    if (user) {
      fetchUserReservations(user.id)
    }
  }, [user, isAuthenticated, fetchUserReservations, router])

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, reservation: any) => {
    setAnchorEl(event.currentTarget)
    setSelectedReservation(reservation)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedReservation(null)
  }

  const handleCancelClick = () => {
    setCancelDialogOpen(true)
    handleMenuClose()
  }

  const handleCancelConfirm = async () => {
    if (selectedReservation) {
      await cancelReservation(selectedReservation.id)
      setCancelDialogOpen(false)
      setCancelReason('')
      setSelectedReservation(null)
    }
  }

  const handleCancelDialogClose = () => {
    setCancelDialogOpen(false)
    setCancelReason('')
    setSelectedReservation(null)
  }

  // Filter reservations by status
  const pendingReservations = userReservations.filter(r => r.status === 'pending')
  const approvedReservations = userReservations.filter(r => r.status === 'approved')
  const completedReservations = userReservations.filter(r => r.status === 'completed')
  const rejectedReservations = userReservations.filter(r => r.status === 'rejected')

  const getTabReservations = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return userReservations
      case 1: return pendingReservations
      case 2: return approvedReservations
      case 3: return completedReservations
      case 4: return rejectedReservations
      default: return userReservations
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <HourglassEmpty />
      case 'approved': return <CheckCircle />
      case 'rejected': return <Error />
      case 'completed': return <Info />
      default: return <Info />
    }
  }

  const ReservationCard = ({ reservation }: { reservation: any }) => (
    <Card sx={{ mb: 2, transition: 'all 0.2s', '&:hover': { boxShadow: 4 } }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              {reservation.event_name}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {reservation.room?.name}
            </Typography>
            <Chip
              icon={getStatusIcon(reservation.status)}
              label={getStatusLabel(reservation.status)}
              color={getStatusColor(reservation.status)}
              size="small"
              sx={{ mb: 1 }}
            />
          </Box>
          <IconButton
            onClick={(e) => handleMenuOpen(e, reservation)}
            size="small"
          >
            <MoreVert />
          </IconButton>
        </Box>

        <Grid container spacing={2}>
          <Grid xs={12} sm={6}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <CalendarToday fontSize="small" color="action" />
              <Typography variant="body2">
                {dayjs(reservation.start_date).format('DD MMM YYYY')}
                {reservation.start_date !== reservation.end_date && 
                  ` - ${dayjs(reservation.end_date).format('DD MMM YYYY')}`
                }
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <Schedule fontSize="small" color="action" />
              <Typography variant="body2">
                {reservation.start_time} - {reservation.end_time}
              </Typography>
            </Stack>
          </Grid>
          <Grid xs={12} sm={6}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <People fontSize="small" color="action" />
              <Typography variant="body2">
                {reservation.estimated_guests} orang
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <Business fontSize="small" color="action" />
              <Typography variant="body2">
                {reservation.institution}
              </Typography>
            </Stack>
          </Grid>
        </Grid>

        {reservation.additional_notes && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Catatan:</strong> {reservation.additional_notes}
            </Typography>
          </Box>
        )}

        {reservation.status === 'rejected' && reservation.rejection_reason && (
          <Alert severity="error" sx={{ mt: 2 }}>
            <strong>Alasan Penolakan:</strong> {reservation.rejection_reason}
          </Alert>
        )}

        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            size="small"
            startIcon={<Visibility />}
            component={Link}
            href={`/reservations/${reservation.id}`}
          >
            Detail
          </Button>
          {canEditReservation(reservation) && (
            <Button
              size="small"
              startIcon={<Edit />}
              component={Link}
              href={`/reservations/${reservation.id}/edit`}
            >
              Edit
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  )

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
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Reservasi Saya
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Kelola dan pantau status reservasi ruangan Anda
          </Typography>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <HourglassEmpty color="warning" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'warning.main' }}>
                  {pendingReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Menunggu
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <CheckCircle color="success" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'success.main' }}>
                  {approvedReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Disetujui
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Info color="info" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.main' }}>
                  {completedReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Selesai
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Error color="error" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'error.main' }}>
                  {rejectedReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Ditolak
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Action Button */}
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            component={Link}
            href="/rooms"
            size="large"
          >
            Buat Reservasi Baru
          </Button>
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="booking tabs">
            <Tab label={`Semua (${userReservations.length})`} />
            <Tab label={`Menunggu (${pendingReservations.length})`} />
            <Tab label={`Disetujui (${approvedReservations.length})`} />
            <Tab label={`Selesai (${completedReservations.length})`} />
            <Tab label={`Ditolak (${rejectedReservations.length})`} />
          </Tabs>
        </Box>

        {/* Tab Panels */}
        {[0, 1, 2, 3, 4].map((tabIndex) => (
          <TabPanel key={tabIndex} value={tabValue} index={tabIndex}>
            {loading ? (
              // Loading skeletons
              Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} sx={{ mb: 2 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Skeleton variant="text" height={32} width="60%" />
                    <Skeleton variant="text" height={20} width="40%" />
                    <Skeleton variant="rectangular" height={20} width={80} sx={{ my: 1 }} />
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                      <Grid xs={6}>
                        <Skeleton variant="text" height={20} />
                        <Skeleton variant="text" height={20} />
                      </Grid>
                      <Grid xs={6}>
                        <Skeleton variant="text" height={20} />
                        <Skeleton variant="text" height={20} />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))
            ) : getTabReservations(tabIndex).length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Event sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Tidak ada reservasi
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {tabIndex === 0 
                    ? 'Anda belum memiliki reservasi apapun'
                    : `Tidak ada reservasi dengan status ${['', 'menunggu', 'disetujui', 'selesai', 'ditolak'][tabIndex]}`
                  }
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  component={Link}
                  href="/rooms"
                >
                  Buat Reservasi Pertama
                </Button>
              </Box>
            ) : (
              getTabReservations(tabIndex).map((reservation) => (
                <ReservationCard key={reservation.id} reservation={reservation} />
              ))
            )}
          </TabPanel>
        ))}

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            component={Link}
            href={`/reservations/${selectedReservation?.id}`}
            onClick={handleMenuClose}
          >
            <Visibility fontSize="small" sx={{ mr: 1 }} />
            Lihat Detail
          </MenuItem>
          {selectedReservation && canEditReservation(selectedReservation) && (
            <MenuItem
              component={Link}
              href={`/reservations/${selectedReservation.id}/edit`}
              onClick={handleMenuClose}
            >
              <Edit fontSize="small" sx={{ mr: 1 }} />
              Edit Reservasi
            </MenuItem>
          )}
          {selectedReservation && canCancelReservation(selectedReservation) && (
            <MenuItem onClick={handleCancelClick} sx={{ color: 'error.main' }}>
              <Cancel fontSize="small" sx={{ mr: 1 }} />
              Batalkan Reservasi
            </MenuItem>
          )}
        </Menu>

        {/* Cancel Dialog */}
        <Dialog open={cancelDialogOpen} onClose={handleCancelDialogClose} maxWidth="sm" fullWidth>
          <DialogTitle>Batalkan Reservasi</DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Apakah Anda yakin ingin membatalkan reservasi "{selectedReservation?.event_name}"?
            </Typography>
            <TextField
              fullWidth
              label="Alasan Pembatalan (Opsional)"
              multiline
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Berikan alasan pembatalan..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancelDialogClose}>
              Batal
            </Button>
            <Button onClick={handleCancelConfirm} color="error" variant="contained">
              Ya, Batalkan
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </MainLayout>
  )
}