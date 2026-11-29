import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import PoseLab from './components/PoseLab';
import PropLab from './components/PropLab';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    {window.location.hash === '#poselab' ? <PoseLab /> : window.location.hash === '#proplab' ? <PropLab /> : <App />}
  </React.StrictMode>
);