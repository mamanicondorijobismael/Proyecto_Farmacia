import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Paper, TextField, Button, Typography, Alert,
  InputAdornment, IconButton, Chip, Divider,
} from '@mui/material';
import {
  Visibility, VisibilityOff, MedicalServices, Lock, Person,
} from '@mui/icons-material';
import { useAuthStore } from '../store';
import { UserRole } from '../types';

const DEMO_ACCOUNTS = [
  { username: 'admin', role: 'Administrador', color: '#c62828' },
  { username: 'farmaceutico', role: 'Farmacéutico', color: '#1565c0' },
  { username: 'cajero', role: 'Cajero', color: '#2e7d32' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username || !password) { setError('Por favor complete todos los campos'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const ok = login(username, password);
    setLoading(false);
    if (ok) { navigate('/'); } else { setError('Usuario o contraseña incorrectos'); }
  };

  const handleDemoLogin = (user: string) => {
    setUsername(user);
    setPassword('demo1234');
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0d1b2e 0%, #1a2744 40%, #1565c0 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background decorations */}
      {[...Array(5)].map((_, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          width: { xs: 150, md: 300 + i * 80 }, height: { xs: 150, md: 300 + i * 80 },
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.04)',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
        }} />
      ))}

      <Paper sx={{
        width: '100%', maxWidth: 420,
        mx: 2, p: { xs: 3, md: 4.5 },
        borderRadius: 4,
        boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
        border: '1px solid rgba(255,255,255,0.12)',
        backdropFilter: 'blur(20px)',
        background: 'rgba(255,255,255,0.97)',
        position: 'relative',
      }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 3.5 }}>
          <Box sx={{
            width: 64, height: 64, borderRadius: '20px',
            background: 'linear-gradient(135deg, #1565c0, #0d47a1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            mx: 'auto', mb: 2,
            boxShadow: '0 8px 24px rgba(21,101,192,0.4)',
          }}>
            <MedicalServices sx={{ color: 'white', fontSize: 32 }} />
          </Box>
          <Typography variant="h5" fontWeight={800} color="primary.dark" letterSpacing={-0.5}>
            FarmaSystem
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Sistema de Gestión Farmacéutica
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth label="Usuario"
            value={username} onChange={(e) => setUsername(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            value={password} onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ mb: 3 }}
          />

          <Button
            type="submit" fullWidth variant="contained"
            disabled={loading}
            sx={{ py: 1.4, fontSize: '1rem', fontWeight: 700, borderRadius: '12px' }}
          >
            {loading ? 'Iniciando sesión…' : 'Ingresar'}
          </Button>
        </form>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary">Cuentas de demostración</Typography>
        </Divider>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
          {DEMO_ACCOUNTS.map((acc) => (
            <Chip
              key={acc.username}
              label={`${acc.role} (${acc.username})`}
              onClick={() => handleDemoLogin(acc.username)}
              clickable
              size="small"
              sx={{
                borderColor: acc.color, color: acc.color,
                borderWidth: 1.5, borderStyle: 'solid',
                fontWeight: 600, fontSize: '0.72rem',
                bgcolor: 'transparent',
                '&:hover': { bgcolor: acc.color, color: 'white' },
              }}
            />
          ))}
        </Box>
        <Typography variant="caption" color="text.disabled" display="block" textAlign="center" mt={1.5}>
          Contraseña demo: <strong>demo1234</strong> (mínimo 4 caracteres)
        </Typography>
      </Paper>
    </Box>
  );
}
