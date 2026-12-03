import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import './animation.css';
import { AnimationApp } from './AnimationApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AnimationApp />
  </StrictMode>,
);
