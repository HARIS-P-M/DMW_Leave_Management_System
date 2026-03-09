import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './utils/clearCache'; // Enable clearAllCache() in console

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);