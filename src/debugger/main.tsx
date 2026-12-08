import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import './debugger.css';
import './picker.css';
import './quiz.css';
import './info.css';
import { App } from './App';
import { loadUserData } from './userData';

// The app reads saved settings while it renders, so load them first.
loadUserData();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
