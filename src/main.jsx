import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider, ScrollRestoration, Outlet } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import './index.css';
import CoinPage from './components/CoinPage';
import Crypto from './components/Crypto';
import Footer from './components/Footer';
import Home from './components/Home';
import Navbar from './components/Navbar';
import Portfolio from './components/Portfolio';

// Shared by every page. ScrollRestoration opens new pages at the top
// and scrolls to sections for links like /#movers
const Layout = () => (
  <>
    <Navbar />
    <main>
      <Outlet />
    </main>
    <Footer />
    <ScrollRestoration />
  </>
);

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/crypto', element: <Crypto /> },
      { path: '/coin/:uuid', element: <CoinPage /> },
      { path: '/portfolio', element: <Portfolio /> },
      { path: '*', element: <Navigate to='/' replace /> },
    ],
  },
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <SettingsProvider>
      <RouterProvider router={router} />
    </SettingsProvider>
  </React.StrictMode>
);
