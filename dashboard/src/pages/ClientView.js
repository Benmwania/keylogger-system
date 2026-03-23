import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, Grid,
  Card, CardContent, Chip, Divider,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, Button, Alert, CircularProgress,
  Menu, MenuItem, ListItemIcon, ListItemText
} from '@mui/material';
import {
  ArrowBack, Download, Refresh,
  ContentCopy, Lock, LockOpen, Message,
  PictureAsPdf, Description
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { getKeystrokes } from '../services/api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

function ClientView() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  
  const [client, setClient] = useState(null);
  const [keystrokes, setKeystrokes] = useState([]);
  const [decryptedKeystrokes, setDecryptedKeystrokes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [decrypting, setDecrypting] = useState(false);
  const [showDecrypted, setShowDecrypted] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('messages');
  const [exportAnchorEl, setExportAnchorEl] = useState(null);
  const exportOpen = Boolean(exportAnchorEl);

  useEffect(() => {
    loadKeystrokes();
  }, [clientId]);

  const loadKeystrokes = async () => {
    setLoading(true);
    setError(null);
    try {
      const logs = await getKeystrokes(clientId);
      setKeystrokes(logs);
      
      if (logs.length > 0 && logs[0].client_id) {
        setClient({ client_id: logs[0].client_id });
      }
    } catch (error) {
      console.error('Failed to load keystrokes:', error);
      setError('Failed to load keystrokes. Make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  const decryptKeystrokes = async () => {
    setDecrypting(true);
    try {
      const response = await fetch('http://localhost:5000/api/dashboard/decrypt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ keystrokes: keystrokes })
      });
      
      if (response.ok) {
        const data = await response.json();
        setDecryptedKeystrokes(data.decrypted);
        setShowDecrypted(true);
      } else {
        throw new Error('Decryption failed');
      }
    } catch (error) {
      console.error('Decryption error:', error);
      alert('Failed to decrypt keystrokes. Make sure the server is running.');
    } finally {
      setDecrypting(false);
    }
  };

  const handleExportClick = (event) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setExportAnchorEl(null);
  };

  const combineKeystrokesToMessages = (decryptedData) => {
    const messages = [];
    let currentMessage = '';
    let currentWindow = '';
    let currentTimestamp = '';
    let lastWindow = '';
    
    decryptedData.forEach((log) => {
      const key = log.keystrokes;
      const windowTitle = log.window_title;
      
      if (windowTitle !== lastWindow && currentMessage) {
        messages.push({
          text: currentMessage,
          window: lastWindow,
          timestamp: currentTimestamp,
          keyCount: currentMessage.length
        });
        currentMessage = '';
      }
      
      if (key === '[BACKSPACE]') {
        currentMessage = currentMessage.slice(0, -1);
      } else if (key === '\n') {
        currentMessage += '↵';
      } else if (key === ' ') {
        currentMessage += ' ';
      } else if (key === '\t') {
        currentMessage += '    ';
      } else if (key && key.length === 1 && key.match(/[a-zA-Z0-9]/)) {
        currentMessage += key;
      } else if (key && key.length === 1) {
        currentMessage += key;
      } else if (key && !key.startsWith('Key.')) {
        currentMessage += key;
      }
      
      lastWindow = windowTitle;
      if (!currentTimestamp) currentTimestamp = log.timestamp;
    });
    
    if (currentMessage) {
      messages.push({
        text: currentMessage,
        window: lastWindow,
        timestamp: currentTimestamp,
        keyCount: currentMessage.length
      });
    }
    
    return messages;
  };

  // Export as JSON
  const exportAsJSON = () => {
    const dataToExport = showDecrypted ? decryptedKeystrokes : keystrokes;
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `keystrokes_${clientId}_${new Date().toISOString()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    handleExportClose();
  };

  // Export as PDF
  const exportAsPDF = () => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height;
    let yPosition = 20;
    
    // Add Title
    doc.setFontSize(18);
    doc.text('Keystroke Activity Report', 14, yPosition);
    yPosition += 10;
    
    // Add Client Info
    doc.setFontSize(10);
    doc.text(`Client ID: ${clientId}`, 14, yPosition);
    yPosition += 6;
    doc.text(`Report Generated: ${new Date().toLocaleString()}`, 14, yPosition);
    yPosition += 6;
    doc.text(`Total Keystrokes: ${keystrokes.length}`, 14, yPosition);
    yPosition += 6;
    doc.text(`Decrypted: ${showDecrypted ? 'Yes' : 'No'}`, 14, yPosition);
    yPosition += 15;
    
    if (activeTab === 'messages' && showDecrypted && decryptedKeystrokes.length > 0) {
      // Export Messages
      const messages = combineKeystrokesToMessages(decryptedKeystrokes);
      
      doc.setFontSize(14);
      doc.text('Messages', 14, yPosition);
      yPosition += 10;
      
      messages.forEach((msg, index) => {
        // Check if we need a new page
        if (yPosition > pageHeight - 60) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text(`Message ${index + 1}`, 14, yPosition);
        yPosition += 5;
        
        doc.setFont(undefined, 'normal');
        doc.text(`Window: ${msg.window?.split('[')[0] || 'Unknown'}`, 14, yPosition);
        yPosition += 5;
        doc.text(`Time: ${new Date(msg.timestamp).toLocaleString()}`, 14, yPosition);
        yPosition += 5;
        doc.text(`Characters: ${msg.keyCount}`, 14, yPosition);
        yPosition += 5;
        
        // Message content with word wrap
        const splitText = doc.splitTextToSize(msg.text, 180);
        doc.text(splitText, 14, yPosition);
        yPosition += (splitText.length * 5) + 8;
      });
      
    } else {
      // Export Raw Keystrokes
      const dataToShow = showDecrypted ? decryptedKeystrokes : keystrokes;
      
      // Prepare table data
      const tableData = dataToShow.map(log => {
        let displayText = '';
        if (showDecrypted) {
          if (typeof log === 'object' && log.decrypted) {
            displayText = log.decrypted;
          } else if (typeof log === 'string') {
            displayText = log;
          } else if (log.keystrokes) {
            displayText = log.keystrokes;
          }
        } else {
          displayText = log.keystrokes ? log.keystrokes.substring(0, 50) + '...' : '[ENCRYPTED]';
        }
        
        return [
          new Date(log.timestamp).toLocaleString(),
          log.window_title?.split('[')[0] || 'Unknown',
          displayText
        ];
      });
      
      doc.autoTable({
        startY: yPosition,
        head: [['Timestamp', 'Window', 'Keystroke']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 8, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 60 },
          2: { cellWidth: 70 }
        }
      });
    }
    
    // Add footer with page numbers
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 10, { align: 'center' });
    }
    
    doc.save(`keystrokes_report_${clientId}_${new Date().toISOString().slice(0, 19)}.pdf`);
    handleExportClose();
  };

  const formatKeystroke = (keystroke) => {
    if (keystroke === '\n') return '[ENTER]';
    if (keystroke === '\t') return '[TAB]';
    if (keystroke === ' ') return '[SPACE]';
    if (keystroke === '[BACKSPACE]') return '[BACKSPACE]';
    return keystroke;
  };

  const displayRawKeystrokes = () => {
    const dataToShow = showDecrypted ? decryptedKeystrokes : keystrokes;
    
    if (showDecrypted && decryptedKeystrokes.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={3} align="center">
            <Typography color="textSecondary" py={4}>
              Click "Decrypt" to view the actual keystrokes
            </Typography>
          </TableCell>
        </TableRow>
      );
    }

    return dataToShow.map((log, index) => {
      let displayText = '';
      let isEncrypted = false;
      
      if (showDecrypted) {
        if (typeof log === 'object' && log.decrypted) {
          displayText = log.decrypted;
        } else if (typeof log === 'string') {
          displayText = log;
        } else if (log.keystrokes) {
          displayText = log.keystrokes;
        }
      } else {
        displayText = log.keystrokes ? log.keystrokes.substring(0, 50) + '...' : '[ENCRYPTED]';
        isEncrypted = true;
      }
      
      return (
        <TableRow key={index} hover>
          <TableCell>
            {new Date(log.timestamp).toLocaleString()}
          </TableCell>
          <TableCell>
            <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
              {log.window_title || 'Unknown'}
            </Typography>
          </TableCell>
          <TableCell>
            <code style={{ 
              backgroundColor: isEncrypted ? '#fff3e0' : '#e8f5e8',
              padding: '2px 6px',
              borderRadius: 4,
              color: isEncrypted ? '#ed6c02' : '#2e7d32',
              fontSize: '12px',
              wordBreak: 'break-all'
            }}>
              {isEncrypted ? '🔒 ' : '🔓 '}
              {showDecrypted ? formatKeystroke(displayText) : displayText}
            </code>
          </TableCell>
        </TableRow>
      );
    });
  };

  const displayMessages = () => {
    if (!showDecrypted) {
      return (
        <Box textAlign="center" py={8}>
          <Lock sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography color="textSecondary" gutterBottom>
            Click "Decrypt" to view readable messages
          </Typography>
          <Button
            variant="contained"
            startIcon={<LockOpen />}
            onClick={decryptKeystrokes}
            disabled={decrypting || keystrokes.length === 0}
            sx={{ mt: 2 }}
          >
            {decrypting ? <CircularProgress size={24} /> : "Decrypt Messages"}
          </Button>
        </Box>
      );
    }

    if (decryptedKeystrokes.length === 0) {
      return (
        <Box textAlign="center" py={4}>
          <Typography color="textSecondary">
            No keystrokes found. Click "Decrypt" to process the data.
          </Typography>
        </Box>
      );
    }

    const messages = combineKeystrokesToMessages(decryptedKeystrokes);
    
    if (messages.length === 0) {
      return (
        <Box textAlign="center" py={4}>
          <Typography color="textSecondary">
            No readable messages found. Try typing more text.
          </Typography>
        </Box>
      );
    }

    return messages.map((msg, index) => (
      <Card key={index} sx={{ mb: 2, bgcolor: '#f9f9f9' }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Chip 
              label={msg.window?.split('[')[0] || 'Unknown'} 
              size="small" 
              color="primary" 
              variant="outlined"
            />
            <Typography variant="caption" color="textSecondary">
              {new Date(msg.timestamp).toLocaleString()}
            </Typography>
          </Box>
          <Typography variant="body1" sx={{ 
            fontFamily: 'monospace', 
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            bgcolor: '#f5f5f5',
            p: 2,
            borderRadius: 1,
            mt: 1
          }}>
            {msg.text}
          </Typography>
          <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
            {msg.keyCount} characters
          </Typography>
        </CardContent>
      </Card>
    ));
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate('/dashboard')} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Keystroke Logs - Client: {clientId?.substring(0, 16)}...
        </Typography>
        
        {/* Tab Toggle */}
        <Button
          variant={activeTab === 'messages' ? "contained" : "outlined"}
          startIcon={<Message />}
          onClick={() => setActiveTab('messages')}
          sx={{ mr: 1 }}
        >
          Messages
        </Button>
        <Button
          variant={activeTab === 'raw' ? "contained" : "outlined"}
          onClick={() => setActiveTab('raw')}
          sx={{ mr: 1 }}
        >
          Raw Keystrokes
        </Button>
        
        {/* Export Dropdown Button */}
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={handleExportClick}
          sx={{ mr: 1 }}
        >
          Export
        </Button>
        <Menu
          anchorEl={exportAnchorEl}
          open={exportOpen}
          onClose={handleExportClose}
        >
          <MenuItem onClick={exportAsJSON}>
            <ListItemIcon>
              <Description fontSize="small" />
            </ListItemIcon>
            <ListItemText>Export as JSON</ListItemText>
          </MenuItem>
          <MenuItem onClick={exportAsPDF}>
            <ListItemIcon>
              <PictureAsPdf fontSize="small" />
            </ListItemIcon>
            <ListItemText>Export as PDF</ListItemText>
          </MenuItem>
        </Menu>
        
        <Button
          variant={showDecrypted ? "contained" : "outlined"}
          startIcon={showDecrypted ? <LockOpen /> : <Lock />}
          onClick={decryptKeystrokes}
          disabled={decrypting || keystrokes.length === 0}
          sx={{ mr: 1 }}
        >
          {decrypting ? <CircularProgress size={24} /> : (showDecrypted ? "Decrypted" : "Decrypt")}
        </Button>
        <IconButton onClick={loadKeystrokes}>
          <Refresh />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {keystrokes.length === 0 && !error && (
        <Alert severity="info">
          No keystrokes found for this client. Make sure the client is running and has sent data.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  {activeTab === 'messages' ? 'Readable Messages' : 'Keystroke Logs'}
                  {showDecrypted && decryptedKeystrokes.length > 0 && activeTab === 'messages' && (
                    <Chip 
                      label={`${combineKeystrokesToMessages(decryptedKeystrokes).length} messages`} 
                      color="success" 
                      size="small" 
                      sx={{ ml: 2 }} 
                    />
                  )}
                  {showDecrypted && activeTab === 'raw' && (
                    <Chip label="Decrypted" color="success" size="small" sx={{ ml: 2 }} />
                  )}
                  {!showDecrypted && keystrokes.length > 0 && (
                    <Chip label="Encrypted" color="warning" size="small" sx={{ ml: 2 }} />
                  )}
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              
              {activeTab === 'messages' ? (
                <Box sx={{ maxHeight: 600, overflow: 'auto' }}>
                  {displayMessages()}
                </Box>
              ) : (
                <TableContainer sx={{ maxHeight: 600 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Window</TableCell>
                        <TableCell>Keystroke</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {displayRawKeystrokes()}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default ClientView;