import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/cairo/800.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import './index.css';
import { GameStateProvider } from './state/gameStore';

createRoot(document.getElementById('root')!).render(
  <GameStateProvider>
    <App />
  </GameStateProvider>
);
