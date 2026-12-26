import http from 'node:http';
import apiHandler from './api/[...path].js';

const PORT = Number(process.env.API_PORT || 3001);
const HOST = process.env.API_HOST || '0.0.0.0';

const server = http.createServer(async (req, res) => {
  try {
    await apiHandler(req, res);
  } catch (error) {
    console.error('API error:', error);

    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
    }

    if (!res.writableEnded) {
      res.end(JSON.stringify({
        error: 'Internal server error'
      }));
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  console.log('\nStopping API server...');
  server.close(() => process.exit(0));
});
