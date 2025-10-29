import { useUser } from '../context/UserContext.ts'
import { Card, Typography, Stack, Button, Box } from '@mui/material'

export default function LoginScreen() {
  const { login } = useUser()

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
    >
      <Card sx={{ maxWidth: 400, p: 4, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Kies een rol om in te loggen
        </Typography>
        <Stack spacing={2} mt={3}>
          <Button variant="contained" size="large" onClick={() => login('admin')}>
            Login als Admin
          </Button>
          <Button variant="outlined" size="large" onClick={() => login('gebruiker')}>
            Login als Gebruiker
          </Button>
        </Stack>
      </Card>
    </Box>
  )
}