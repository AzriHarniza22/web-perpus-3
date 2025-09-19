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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Skeleton,
  Badge,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  Event,
  People,
  Business,
  MoreVert,
  Check,
  Close,
  Visibility,
  Analytics,
  TrendingUp,
  CalendarToday,
  Schedule,
  CheckCircle,
  Error,
  HourglassEmpty,
  Info,
  Refresh,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import { useReservationStore, getStatusLabel, getStatusColor } from '@/stores/reservationStore'
import { useAuth } from '@/stores/authStore'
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
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export default function AdminDashboardPage() {
  const { 
    reservations, 
    loading, 
    error, 
    fetchReservations, 
    approveReservation, 
    rejectReservation,
    completeReservation 
  } = useReservationStore()
  const { user, profile, isAdmin } = useAuth()
  const router = useRouter()

  const [tabValue, setTabValue] = useState(0)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedReservation, setSelectedReservation] = useState<any>(null)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    if (!isAdmin) {
      router.push('/dashboard')
      return
    }
    
    fetchReservations()
  }, [isAdmin, fetchReservations, router])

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

  const handleApprove = async () => {
    if (selectedReservation && user) {
      await approveReservation(selectedReservation.id, user.id)
      handleMenuClose()
    }
  }

  const handleRejectClick = () => {
    setRejectDialogOpen(true)
    handleMenuClose()
  }

  const handleRejectConfirm = async () => {
    if (selectedReservation && user) {
      await rejectReservation(selectedReservation.id, rejectionReason, user.id)
      setRejectDialogOpen(false)
      setRejectionReason('')
      setSelectedReservation(null)
    }
  }

  const handleComplete = async () => {
    if (selectedReservation) {
      await completeReservation(selectedReservation.id)
      handleMenuClose()
    }
  }

  const handleRejectDialogClose = () => {
    setRejectDialogOpen(false)
    setRejectionReason('')
    setSelectedReservation(null)
  }

  // Filter reservations by status
  const pendingReservations = reservations.filter(r => r.status === 'pending')
  const approvedReservations = reservations.filter(r => r.status === 'approved')
  const completedReservations = reservations.filter(r => r.status === 'completed')
  const rejectedReservations = reservations.filter(r => r.status === 'rejected')

  // Today's reservations
  const todayReservations = reservations.filter(r => 
    dayjs(r.start_date).isSame(dayjs(), 'day') && r.status === 'approved'
  )

  const getTabReservations = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return reservations
      case 1: return pendingReservations
      case 2: return approvedReservations
      case 3: return todayReservations
      case 4: return completedReservations
      case 5: return rejectedReservations
      default: return reservations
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

  if (!isAdmin) {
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
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
              Admin Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Kelola reservasi dan pantau aktivitas sistem
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchReservations}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Badge badgeContent={pendingReservations.length} color="warning">
                  <HourglassEmpty color="warning" sx={{ fontSize: 40, mb: 1 }} />
                </Badge>
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'warning.main' }}>
                  {pendingReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Menunggu Persetujuan
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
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
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <CalendarToday color="info" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.main' }}>
                  {todayReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Hari Ini
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Info color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {completedReservations.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Selesai
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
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

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
            <Tab label={`Semua (${reservations.length})`} />
            <Tab 
              label={
                <Badge badgeContent={pendingReservations.length} color="warning">
                  <span>Menunggu ({pendingReservations.length})</span>
                </Badge>
              } 
            />
            <Tab label={`Disetujui (${approvedReservations.length})`} />
            <Tab label={`Hari Ini (${todayReservations.length})`} />
            <Tab label={`Selesai (${completedReservations.length})`} />
            <Tab label={`Ditolak (${rejectedReservations.length})`} />
          </Tabs>
        </Box>

        {/* Tab Panels */}
        {[0, 1, 2, 3, 4, 5].map((tabIndex) => (
          <TabPanel key={tabIndex} value={tabValue} index={tabIndex}>
            {loading ? (
              // Loading skeletons
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Acara</TableCell>
                      <TableCell>Ruangan</TableCell>
                      <TableCell>Tanggal</TableCell>
                      <TableCell>Waktu</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : getTabReservations(tabIndex).length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Event sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Tidak ada reservasi
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {tabIndex === 0 
                    ? 'Belum ada reservasi yang dibuat'
                    : `Tidak ada reservasi dengan status ${['', 'menunggu', 'disetujui', 'hari ini', 'selesai', 'ditolak'][tabIndex]}`
                  }
                </Typography>
              </Box>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Pengguna</TableCell>
                      <TableCell>Acara</TableCell>
                      <TableCell>Ruangan</TableCell>
                      <TableCell>Tanggal</TableCell>
                      <TableCell>Waktu</TableCell>
                      <TableCell>Tamu</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="center">Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {getTabReservations(tabIndex).map((reservation) => (
                      <TableRow key={reservation.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ width: 32, height: 32 }}>
                              {reservation.user?.full_name?.charAt(0) || 'U'}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {reservation.user?.full_name || 'Unknown'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {reservation.user?.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {reservation.event_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {reservation.institution}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {reservation.room?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Kapasitas: {reservation.room?.capacity}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {dayjs(reservation.start_date).format('DD MMM YYYY')}
                          </Typography>
                          {reservation.start_date !== reservation.end_date && (
                            <Typography variant="caption" color="text.secondary">
                              s/d {dayjs(reservation.end_date).format('DD MMM')}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {reservation.start_time} - {reservation.end_time}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {reservation.estimated_guests} orang
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={getStatusIcon(reservation.status)}
                            label={getStatusLabel(reservation.status)}
                            color={getStatusColor(reservation.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            onClick={(e) => handleMenuOpen(e, reservation)}
                            size="small"
                          >
                            <MoreVert />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>
        ))}

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleMenuClose}>
            <Visibility fontSize="small" sx={{ mr: 1 }} />
            Lihat Detail
          </MenuItem>
          {selectedReservation?.status === 'pending' && (
            <>
              <MenuItem onClick={handleApprove} sx={{ color: 'success.main' }}>
                <Check fontSize="small" sx={{ mr: 1 }} />
                Setujui
              </MenuItem>
              <MenuItem onClick={handleRejectClick} sx={{ color: 'error.main' }}>
                <Close fontSize="small" sx={{ mr: 1 }} />
                Tolak
              </MenuItem>
            </>
          )}
          {selectedReservation?.status === 'approved' && (
            <MenuItem onClick={handleComplete} sx={{ color: 'info.main' }}>
              <CheckCircle fontSize="small" sx={{ mr: 1 }} />
              Tandai Selesai
            </MenuItem>
          )}
        </Menu>

        {/* Reject Dialog */}
        <Dialog open={rejectDialogOpen} onClose={handleRejectDialogClose} maxWidth="sm" fullWidth>
          <DialogTitle>Tolak Reservasi</DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Berikan alasan penolakan untuk reservasi "{selectedReservation?.event_name}"
            </Typography>
            <TextField
              fullWidth
              label="Alasan Penolakan"
              multiline
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Jelaskan alasan penolakan reservasi..."
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleRejectDialogClose}>
              Batal
            </Button>
            <Button 
              onClick={handleRejectConfirm} 
              color="error" 
              variant="contained"
              disabled={!rejectionReason.trim()}
            >
              Tolak Reservasi
            </Button>
          </DialogActions>
        </Dialog>

        {/* Quick Actions for Pending Reservations */}
        {pendingReservations.length > 0 && (
          <Card sx={{ mt: 4, bgcolor: 'warning.50', borderLeft: 4, borderColor: 'warning.main' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'warning.main' }}>
                Perlu Perhatian
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ada {pendingReservations.length} reservasi yang menunggu persetujuan Anda
              </Typography>
              <Button
                variant="contained"
                color="warning"
                onClick={() => setTabValue(1)}
              >
                Lihat Reservasi Pending
              </Button>
            </CardContent>
          </Card>
        )}
      </Container>
    </MainLayout>
  )
}