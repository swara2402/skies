import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { SoundtrackProvider } from './components/SoundtrackProvider';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <SoundtrackProvider>
    <App />
  </SoundtrackProvider>,
);
