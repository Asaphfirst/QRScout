import { createRoot } from 'react-dom/client';
import { App } from './app.tsx';
import './index.css';
import { startUpdateChecks } from './store/update';

const root = createRoot(document.getElementById('app')!);

startUpdateChecks();
root.render(<App />);
