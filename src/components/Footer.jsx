import React from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './Footer.css';

// Paste your profile links here. An empty one stays hidden.
const socialLinks = [
  { name: 'GitHub', url: '', Icon: FaGithub },
  { name: 'LinkedIn', url: '', Icon: FaLinkedin },
].filter((link) => link.url);

const Footer = () => (
  <footer className='footer'>
    <div className='container'>
      <p>Price data from Coinranking. For information only, not financial advice.</p>
      <nav aria-label='Footer'>
        <Link to='/'>Home</Link>
        <Link to='/crypto'>All coins</Link>
        <Link to='/portfolio'>Portfolio</Link>
        {socialLinks.map(({ name, url, Icon }) => (
          <a key={name} href={url} target='_blank' rel='noreferrer'><Icon /> {name}</a>
        ))}
      </nav>
    </div>
  </footer>
);

export default Footer;
