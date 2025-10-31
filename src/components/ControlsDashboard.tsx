import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Chip,
  Slider,
  Switch,
  FormControlLabel,
  InputAdornment,
  Alert,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import {
  Search as SearchIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  LightMode as LightIcon,
  LightModeOutlined as LightOutlinedIcon,
  Thermostat as ThermostatIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
  VolumeUp as AudioIcon,
  VolumeOff as VolumeOffIcon,
  VolumeMute as VolumeMuteIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { useControls, useUpdateControl } from '../hooks/useControls';
import { useKamers } from '../hooks/useKamers';
import { useVerdiepingen } from '../hooks/useVerdiepingen';
import type { Control, ControlType } from '../model/control';

export default function ControlsDashboard() {
  const { controls = [] } = useControls();
  const { updateControl } = useUpdateControl();
  const { kamers = [] } = useKamers();
  const { verdiepingen = [] } = useVerdiepingen();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<ControlType | 'all'>('all');
  const [filterKamer, setFilterKamer] = useState<string>('all');
  const [filterVerdieping, setFilterVerdieping] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('control-favorites');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  
  const [localSliderValues, setLocalSliderValues] = useState<Map<string, number>>(new Map());

  const toggleFavorite = (controlId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(controlId)) {
        newFavorites.delete(controlId);
      } else {
        newFavorites.add(controlId);
      }
      localStorage.setItem('control-favorites', JSON.stringify([...newFavorites]));
      return newFavorites;
    });
  };

  const getFilteredControls = () => {
    let result = controls;

    if (searchQuery) {
      result = result.filter(c => 
        c.naam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.omschrijving?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.upc.includes(searchQuery)
      );
    }

    if (filterType !== 'all') {
      result = result.filter(c => c.type === filterType);
    }

    if (filterKamer !== 'all') {
      result = result.filter(c => c.kamerId === filterKamer);
    }

    if (filterVerdieping !== 'all') {
      const kamersInVerdieping = kamers.filter(k => k.verdiepingId === filterVerdieping).map(k => k.id);
      result = result.filter(c => kamersInVerdieping.includes(c.kamerId));
    }

    if (showFavoritesOnly) {
      result = result.filter(c => favorites.has(c.id));
    }

    return result;
  };

  const filteredControls = getFilteredControls();

  const getKamerName = (kamerId: string) => {
    return kamers.find(k => k.id === kamerId)?.naam || 'Onbekend';
  };

  const getVerdiepingName = (kamerId: string) => {
    const kamer = kamers.find(k => k.id === kamerId);
    if (!kamer) return 'Onbekend';
    return verdiepingen.find(v => v.id === kamer.verdiepingId)?.naam || 'Onbekend';
  };

  const getControlIcon = (control: Control) => {
    switch (control.type) {
      case 'licht': {
        const value = control.waarde as { on_off: string; brightness: number };
        return value.on_off === 'on' ? <LightIcon /> : <LightOutlinedIcon />;
      }
      case 'verwarming': return <ThermostatIcon />;
      case 'deurslot': {
        const value = control.waarde as { locked: boolean };
        return value.locked ? <LockIcon /> : <LockOpenIcon />;
      }
      case 'audio': {
        const value = control.waarde as { volume: number; playlist: string };
        if (value.volume === 0) return <VolumeOffIcon />;
        if (value.volume < 5) return <VolumeMuteIcon />;
        return <AudioIcon />;
      }
    }
  };

  const getControlColor = (control: Control) => {
    switch (control.type) {
      case 'licht': {
        const value = control.waarde as { on_off: string; brightness: number };
        if (value.on_off === 'off') return '#9E9E9E';
        const brightness = value.brightness / 100;
        return `rgba(255, 193, 7, ${0.3 + brightness * 0.7})`;
      }
      case 'verwarming': {
        const value = control.waarde as { temperature: number };
        if (value.temperature <= 15) return '#2196F3';
        if (value.temperature <= 18) return '#00BCD4';
        if (value.temperature <= 21) return '#4CAF50';
        if (value.temperature <= 24) return '#FF9800';
        return '#F44336';
      }
      case 'deurslot': {
        const value = control.waarde as { locked: boolean };
        return value.locked ? '#607D8B' : '#8BC34A';
      }
      case 'audio': {
        const value = control.waarde as { volume: number; playlist: string };
        if (value.volume === 0) return '#9E9E9E';
        if (value.volume < 10) return '#9C27B0';
        return '#7B1FA2';
      }
    }
  };

  const handleControlUpdate = (control: Control, newWaarde: any) => {
    updateControl({ ...control, waarde: newWaarde });
  };

  const renderControlValue = (control: Control) => {
    const { waarde, type } = control;

    switch (type) {
      case 'licht': {
        const lightValue = waarde as { on_off: string; brightness: number };
        const sliderId = `${control.id}-brightness`;
        const currentBrightness = localSliderValues.get(sliderId) ?? lightValue.brightness;
        
        return (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={lightValue.on_off === 'on'}
                  onChange={(e) => handleControlUpdate(control, {
                    ...lightValue,
                    on_off: e.target.checked ? 'on' : 'off'
                  })}
                />
              }
              label={lightValue.on_off === 'on' ? 'Aan' : 'Uit'}
            />
            {lightValue.on_off === 'on' && (
              <Box sx={{ px: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Helderheid: {currentBrightness}%
                </Typography>
                <Slider
                  value={currentBrightness}
                  onChange={(_, value) => {
                    setLocalSliderValues(prev => new Map(prev).set(sliderId, value as number));
                  }}
                  onChangeCommitted={(_, value) => {
                    handleControlUpdate(control, {
                      ...lightValue,
                      brightness: value as number
                    });
                    setLocalSliderValues(prev => {
                      const newMap = new Map(prev);
                      newMap.delete(sliderId);
                      return newMap;
                    });
                  }}
                  min={0}
                  max={100}
                  valueLabelDisplay="auto"
                  size="small"
                />
              </Box>
            )}
          </Box>
        );
      }

      case 'verwarming': {
        const tempValue = waarde as { temperature: number };
        const sliderId = `${control.id}-temperature`;
        const currentTemp = localSliderValues.get(sliderId) ?? tempValue.temperature;
        
        return (
          <Box sx={{ flex: 1, px: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Temperatuur: {currentTemp}°C
            </Typography>
            <Slider
              value={currentTemp}
              onChange={(_, value) => {
                setLocalSliderValues(prev => new Map(prev).set(sliderId, value as number));
              }}
              onChangeCommitted={(_, value) => {
                handleControlUpdate(control, {
                  temperature: value as number
                });
                setLocalSliderValues(prev => {
                  const newMap = new Map(prev);
                  newMap.delete(sliderId);
                  return newMap;
                });
              }}
              min={10}
              max={30}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => `${value}°C`}
              marks={[
                { value: 10, label: '10°' },
                { value: 20, label: '20°' },
                { value: 30, label: '30°' },
              ]}
            />
          </Box>
        );
      }

      case 'deurslot': {
        const lockValue = waarde as { locked: boolean };
        return (
          <FormControlLabel
            control={
              <Switch
                checked={lockValue.locked}
                onChange={(e) => handleControlUpdate(control, {
                  locked: e.target.checked
                })}
              />
            }
            label={lockValue.locked ? 'Op slot' : 'Open'}
          />
        );
      }

      case 'audio': {
        const audioValue = waarde as { volume: number; playlist: string };
        const sliderId = `${control.id}-volume`;
        const currentVolume = localSliderValues.get(sliderId) ?? audioValue.volume;
        
        return (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Playlist</InputLabel>
              <Select
                value={audioValue.playlist}
                label="Playlist"
                onChange={(e) => handleControlUpdate(control, {
                  ...audioValue,
                  playlist: e.target.value
                })}
              >
                <MenuItem value="classic">Classic</MenuItem>
                <MenuItem value="jazz">Jazz</MenuItem>
                <MenuItem value="rock">Rock</MenuItem>
                <MenuItem value="pop">Pop</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ px: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Volume: {currentVolume}
              </Typography>
              <Slider
                value={currentVolume}
                onChange={(_, value) => {
                  setLocalSliderValues(prev => new Map(prev).set(sliderId, value as number));
                }}
                onChangeCommitted={(_, value) => {
                  handleControlUpdate(control, {
                    ...audioValue,
                    volume: value as number
                  });
                  setLocalSliderValues(prev => {
                    const newMap = new Map(prev);
                    newMap.delete(sliderId);
                    return newMap;
                  });
                }}
                min={0}
                max={20}
                valueLabelDisplay="auto"
                size="small"
              />
            </Box>
          </Box>
        );
      }
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Mijn Controls
      </Typography>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Search */}
            <TextField
              fullWidth
              placeholder="Zoeken op naam, omschrijving of UPC code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />

            {/* Filters Row */}
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={filterType}
                  label="Type"
                  onChange={(e: SelectChangeEvent) => setFilterType(e.target.value as ControlType | 'all')}
                >
                  <MenuItem value="all">Alle types</MenuItem>
                  <MenuItem value="licht">Licht</MenuItem>
                  <MenuItem value="verwarming">Verwarming</MenuItem>
                  <MenuItem value="deurslot">Deurslot</MenuItem>
                  <MenuItem value="audio">Audio</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Verdieping</InputLabel>
                <Select
                  value={filterVerdieping}
                  label="Verdieping"
                  onChange={(e: SelectChangeEvent) => setFilterVerdieping(e.target.value)}
                >
                  <MenuItem value="all">Alle verdiepingen</MenuItem>
                  {verdiepingen.map(v => (
                    <MenuItem key={v.id} value={v.id}>{v.naam}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Kamer</InputLabel>
                <Select
                  value={filterKamer}
                  label="Kamer"
                  onChange={(e: SelectChangeEvent) => setFilterKamer(e.target.value)}
                >
                  <MenuItem value="all">Alle kamers</MenuItem>
                  {kamers.map(k => (
                    <MenuItem key={k.id} value={k.id}>{k.naam}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={showFavoritesOnly}
                    onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                    icon={<StarBorderIcon />}
                    checkedIcon={<StarIcon />}
                  />
                }
                label="Alleen favorieten"
              />
            </Box>

            {/* Active Filters Summary */}
            {(searchQuery || filterType !== 'all' || filterKamer !== 'all' || filterVerdieping !== 'all' || showFavoritesOnly) && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                <FilterIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">Actieve filters:</Typography>
                {searchQuery && <Chip label={`Zoeken: "${searchQuery}"`} size="small" onDelete={() => setSearchQuery('')} />}
                {filterType !== 'all' && <Chip label={`Type: ${filterType}`} size="small" onDelete={() => setFilterType('all')} />}
                {filterVerdieping !== 'all' && <Chip label={`Verdieping: ${verdiepingen.find(v => v.id === filterVerdieping)?.naam}`} size="small" onDelete={() => setFilterVerdieping('all')} />}
                {filterKamer !== 'all' && <Chip label={`Kamer: ${kamers.find(k => k.id === filterKamer)?.naam}`} size="small" onDelete={() => setFilterKamer('all')} />}
                {showFavoritesOnly && <Chip label="Favorieten" size="small" onDelete={() => setShowFavoritesOnly(false)} />}
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {filteredControls.length} control{filteredControls.length !== 1 ? 's' : ''} gevonden
      </Typography>

      {/* Controls List */}
      {filteredControls.length === 0 ? (
        <Alert severity="info">
          Geen controls gevonden. Probeer een andere zoekterm of filter.
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredControls.map(control => (
            <Card key={control.id} sx={{ 
              border: favorites.has(control.id) ? '2px solid gold' : undefined 
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  {/* Icon */}
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: getControlColor(control),
                    color: 'white',
                    flexShrink: 0
                  }}>
                    {getControlIcon(control)}
                  </Box>

                  {/* Info */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {control.naam}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => toggleFavorite(control.id)}
                        sx={{ color: favorites.has(control.id) ? 'gold' : 'action.disabled' }}
                      >
                        {favorites.has(control.id) ? <StarIcon /> : <StarBorderIcon />}
                      </IconButton>
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                      <Chip label={control.type} size="small" color="primary" variant="outlined" />
                      <Chip label={getKamerName(control.kamerId)} size="small" variant="outlined" />
                      <Chip label={getVerdiepingName(control.kamerId)} size="small" variant="outlined" />
                    </Box>

                    {control.omschrijving && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {control.omschrijving}
                      </Typography>
                    )}

                    <Typography variant="caption" color="text.secondary">
                      UPC: {control.upc}
                    </Typography>
                  </Box>

                  {/* Controls */}
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    minWidth: 250,
                    '@media (max-width: 768px)': {
                      minWidth: '100%',
                      mt: 2
                    }
                  }}>
                    {renderControlValue(control)}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
