import dotenv from 'dotenv';
import { createApp } from './app.js';

dotenv.config({ quiet: true });

const PORT = 4000;

// 127.0.0.1 means only this computer can reach the server
const server = createApp({ apiKey: process.env.RAPIDAPI_KEY?.trim() }).listen(PORT, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`API server is ready on port ${PORT}`);
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE'
    ? `Port ${PORT} is already in use. Close the other copy of this app first.`
    : error);
  process.exit(1);
});
