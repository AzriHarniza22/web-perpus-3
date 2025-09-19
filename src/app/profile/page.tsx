'use client'
import React, { useState, useEffect } from 'react'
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
  Avatar,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  InputAdornment,
  Chip,
  FormHelperText,
} from '@mui/material'
import {
  Edit,
  Save,
  Cancel,
  PhotoCamera,
  Person,
  Email,
  Business,
  Phone,
  Badge,
  Security,
} from '@mui/icons-material'
import MainLayout from '@/components/layout/MainLayout'
import { useAuth } from '@/stores/authStore'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const { user, profile, isAuthenticated } = useAuth()
  const { updateProfile, loading } = useAuthStore()
  const router = useRouter()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    institution: '',
    phone: '',
    member_id: '',
    role: 'member' as 'admin' | 'staff' | 'member',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login')
      return
    }

    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        institution: profile.institution || '',
        phone: profile.phone || '',
        member_id: profile.member_id || '',
        role: profile.role,
      })
    }
  }, [profile, isAuthenticated, router])

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.full_name.trim()) {
      setError('Nama lengkap harus diisi')
      return
    }

    const result = await updateProfile({
      full_name: formData.full_name,
      institution: formData.institution,
      phone: formData.phone,
      member_id: formData.member_id,
      role: formData.role,
    })

    if (result?.error) {
      setError(result.error.message || 'Terjadi kesalahan saat memperbarui profile')
    } else {
      setSuccess('Profile berhasil diperbarui!')
      setIsEditing(false)
      setTimeout(() => setSuccess(''), 3000)
    }
  }

  const handleCancel = () => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        institution: profile.institution || '',
        phone: profile.phone || '',
        member_id: profile.member_id || '',
        role: profile.role,
      })
    }
    setIsEditing(false)
    setError('')
  }

  if (!isAuthenticated || !profile) {
    return null
  }

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Profile Saya
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Kelola informasi personal dan preferensi akun Anda
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={4}>
          {/* Profile Picture and Basic Info */}
          <Grid xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: 4 }}>
                <Box sx={{ position: 'relative', display: 'inline-block', mb: 3 }}>
                  <Avatar
                    src={profile.avatar_url || undefined}
                    sx={{ width: 120, height: 120, mx: 'auto' }}
                  >
                    {profile.full_name?.charAt(0) || user?.email?.charAt(0)}
                  </Avatar>
                  <IconButton
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      bgcolor: 'primary.main',
                      color: 'white',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                    size="small"
                  >
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                </Box>

                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {profile.full_name || 'User'}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {user?.email}
                </Typography>
                <Chip
                  label={profile.role.toUpperCase()}
                  color="primary"
                  size="small"
                  sx={{ mb: 3 }}
                />

                <Divider sx={{ my: 3 }} />

                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email fontSize="small" color="action" />
                    <Typography variant="body2">
                      {user?.email}
                    </Typography>
                  </Box>
                  {profile.institution && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Business fontSize="small" color="action" />
                      <Typography variant="body2">
                        {profile.institution}
                      </Typography>
                    </Box>
                  )}
                  {profile.phone && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone fontSize="small" color="action" />
                      <Typography variant="body2">
                        {profile.phone}
                      </Typography>
                    </Box>
                  )}
                  {profile.member_id && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Badge fontSize="small" color="action" />
                      <Typography variant="body2">
                        ID: {profile.member_id}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Profile Form */}
          <Grid xs={12} md={8}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Informasi Personal
                  </Typography>
                  {!isEditing && (
                    <Button
                      variant="outlined"
                      startIcon={<Edit />}
                      onClick={() => setIsEditing(true)}
                    >
                      Edit Profile
                    </Button>
                  )}
                </Box>

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={3}>
                    <TextField
                      fullWidth
                      label="Nama Lengkap"
                      value={formData.full_name}
                      onChange={handleChange('full_name')}
                      disabled={!isEditing}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Email"
                      value={user?.email || ''}
                      disabled
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email color="action" />
                          </InputAdornment>
                        ),
                      }}
                      helperText="Email tidak dapat diubah"
                    />

                    <TextField
                      fullWidth
                      label="Institusi/Organisasi"
                      value={formData.institution}
                      onChange={handleChange('institution')}
                      disabled={!isEditing}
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
                      disabled={!isEditing}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Phone color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Member ID"
                      value={formData.member_id}
                      onChange={handleChange('member_id')}
                      disabled={!isEditing}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Badge color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <FormControl fullWidth disabled>
                      <InputLabel>Role</InputLabel>
                      <Select
                        value={formData.role}
                        label="Role"
                        startAdornment={
                          <InputAdornment position="start">
                            <Security color="action" />
                          </InputAdornment>
                        }
                      >
                        <MenuItem value="member">Member</MenuItem>
                        <MenuItem value="staff">Staff</MenuItem>
                        <MenuItem value="admin">Admin</MenuItem>
                      </Select>
                      <FormHelperText>Role tidak dapat diubah</FormHelperText>
                    </FormControl>

                    {isEditing && (
                      <Stack direction="row" spacing={2} justifyContent="flex-end">
                        <Button
                          variant="outlined"
                          onClick={handleCancel}
                          disabled={loading}
                        >
                          Batal
                        </Button>
                        <Button
                          type="submit"
                          variant="contained"
                          startIcon={<Save />}
                          disabled={loading}
                        >
                          {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </Box>
              </CardContent>
            </Card>

            {/* Account Security */}
            <Card sx={{ mt: 3 }}>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Keamanan Akun
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Kelola pengaturan keamanan akun Anda
                </Typography>
                
                <Stack spacing={2}>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Ubah Password
                  </Button>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Pengaturan Notifikasi
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Hapus Akun
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </MainLayout>
  )
}