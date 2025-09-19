'use client'
import React, { useEffect } from 'react'
import { Box, Container } from '@mui/material'
import Header from './Header'
import { useAuthStore } from '@/stores/authStore'

interface MainLayoutProps {
  children: React.ReactNode
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false
  disableGutters?: boolean
}

const MainLayout: React.FC<MainLayoutProps> = ({ 
  children, 
  maxWidth = 'lg',
  disableGutters = false 
}) => {
  const { initialize, initialized } = useAuthStore()

  useEffect(() => {
    if (!initialized) {
      initialize()
    }
  }, [initialize, initialized])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1, py: 3 }}>
        {maxWidth === false ? (
          <Box sx={{ px: disableGutters ? 0 : 3 }}>
            {children}
          </Box>
        ) : (
          <Container maxWidth={maxWidth} disableGutters={disableGutters}>
            {children}
          </Container>
        )}
      </Box>
    </Box>
  )
}

export default MainLayout