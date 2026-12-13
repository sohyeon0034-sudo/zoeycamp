import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import PoseLab from './components/PoseLab';
import PropLab from './components/PropLab';
import { SeaLab } from './components/GameCanvas';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    {window.location.hash === '#poselab' ? <PoseLab /> : window.location.hash === '#proplab' ? <PropLab /> : window.location.hash === '#sealab' ? <SeaLab /> : <App />}
  </React.StrictMode>
);
// Offline cache for the installed app (production builds only; the dev server stays uncached).
// No service worker inside the iOS app: its files are already on the phone.
if (import.meta.env.PROD && import.meta.env.VITE_TARGET !== 'app' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => console.error('Service worker registration failed', error));
  });
}
