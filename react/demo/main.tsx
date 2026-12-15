import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@meghjs/meghui-react/styles.css';
import './kit.css';
import './demo.css';
import { App } from './App';

if (location.hash === '#fixes') {
  void import('./fixes').then(({ runFixes }) => runFixes());
} else {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
}
