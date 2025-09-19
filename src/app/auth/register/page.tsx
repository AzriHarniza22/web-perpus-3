'use client'
import React, { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Link as MuiLink,
  Divider,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  Business,
  Phone,
  Badge,
} from '@mui/icons-material'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import MainLayout from '@/components/layout/MainLayout'
import { testSupabaseConnection } from '@/lib/supabase'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    institution: '',
    phone: '',
    memberId: '',
    role: 'member' as 'admin' | 'staff' | 'member',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [connectionTest, setConnectionTest] = useState('')
  const { signUp, loading } = useAuthStore()
  const router = useRouter()

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    // Validation
    if (!formData.email || !formData.password || !formData.fullName) {
      setErrorMsg('Email, password, dan nama lengkap harus diisi')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Password dan konfirmasi password tidak cocok')
      return
    }

    if (formData.password.length < 6) {
      setErrorMsg('Password minimal 6 karakter')
      return
    }

    console.log('Attempting registration with data:', {
      email: formData.email,
      fullName: formData.fullName,
      institution: formData.institution,
      phone: formData.phone,
      memberId: formData.memberId,
      role: formData.role,
    })

    const { error: signUpError } = await signUp(formData.email, formData.password, {
      full_name: formData.fullName,
      institution: formData.institution,
      phone: formData.phone,
      member_id: formData.memberId,
      role: formData.role,
    })

    console.log('SignUp result:', { signUpError })

    if (signUpError) {
      console.error('Registration error:', signUpError)
      setErrorMsg(signUpError.message || 'Terjadi kesalahan saat mendaftar')
    } else {
      setSuccessMsg('Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi.')
      setTimeout(() => {
        router.push('/auth/login')
      }, 3000)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }

  const handleTestConnection = async () => {
    setConnectionTest('Testing connection...')
    const result = await testSupabaseConnection()
    if (result.success) {
      setConnectionTest('✅ Connection successful!')
    } else {
      setConnectionTest(`❌ Connection failed: ${result.error?.message || 'Unknown error'}`)
    }
  }

  return (
    <MainLayout maxWidth="md">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '80vh',
          py: 4,
        }}
      >
        <Card
          sx={{
            width: '100%',
            maxWidth: 600,
            boxShadow: 4,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Typography
              variant="h4"
              component="h1"
              textAlign="center"
              gutterBottom
              sx={{ fontWeight: 600, mb: 3 }}
            >
              Daftar Akun
            </Typography>
            
            <Typography
              variant="body2"
              textAlign="center"
              color="text.secondary"
              sx={{ mb: 4 }}
            >
              Buat akun baru untuk mengakses sistem reservasi perpustakaan
            </Typography>

            {errorMsg && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errorMsg}
              </Alert>
            )}

            {successMsg && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {successMsg}
              </Alert>
            )}

            {connectionTest && (
              <Alert severity={connectionTest.includes('✅') ? 'success' : 'error'} sx={{ mb: 3 }}>
                {connectionTest}
              </Alert>
            )}

            <Box sx={{ mb: 3, textAlign: 'center' }}>
              <Button
                variant="outlined"
                onClick={handleTestConnection}
                disabled={loading}
                sx={{ mr: 2 }}
              >
                Test Supabase Connection
              </Button>
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange('email')}
                  required
                  autoComplete="email"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Nama Lengkap"
                  value={formData.fullName}
                  onChange={handleChange('fullName')}
                  required
                  autoComplete="name"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange('password')}
                    required
                    autoComplete="new-password"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={togglePasswordVisibility}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Konfirmasi Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    required
                    autoComplete="new-password"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle confirm password visibility"
                            onClick={toggleConfirmPasswordVisibility}
                            edge="end"
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <TextField
                    fullWidth
                    label="Institusi/Organisasi"
                    value={formData.institution}
                    onChange={handleChange('institution')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Business color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Nomor Telepon"
                    value={formData.phone}
                    onChange={handleChange('phone')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <TextField
                    fullWidth
                    label="Member ID (Opsional)"
                    value={formData.memberId}
                    onChange={handleChange('memberId')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Badge color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <FormControl fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select
                      value={formData.role}
                      label="Role"
                      onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as any }))}
                    >
                      <MenuItem value="member">Member</MenuItem>
                      <MenuItem value="staff">Staff</MenuItem>
                      <MenuItem value="admin">Admin</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Stack>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ mt: 4, mb: 2, py: 1.5 }}
              >
                {loading ? 'Memproses...' : 'Daftar'}
              </Button>

              <Divider sx={{ my: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  atau
                </Typography>
              </Divider>

              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Sudah punya akun?{' '}
                  <MuiLink
                    component={Link}
                    href="/auth/login"
                    sx={{ textDecoration: 'none', fontWeight: 500 }}
                  >
                    Masuk sekarang
                  </MuiLink>
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </MainLayout>
  )
}