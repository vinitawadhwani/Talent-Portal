require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }));
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: 'mock-ai', message: 'Running in offline demo mode - no API key needed!' });
});

// Mock endpoint - not actually called since frontend uses mock service
app.post('/api/claude', (req, res) => {
  res.json({ content: [{ type: 'text', text: 'Mock response' }] });
});

app.listen(PORT, () => {
  console.log('\n✅ Codvo Talent Portal Server started');
  console.log('   Mode: Offline Demo (no API key needed)');
  console.log('   Server: http://localhost:' + PORT);
  console.log('   App:    http://localhost:3000\n');
});
