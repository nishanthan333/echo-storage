import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-mono/400.css';
import './styles.css';
import ComparePage from './ComparePage.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><ComparePage /></StrictMode>);
