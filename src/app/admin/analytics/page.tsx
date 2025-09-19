'use client'
import React from 'react'
import {
  Container,
  Typography,
  Box,
} from '@mui/material'
import MainLayout from '@/components/layout/MainLayout'
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard'
import { useAuth } from '@/stores/authStore'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function AnalyticsPage() {
  const { isAdmin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAdmin) {
      router.push('/dashboard')
    }
  }, [isAdmin, router])

  if (!isAdmin) {
    return null
  }

  return (
    <MainLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Analytics & Reports
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Analisis mendalam tentang penggunaan ruangan dan tren reservasi
          </Typography>
        </Box>

        <AnalyticsDashboard />
      </Container>
    </MainLayout>
  )
}