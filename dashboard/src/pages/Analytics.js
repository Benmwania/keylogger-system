import React, { useState, useEffect } from 'react';
import { Container, Paper, Typography, Box, IconButton, Card, CardContent, Grid } from '@mui/material';
import { ArrowBack, Refresh } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { getAnalytics } from '../services/api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

function Analytics() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [clientId]);

  const loadAnalytics = async () => {
    try {
      const data = await getAnalytics(clientId);
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Container>Loading analytics...</Container>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Analytics
        </Typography>
        <IconButton onClick={loadAnalytics}>
          <Refresh />
        </IconButton>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Total Keystrokes</Typography>
              <Typography variant="h3">{analytics?.total_logs || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ mt: 3, p: 3 }}>
        <Typography variant="h6" gutterBottom>Daily Activity</Typography>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={analytics?.daily_activity || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="count" stroke="#8884d8" name="Keystrokes" />
          </LineChart>
        </ResponsiveContainer>
      </Paper>
    </Container>
  );
}

export default Analytics;