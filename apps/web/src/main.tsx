import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { makeRouter } from './router';
import './setup';
import './styles/index.css';

createRoot(document.getElementById('app')!).render(<RouterProvider router={makeRouter()} />);
