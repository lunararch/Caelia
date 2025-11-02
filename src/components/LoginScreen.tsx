import { useUser } from '../context/UserContext.ts'
import { Card, Typography, Stack, Button, Box } from '@mui/material'
import { useNavigate } from 'react-router'

export default function LoginScreen() {
  const { login } = useUser()
  const navigate = useNavigate()

  const handleLogin = (role: 'admin' | 'gebruiker') => {
    login(role)
    if (role === 'admin') {
      navigate('/verdiepingen')
    } else {
      navigate('/controls')
    }
  }

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      px={{ xs: 2, sm: 0 }}
    >
      <Card sx={{ maxWidth: { xs: 350, sm: 400 }, width: '100%', p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
          Kies een rol om in te loggen
        </Typography>
        <Stack spacing={2} mt={3}>
          <Button variant="contained" size="large" onClick={() => handleLogin('admin')} sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
            Login als Admin
          </Button>
          <Button variant="outlined" size="large" onClick={() => handleLogin('gebruiker')} sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
            Login als Gebruiker
          </Button>
        </Stack>
      </Card>
    </Box>
  )
}