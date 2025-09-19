'use client'
import React, { useEffect, useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
} from '@mui/material'
import {
  TrendingUp,
  Download,
  DateRange,
  Assessment,
  PieChart,
  BarChart,
  Timeline,
  CheckCircle,
  Error,
  HourglassEmpty,
  Info,
} from '@mui/icons-material'
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
} from 'recharts'
import { useReservationStore } from '@/stores/reservationStore'
import { useRoomStore } from '@/stores/roomStore'
import dayjs from 'dayjs'

interface AnalyticsData {
  totalReservations: number
  approvedReservations: number
  rejectedReservations: number
  completedReservations: number
  pendingReservations: number
  roomUtilization: Array<{
    room: string
    count: number
    percentage: number
  }>
  monthlyTrends: Array<{
    month: string
    reservations: number
    approved: number
    rejected: number
  }>
  popularTimes: Array<{
    hour: string
    count: number
  }>
  institutionStats: Array<{
    institution: string
    count: number
  }>
}

const COLORS = ['#1976d2', '#4caf50', '#ff9800', '#f44336', '#9c27b0', '#00bcd4', '#8bc34a', '#ffc107']

const AnalyticsDashboard: React.FC = () => {
  const { reservations, fetchReservations, loading } = useReservationStore()
  const { rooms, fetchRooms } = useRoomStore()
  const [dateRange, setDateRange] = useState('30') // days
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    fetchReservations()
    fetchRooms()
  }, [fetchReservations, fetchRooms])

  useEffect(() => {
    if (reservations.length > 0) {
      calculateAnalytics()
    }
  }, [reservations, dateRange])

  const calculateAnalytics = () => {
    const cutoffDate = dayjs().subtract(parseInt(dateRange), 'day')
    const filteredReservations = reservations.filter(r => 
      dayjs(r.created_at).isAfter(cutoffDate)
    )

    // Basic stats
    const totalReservations = filteredReservations.length
    const approvedReservations = filteredReservations.filter(r => r.status === 'approved').length
    const rejectedReservations = filteredReservations.filter(r => r.status === 'rejected').length
    const completedReservations = filteredReservations.filter(r => r.status === 'completed').length
    const pendingReservations = filteredReservations.filter(r => r.status === 'pending').length

    // Room utilization
    const roomCounts = filteredReservations.reduce((acc, reservation) => {
      const roomName = reservation.room?.name || 'Unknown'
      acc[roomName] = (acc[roomName] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const roomUtilization = Object.entries(roomCounts)
      .map(([room, count]) => ({
        room,
        count,
        percentage: Math.round((count / totalReservations) * 100),
      }))
      .sort((a, b) => b.count - a.count)

    // Monthly trends (last 6 months)
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const month = dayjs().subtract(i, 'month')
      const monthReservations = filteredReservations.filter(r =>
        dayjs(r.created_at).isSame(month, 'month')
      )
      
      return {
        month: month.format('MMM YYYY'),
        reservations: monthReservations.length,
        approved: monthReservations.filter(r => r.status === 'approved').length,
        rejected: monthReservations.filter(r => r.status === 'rejected').length,
      }
    }).reverse()

    // Popular booking times
    const timeCounts = filteredReservations.reduce((acc, reservation) => {
      const hour = reservation.start_time.split(':')[0]
      acc[hour] = (acc[hour] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const popularTimes = Object.entries(timeCounts)
      .map(([hour, count]) => ({
        hour: `${hour}:00`,
        count,
      }))
      .sort((a, b) => parseInt(a.hour) - parseInt(b.hour))

    // Institution statistics
    const institutionCounts = filteredReservations.reduce((acc, reservation) => {
      const institution = reservation.institution || 'Unknown'
      acc[institution] = (acc[institution] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const institutionStats = Object.entries(institutionCounts)
      .map(([institution, count]) => ({
        institution,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10) // Top 10

    setAnalytics({
      totalReservations,
      approvedReservations,
      rejectedReservations,
      completedReservations,
      pendingReservations,
      roomUtilization,
      monthlyTrends: monthlyData,
      popularTimes,
      institutionStats,
    })
  }

  const exportData = async (format: 'excel' | 'pdf' | 'csv') => {
    try {
      const response = await fetch('/api/reports/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format,
          dateRange,
          data: analytics,
        }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `library-analytics-${dayjs().format('YYYY-MM-DD')}.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  if (loading || !analytics) {
    return (
      <Box>
        <Typography variant="h6" gutterBottom>
          Loading analytics...
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Analytics Dashboard
        </Typography>
        <Stack direction="row" spacing={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Periode</InputLabel>
            <Select
              value={dateRange}
              label="Periode"
              onChange={(e) => setDateRange(e.target.value)}
            >
              <MenuItem value="7">7 Hari</MenuItem>
              <MenuItem value="30">30 Hari</MenuItem>
              <MenuItem value="90">90 Hari</MenuItem>
              <MenuItem value="365">1 Tahun</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={() => exportData('excel')}
          >
            Export Excel
          </Button>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={() => exportData('pdf')}
          >
            Export PDF
          </Button>
        </Stack>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Assessment color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {analytics.totalReservations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Reservasi
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'success.main' }}>
                {analytics.approvedReservations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Disetujui
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <HourglassEmpty color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'warning.main' }}>
                {analytics.pendingReservations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Menunggu
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Info color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.main' }}>
                {analytics.completedReservations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Selesai
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Error color="error" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'error.main' }}>
                {analytics.rejectedReservations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ditolak
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Room Utilization */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Utilisasi Ruangan
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={analytics.roomUtilization}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ room, percentage }) => `${room} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analytics.roomUtilization.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Trends */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Tren Bulanan
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analytics.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="reservations"
                    stackId="1"
                    stroke="#1976d2"
                    fill="#1976d2"
                    name="Total"
                  />
                  <Area
                    type="monotone"
                    dataKey="approved"
                    stackId="2"
                    stroke="#4caf50"
                    fill="#4caf50"
                    name="Disetujui"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Popular Times */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Jam Populer
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={analytics.popularTimes}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#ff9800" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Institutions */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Top Institusi
              </Typography>
              <Stack spacing={2}>
                {analytics.institutionStats.slice(0, 8).map((stat, index) => (
                  <Box
                    key={stat.institution}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      p: 2,
                      bgcolor: 'background.default',
                      borderRadius: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Chip
                        label={index + 1}
                        size="small"
                        color="primary"
                        sx={{ minWidth: 32 }}
                      />
                      <Typography variant="body2">
                        {stat.institution}
                      </Typography>
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {stat.count}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Export Options */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Export Laporan
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Download laporan analytics dalam berbagai format
          </Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={() => exportData('excel')}
            >
              Excel (.xlsx)
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => exportData('pdf')}
            >
              PDF (.pdf)
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => exportData('csv')}
            >
              CSV (.csv)
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}

export default AnalyticsDashboard