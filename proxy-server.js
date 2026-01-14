import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = 3001;

// Configure CORS to allow all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Handle preflight requests
app.options('*', cors());

// Health check endpoint
app.get('/health', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', message: 'Proxy server is running' });
});

app.get('/api/wordle/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const apiUrl = `https://www.nytimes.com/svc/wordle/v2/${date}.json`;
    
    console.log(`Proxying request for date: ${date}`);
    console.log(`Fetching from: ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      console.error(`NY Times API returned status: ${response.status}`);
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Content-Type', 'application/json');
      return res.status(response.status).json({ error: 'Failed to fetch word', status: response.status });
    }
    
    const data = await response.json();
    console.log('Successfully fetched word data');
    
    // Set CORS headers explicitly and ensure JSON content type
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.header('Content-Type', 'application/json');
    res.json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Content-Type', 'application/json');
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Catch-all route for 404s - always return JSON
app.use((req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Content-Type', 'application/json');
  res.status(404).json({ error: 'Not found', path: req.path });
});

// Listen on all interfaces (0.0.0.0) so Android devices can access it
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Wordle proxy server running on http://localhost:${PORT}`);
  console.log(`Accessible from Android emulator at: http://10.0.2.2:${PORT}`);
  console.log(`For physical devices, use your computer's IP address`);
});

