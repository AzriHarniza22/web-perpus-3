'use client'
import React, { useEffect, useState, useRef } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  CalendarToday,
  Event,
  People,
  AccessTime,
  Close,
  Refresh,
} from '@mui/icons-material'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { useReservationStore, getStatusColor } from '@/stores/reservationStore'
import { useRoomStore } from '@/stores/roomStore'
import dayjs from 'dayjs'

interface ReservationCalendarProps {
  roomId?: string
  height?: number
  showAllRooms?: boolean
}

interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  backgroundColor: string
  borderColor: string
  textColor: string
  extendedProps: {
    reservation: any
    room: any
  }
}

const ReservationCalendar: React.FC<ReservationCalendarProps> = ({
  roomId,
  height = 600,
  showAllRooms = false,
}) => {
  const { reservations, fetchReservations, loading } = useReservationStore()
  const { rooms, fetchRooms } = useRoomStore()
  const calendarRef = useRef<FullCalendar>(null)
  
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    fetchReservations()
    if (showAllRooms) {
      fetchRooms()
    }
  }, [fetchReservations, fetchRooms, showAllRooms])

  // Convert reservations to calendar events
  const calendarEvents: CalendarEvent[] = reservations
    .filter(reservation => {
      if (roomId) {
        return reservation.room_id === roomId && reservation.status !== 'rejected'
      }
      return reservation.status !== 'rejected'
    })
    .map(reservation => {
      const statusColors = {
        pending: { bg: '#ff9800', border: '#f57c00', text: '#fff' },
        approved: { bg: '#4caf50', border: '#388e3c', text: '#fff' },
        completed: { bg: '#2196f3', border: '#1976d2', text: '#fff' },
        rejected: { bg: '#f44336', border: '#d32f2f', text: '#fff' },
      }

      const colors = statusColors[reservation.status] || statusColors.pending

      return {
        id: reservation.id,
        title: `${reservation.event_name}${showAllRooms ? ` - ${reservation.room?.name}` : ''}`,
        start: `${reservation.start_date}T${reservation.start_time}`,
        end: `${reservation.end_date}T${reservation.end_time}`,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        textColor: colors.text,
        extendedProps: {
          reservation,
          room: reservation.room,
        },
      }
    })

  const handleEventClick = (info: any) => {
    setSelectedEvent(info.event)
    setDialogOpen(true)
  }

  const handleDateSelect = (selectInfo: any) => {
    // This could be used to create new reservations
    console.log('Date selected:', selectInfo)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedEvent(null)
  }

  const refreshCalendar = () => {
    fetchReservations()
    if (calendarRef.current) {
      calendarRef.current.getApi().refetchEvents()
    }
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Menunggu Persetujuan',
      approved: 'Disetujui',
      rejected: 'Ditolak',
      completed: 'Selesai',
    }
    return labels[status as keyof typeof labels] || status
  }

  return (
    <Box>
      {/* Calendar Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Kalender Reservasi
        </Typography>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh">
            <IconButton onClick={refreshCalendar} disabled={loading}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Legend */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Stack direction="row" spacing={2} flexWrap="wrap">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: '#ff9800', borderRadius: 1 }} />
              <Typography variant="body2">Menunggu</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: '#4caf50', borderRadius: 1 }} />
              <Typography variant="body2">Disetujui</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: '#2196f3', borderRadius: 1 }} />
              <Typography variant="body2">Selesai</Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            initialView="dayGridMonth"
            editable={false}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            events={calendarEvents}
            eventClick={handleEventClick}
            select={handleDateSelect}
            height={height}
            locale="id"
            buttonText={{
              today: 'Hari Ini',
              month: 'Bulan',
              week: 'Minggu',
              day: 'Hari',
            }}
            eventDisplay="block"
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }}
            slotLabelFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }}
          />
        </CardContent>
      </Card>

      {/* Event Detail Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Detail Reservasi
          </Typography>
          <IconButton onClick={handleCloseDialog} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        
        {selectedEvent && (
          <DialogContent>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {selectedEvent.extendedProps.reservation.event_name}
                </Typography>
                <Chip
                  label={getStatusLabel(selectedEvent.extendedProps.reservation.status)}
                  color={getStatusColor(selectedEvent.extendedProps.reservation.status)}
                  size="small"
                />
              </Box>

              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Event fontSize="small" color="action" />
                  <Typography variant="body2">
                    <strong>Ruangan:</strong> {selectedEvent.extendedProps.room?.name}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarToday fontSize="small" color="action" />
                  <Typography variant="body2">
                    <strong>Tanggal:</strong> {dayjs(selectedEvent.extendedProps.reservation.start_date).format('DD MMMM YYYY')}
                    {selectedEvent.extendedProps.reservation.start_date !== selectedEvent.extendedProps.reservation.end_date && 
                      ` - ${dayjs(selectedEvent.extendedProps.reservation.end_date).format('DD MMMM YYYY')}`
                    }
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccessTime fontSize="small" color="action" />
                  <Typography variant="body2">
                    <strong>Waktu:</strong> {selectedEvent.extendedProps.reservation.start_time} - {selectedEvent.extendedProps.reservation.end_time}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <People fontSize="small" color="action" />
                  <Typography variant="body2">
                    <strong>Estimasi Tamu:</strong> {selectedEvent.extendedProps.reservation.estimated_guests} orang
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2">
                    <strong>Institusi:</strong> {selectedEvent.extendedProps.reservation.institution}
                  </Typography>
                </Box>

                {selectedEvent.extendedProps.reservation.additional_notes && (
                  <Box>
                    <Typography variant="body2">
                      <strong>Catatan:</strong> {selectedEvent.extendedProps.reservation.additional_notes}
                    </Typography>
                  </Box>
                )}

                {selectedEvent.extendedProps.reservation.status === 'rejected' && 
                 selectedEvent.extendedProps.reservation.rejection_reason && (
                  <Alert severity="error">
                    <strong>Alasan Penolakan:</strong> {selectedEvent.extendedProps.reservation.rejection_reason}
                  </Alert>
                )}
              </Stack>
            </Stack>
          </DialogContent>
        )}

        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Tutup
          </Button>
          {selectedEvent && (
            <Button
              variant="contained"
              href={`/reservations/${selectedEvent.extendedProps.reservation.id}`}
            >
              Lihat Detail
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ReservationCalendar