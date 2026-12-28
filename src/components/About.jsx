import React from 'react';
import './About.css';

const About = () => (
  <section className='about' id='about'>
    <div className='container'>
      <h2>Reading the numbers</h2>
      <dl>
        <div>
          <dt>Market cap</dt>
          <dd>The price of one coin multiplied by the number of coins in circulation. It shows how big a coin is, which price alone does not.</dd>
        </div>
        <div>
          <dt>24-hour volume</dt>
          <dd>The total value traded in the last day. Low volume means a coin can be harder to buy or sell at the price you see.</dd>
        </div>
        <div>
          <dt>24-hour change</dt>
          <dd>How far the price has moved since the same time yesterday. One day says little about where it goes next.</dd>
        </div>
      </dl>
    </div>
  </section>
);

export default About;
