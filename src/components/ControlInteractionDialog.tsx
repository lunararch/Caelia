import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
  Slider,
  Switch,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
} from '@mui/material';
import { getControlIcon, getControlColor } from './ControlCard';
import type { Control } from '../model/control';
import { useUpdateControl } from '../hooks/useControls';

interface ControlInteractionDialogProps {
  open: boolean;
  control: Control | null;
  onClose: () => void;
}

export function ControlInteractionDialog({
  open,
  control,
  onClose,
}: ControlInteractionDialogProps) {
  const { updateControl } = useUpdateControl();
  const [localValue, setLocalValue] = useState(control?.waarde);

  if (!control) return null;

  // Update local value when control changes
  if (localValue !== control.waarde && open) {
    setLocalValue(control.waarde);
  }

  const handleSave = () => {
    if (localValue) {
      updateControl({ ...control, waarde: localValue });
      onClose();
    }
  };

  const handleReset = () => {
    updateControl({ ...control, waarde: control.defaultWaarde });
    setLocalValue(control.defaultWaarde);
  };

  const renderControlEditor = () => {
    if (!localValue) return null;

    switch (control.type) {
      case 'licht': {
        const lightValue = localValue as { on_off: string; brightness: number };
        return (
          <Stack spacing={3}>
            <FormControlLabel
              control={
                <Switch
                  checked={lightValue.on_off === 'on'}
                  onChange={(e) =>
                    setLocalValue({
                      ...lightValue,
                      on_off: e.target.checked ? 'on' : 'off',
                    })
                  }
                />
              }
              label={
                <Typography variant="h6">
                  {lightValue.on_off === 'on' ? '🟢 Aan' : '⚫ Uit'}
                </Typography>
              }
            />

            {lightValue.on_off === 'on' && (
              <Box>
                <Typography gutterBottom>
                  Helderheid: {lightValue.brightness}%
                </Typography>
                <Slider
                  value={lightValue.brightness}
                  onChange={(_, value) =>
                    setLocalValue({
                      ...lightValue,
                      brightness: value as number,
                    })
                  }
                  min={0}
                  max={100}
                  valueLabelDisplay="auto"
                  marks={[
                    { value: 0, label: '0%' },
                    { value: 50, label: '50%' },
                    { value: 100, label: '100%' },
                  ]}
                />
              </Box>
            )}
          </Stack>
        );
      }

      case 'verwarming': {
        const tempValue = localValue as { temperature: number };
        return (
          <Box>
            <Typography gutterBottom variant="h6">
              Temperatuur: {tempValue.temperature}°C
            </Typography>
            <Slider
              value={tempValue.temperature}
              onChange={(_, value) =>
                setLocalValue({ temperature: value as number })
              }
              min={10}
              max={30}
              step={0.5}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => `${value}°C`}
              marks={[
                { value: 10, label: '10°' },
                { value: 16, label: '16°' },
                { value: 20, label: '20°' },
                { value: 24, label: '24°' },
                { value: 30, label: '30°' },
              ]}
              sx={{
                '& .MuiSlider-markLabel': {
                  fontSize: '0.75rem',
                },
              }}
            />
          </Box>
        );
      }

      case 'deurslot': {
        const lockValue = localValue as { locked: boolean };
        return (
          <FormControlLabel
            control={
              <Switch
                checked={lockValue.locked}
                onChange={(e) => setLocalValue({ locked: e.target.checked })}
              />
            }
            label={
              <Typography variant="h6">
                {lockValue.locked ? '🔒 Op slot' : '🔓 Open'}
              </Typography>
            }
          />
        );
      }

      case 'audio': {
        const audioValue = localValue as { volume: number; playlist: string };
        return (
          <Stack spacing={3}>
            <FormControl fullWidth>
              <InputLabel>Playlist</InputLabel>
              <Select
                value={audioValue.playlist}
                label="Playlist"
                onChange={(e) =>
                  setLocalValue({
                    ...audioValue,
                    playlist: e.target.value,
                  })
                }
              >
                <MenuItem value="classic">🎵 Classic</MenuItem>
                <MenuItem value="jazz">🎷 Jazz</MenuItem>
                <MenuItem value="rock">🎸 Rock</MenuItem>
                <MenuItem value="pop">🎤 Pop</MenuItem>
              </Select>
            </FormControl>

            <Box>
              <Typography gutterBottom>Volume: {audioValue.volume}/20</Typography>
              <Slider
                value={audioValue.volume}
                onChange={(_, value) =>
                  setLocalValue({
                    ...audioValue,
                    volume: value as number,
                  })
                }
                min={0}
                max={20}
                valueLabelDisplay="auto"
                marks={[
                  { value: 0, label: 'Stil' },
                  { value: 10, label: '10' },
                  { value: 20, label: 'Max' },
                ]}
              />
            </Box>
          </Stack>
        );
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ color: getControlColor(control.type), display: 'flex' }}>
            {getControlIcon(control.type)}
          </Box>
          <Box>
            <Typography variant="h6">{control.naam}</Typography>
            <Chip
              label={control.type}
              size="small"
              sx={{
                backgroundColor: getControlColor(control.type),
                color: 'white',
              }}
            />
          </Box>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          {renderControlEditor()}

          {control.omschrijving && (
            <>
              <Divider />
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Omschrijving
                </Typography>
                <Typography variant="body2">{control.omschrijving}</Typography>
              </Box>
            </>
          )}

          <Box>
            <Typography variant="caption" color="text.secondary">
              UPC: {control.upc}
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
        <Button onClick={handleReset} color="secondary">
          Reset naar standaard
        </Button>
        <Stack direction="row" spacing={1}>
          <Button onClick={onClose}>Annuleren</Button>
          <Button variant="contained" onClick={handleSave}>
            Opslaan
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
