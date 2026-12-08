import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Staff from './Staff.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(window.location.pathname.startsWith('/staff') ? <Staff /> : <App />);
