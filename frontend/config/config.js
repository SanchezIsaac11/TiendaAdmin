const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_URL = isLocal
  ? 'http://localhost:3000/api'
  : 'https://tiendaadmin-api.onrender.com/api';
