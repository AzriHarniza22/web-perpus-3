'use client'
import React, { useEffect, useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Alert,
  Breadcrumbs,
  Link as MuiLink,
  Divider,
  Chip,
  FormHelperText,
} from '@mui/material'
import {
  ArrowBack,
  Event,
  AccessTime,
  People,
  Business,
  Notes,
  BookOnline,
  CheckCircle,
} from '@mui/icons-material'
import { DatePicker, TimePicker } from '@mui/x-date-pickers'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/id'
import MainLayout from '@/components/layout/MainLayout'
import { useRoomStore, getRoomTypeLabel, getRoomTypeColor } from '@/stores/roomStore'
import { useReservationStore, CreateReservationData } from '@/stores/reservationStore'
import { useAuth } from '@/stores/authStore'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

dayjs.locale('id')

interface BookRoomPageProps {
  params: {
    id: string
  }
}

export default function BookRoomPage({ params }: BookRoomPageProps) {
  const { selectedRoom, loading: roomLoading, error: roomError, fetchRoomById } = useRoomStore()
  const { createReservation, loading: reservationLoading, error: reservationError } = useReservationStore()
  const { user, profile } = useAuth()
  const router = useRouter()

  const [formData, setFormData] = useState({
    eventName: '',
    startDate: null as Dayjs | null,
    endDate: null as Dayjs | null,
    startTime: null as Dayjs | null,
    endTime: null as Dayjs | null,
    estimatedGuests: '',
    institution: profile?.institution || '',
    additionalNotes: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchRoomById(params.id)
    }
  }, [params.id, fetchRoomById])

  useEffect(() => {
    if (profile?.institution) {
      setFormData(prev => ({ ...prev, institution: profile.institution || '' }))
    }
  }, [profile])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.eventName.trim()) {
      newErrors.eventName = 'Nama acara harus diisi'
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Tanggal mulai harus dipilih'
    }

    if (!formData.endDate) {
      newErrors.endDate = 'Tanggal selesai harus dipilih'
    }

    if (formData.startDate && formData.endDate && formData.startDate.isAfter(formData.endDate)) {
      newErrors.endDate = 'Tanggal selesai harus setelah tanggal mulai'
    }

    if (formData.startDate && formData.startDate.isBefore(dayjs().add(1, 'day'), 'day')) {
      newErrors.startDate = 'Reservasi minimal untuk besok'
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Jam mulai harus dipilih'
    }

    if (!formData.endTime) {
      newErrors.endTime = 'Jam selesai harus dipilih'
    }

    if (formData.startTime && formData.endTime && formData.startDate && formData.endDate) {
      if (formData.startDate.isSame(formData.endDate, 'day') && 
          formData.startTime.isAfter(formData.endTime)) {
        newErrors.endTime = 'Jam selesai harus setelah jam mulai'
      }
    }

    if (!formData.estimatedGuests.trim()) {
      newErrors.estimatedGuests = 'Estimasi tamu harus diisi'
    } else {
      const guests = parseInt(formData.estimatedGuests)
      if (isNaN(guests) || guests <= 0) {
        newErrors.estimatedGuests = 'Estimasi tamu harus berupa angka positif'
      } else if (selectedRoom && guests > selectedRoom.capacity) {
        newErrors.estimatedGuests = `Estimasi tamu tidak boleh melebihi kapasitas ruangan (${selectedRoom.capacity} orang)`
      }
    }

    if (!formData.institution.trim()) {
      newErrors.institution = 'Institusi harus diisi'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !selectedRoom || !user) return

    const reservationData: CreateReservationData = {
      room_id: selectedRoom.id,
      event_name: formData.eventName,
      start_date: formData.startDate!.format('YYYY-MM-DD'),
      end_date: formData.endDate!.format('YYYY-MM-DD'),
      start_time: formData.startTime!.format('HH:mm'),
      end_time: formData.endTime!.format('HH:mm'),
      estimated_guests: parseInt(formData.estimatedGuests),
      institution: formData.institution,
      additional_notes: formData.additionalNotes || undefined,
    }

    const { error } = await createReservation(reservationData)

    if (!error) {
      setSuccess(true)
      setTimeout(() => {
        router.push('/my-bookings')
      }, 2000)
    }
  }

  const handleChange = (field: string) => (value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  if (roomLoading) {
    return (
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Typography>Loading...</Typography>
        </Container>
      </MainLayout>
    )
  }

  if (roomError || !selectedRoom) {
    return (
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 4 }}>
            {roomError || 'Ruangan tidak ditemukan'}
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

  if (success) {
    return (
      <MainLayout>
        <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
          <CheckCircle color="success" sx={{ fontSize: 80, mb: 3 }} />
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Reservasi Berhasil Dibuat!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Reservasi Anda telah berhasil dibuat dan sedang menunggu persetujuan dari admin.
            Anda akan menerima notifikasi melalui email setelah reservasi disetujui.
          </Typography>
          <Button
            variant="contained"
            component={Link}
            href="/my-bookings"
            size="large"
          >
            Lihat Reservasi Saya
          </Button>
        </Container>
      </MainLayout>
    )
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="id">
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
            <MuiLink component={Link} href={`/rooms/${selectedRoom.id}`} color="inherit">
              {selectedRoom.name}
            </MuiLink>
            <Typography color="text.primary">Reservasi</Typography>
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
            {/* Form */}
            <Grid xs={12} md={8}>
              <Card>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    Buat Reservasi
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                    Isi form di bawah ini untuk membuat reservasi ruangan
                  </Typography>

                  {reservationError && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {reservationError}
                    </Alert>
                  )}

                  <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                      <TextField
                        fullWidth
                        label="Nama Acara"
                        value={formData.eventName}
                        onChange={(e) => handleChange('eventName')(e.target.value)}
                        error={!!errors.eventName}
                        helperText={errors.eventName}
                        required
                        InputProps={{
                          startAdornment: <Event sx={{ mr: 1, color: 'action.active' }} />,
                        }}
                      />

                      <Grid container spacing={2}>
                        <Grid xs={12} sm={6}>
                          <DatePicker
                            label="Tanggal Mulai"
                            value={formData.startDate}
                            onChange={handleChange('startDate')}
                            minDate={dayjs().add(1, 'day')}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: !!errors.startDate,
                                helperText: errors.startDate,
                                required: true,
                              },
                            }}
                          />
                        </Grid>
                        <Grid xs={12} sm={6}>
                          <DatePicker
                            label="Tanggal Selesai"
                            value={formData.endDate}
                            onChange={handleChange('endDate')}
                            minDate={formData.startDate || dayjs().add(1, 'day')}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: !!errors.endDate,
                                helperText: errors.endDate,
                                required: true,
                              },
                            }}
                          />
                        </Grid>
                      </Grid>

                      <Grid container spacing={2}>
                        <Grid xs={12} sm={6}>
                          <TimePicker
                            label="Jam Mulai"
                            value={formData.startTime}
                            onChange={handleChange('startTime')}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: !!errors.startTime,
                                helperText: errors.startTime,
                                required: true,
                              },
                            }}
                          />
                        </Grid>
                        <Grid xs={12} sm={6}>
                          <TimePicker
                            label="Jam Selesai"
                            value={formData.endTime}
                            onChange={handleChange('endTime')}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: !!errors.endTime,
                                helperText: errors.endTime,
                                required: true,
                              },
                            }}
                          />
                        </Grid>
                      </Grid>

                      <TextField
                        fullWidth
                        label="Estimasi Jumlah Tamu"
                        type="number"
                        value={formData.estimatedGuests}
                        onChange={(e) => handleChange('estimatedGuests')(e.target.value)}
                        error={!!errors.estimatedGuests}
                        helperText={errors.estimatedGuests || `Maksimal ${selectedRoom.capacity} orang`}
                        required
                        InputProps={{
                          startAdornment: <People sx={{ mr: 1, color: 'action.active' }} />,
                        }}
                      />

                      <TextField
                        fullWidth
                        label="Institusi/Organisasi"
                        value={formData.institution}
                        onChange={(e) => handleChange('institution')(e.target.value)}
                        error={!!errors.institution}
                        helperText={errors.institution}
                        required
                        InputProps={{
                          startAdornment: <Business sx={{ mr: 1, color: 'action.active' }} />,
                        }}
                      />

                      <TextField
                        fullWidth
                        label="Keterangan Tambahan (Opsional)"
                        multiline
                        rows={4}
                        value={formData.additionalNotes}
                        onChange={(e) => handleChange('additionalNotes')(e.target.value)}
                        placeholder="Tambahkan informasi khusus tentang acara Anda..."
                        InputProps={{
                          startAdornment: <Notes sx={{ mr: 1, color: 'action.active', alignSelf: 'flex-start', mt: 1 }} />,
                        }}
                      />

                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        startIcon={<BookOnline />}
                        disabled={reservationLoading}
                        sx={{ py: 1.5 }}
                      >
                        {reservationLoading ? 'Memproses...' : 'Buat Reservasi'}
                      </Button>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Room Summary */}
            <Grid xs={12} md={4}>
              <Card sx={{ position: 'sticky', top: 24 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Ringkasan Ruangan
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />

                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {selectedRoom.name}
                      </Typography>
                      <Chip
                        label={getRoomTypeLabel(selectedRoom.type)}
                        size="small"
                        sx={{
                          bgcolor: getRoomTypeColor(selectedRoom.type),
                          color: 'white',
                          mt: 1,
                        }}
                      />
                    </Box>

                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Kapasitas Maksimal
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {selectedRoom.capacity} orang
                      </Typography>
                    </Box>

                    {selectedRoom.facilities.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Fasilitas
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selectedRoom.facilities.slice(0, 4).map((facility, index) => (
                            <Chip
                              key={index}
                              label={facility}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                          {selectedRoom.facilities.length > 4 && (
                            <Chip
                              label={`+${selectedRoom.facilities.length - 4}`}
                              size="small"
                              variant="outlined"
                              color="secondary"
                            />
                          )}
                        </Box>
                      </Box>
                    )}

                    {selectedRoom.rules && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Aturan Penting
                        </Typography>
                        <Typography variant="body2" sx={{ 
                          bgcolor: 'background.default', 
                          p: 2, 
                          borderRadius: 1,
                          fontSize: '0.875rem',
                        }}>
                          {selectedRoom.rules}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </MainLayout>
    </LocalizationProvider>
  )
}