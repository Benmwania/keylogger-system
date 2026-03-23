import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Card, CardContent, Typography,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton,
  TextField, InputAdornment, Box, LinearProgress, Button
} from '@mui/material';
import {
  Search, Computer, Refresh, Warning,
  CheckCircle, Error, Schedule
} from '@mui/icons-material';
import { getClients, logout } from '../services/api';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newToday: 0
  });
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchClients();
    const interval = setInterval(fetchClients, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterClients();
  }, [searchTerm, clients]);

  const fetchClients = async () => {
    try {
      const data = await getClients();
      setClients(data);
      updateStats(data);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
      if (error.response?.status === 401) {
        logout();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (clientData) => {
    const now = new Date();
    const today = now.toDateString();
    
    const active = clientData.filter(c => {
      const lastSeen = new Date(c.last_seen);
      const hoursDiff = (now - lastSeen) / (1000 * 60 * 60);
      return hoursDiff < 24;
    });
    
    const newToday = clientData.filter(c => {
      const created = new Date(c.last_seen);
      return created.toDateString() === today;
    });
    
    setStats({
      total: clientData.length,
      active: active.length,
      inactive: clientData.length - active.length,
      newToday: newToday.length
    });
  };

  const filterClients = () => {
    const filtered = clients.filter(client =>
      client.hostname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.public_ip?.includes(searchTerm)
    );
    setFilteredClients(filtered);
  };

  const getStatusChip = (lastSeen) => {
    const hoursDiff = (new Date() - new Date(lastSeen)) / (1000 * 60 * 60);
    
    if (hoursDiff < 1) {
      return <Chip icon={<CheckCircle />} label="Online" color="success" size="small" />;
    } else if (hoursDiff < 24) {
      return <Chip icon={<Schedule />} label={`${Math.round(hoursDiff)}h ago`} color="warning" size="small" />;
    } else {
      return <Chip icon={<Error />} label="Offline" color="error" size="small" />;
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header with Logout */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Keylogger Dashboard</Typography>
        <Button variant="outlined" color="error" onClick={handleLogout}>
          Logout
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Total Clients</Typography>
              <Typography variant="h4">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#e8f5e8' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Active (24h)</Typography>
              <Typography variant="h4" color="success.main">{stats.active}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#fff3e0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Inactive</Typography>
              <Typography variant="h4" color="warning.main">{stats.inactive}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>New Today</Typography>
              <Typography variant="h4" color="info.main">{stats.newToday}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search by hostname, username, or IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item>
            <IconButton onClick={fetchClients}>
              <Refresh />
            </IconButton>
          </Grid>
        </Grid>
      </Paper>

      {/* Clients Table */}
      <TableContainer component={Paper}>
        {loading && <LinearProgress />}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Status</TableCell>
              <TableCell>Hostname</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>OS Version</TableCell>
              <TableCell>IP Address</TableCell>
              <TableCell>Last Seen</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredClients.map((client) => (
              <TableRow 
                key={client.client_id}
                hover
                onClick={() => navigate(`/client/${client.client_id}`)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>{getStatusChip(client.last_seen)}</TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Computer sx={{ mr: 1, color: 'action.active' }} />
                    {client.hostname}
                  </Box>
                </TableCell>
                <TableCell>{client.username}</TableCell>
                <TableCell>{client.os_version}</TableCell>
                <TableCell>{client.public_ip}</TableCell>
                <TableCell>{new Date(client.last_seen).toLocaleString()}</TableCell>
                <TableCell>
                  <IconButton size="small" onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/analytics/${client.client_id}`);
                  }}>
                    <Search />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}

export default Dashboard;