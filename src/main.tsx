import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
<<<<<<< HEAD
import './utils/clearCache'; // Enable clearAllCache() in console
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);