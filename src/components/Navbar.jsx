import React, { useState } from 'react';
import { FaBars, FaMoon, FaSun, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import './Navbar.css';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { currency, setCurrency, theme, toggleTheme } = useSettings();
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className='header'>
      <div className='container'>
        <Link to='/' className='logo' onClick={closeMenu}>Crypto Portfolio Tracker</Link>

        <nav className={menuOpen ? 'nav-menu open' : 'nav-menu'} aria-label='Main'>
          <Link to='/#movers' onClick={closeMenu}>Biggest moves</Link>
          <Link to='/#about' onClick={closeMenu}>Reading the numbers</Link>
          <Link to='/crypto' onClick={closeMenu}>All coins</Link>
          <Link to='/portfolio' className='nav-main' onClick={closeMenu}>Portfolio</Link>
        </nav>

        <div className='currency' role='group' aria-label='Currency'>
          {['CAD', 'USD'].map((code) => (
            <button
              key={code}
              type='button'
              aria-pressed={currency === code}
              onClick={() => setCurrency(code)}
            >
              {code}
            </button>
          ))}
        </div>

        <button
          type='button'
          className='icon-button'
          aria-label={theme === 'dark' ? 'Use light mode' : 'Use dark mode'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <FaSun size={18} /> : <FaMoon size={18} />}
        </button>

        <button
          type='button'
          className='icon-button hamburger'
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
