const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const { circle } = require('../config');

const http = axios.create({
  baseURL: circle.baseUrl,
  headers: {
    'Authorization': `Bearer ${circle.apiKey}`,
    'Content-Type': 'application/json',
  },
});

// Retry on rate limit
http.interceptors.response.use(null, async (err) => {
  if (err.response?.status === 429) {
    await new Promise(r => setTimeout(r, 1000));
    return http.request(err.config);
  }
  throw err;
});

module.exports = { http, uuidv4 };