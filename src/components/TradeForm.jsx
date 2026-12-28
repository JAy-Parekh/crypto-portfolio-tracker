import React, { useState } from 'react';

const getToday = () => {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const TradeForm = ({ coins, onAdd }) => {
  const [type, setType] = useState('buy');
  const [uuid, setUuid] = useState('');
  const [date, setDate] = useState(getToday);
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [fee, setFee] = useState('');
  const [message, setMessage] = useState({ text: '', isError: false });

  const submit = (event) => {
    event.preventDefault();
    const coin = coins.find((item) => item.uuid === uuid);
    if (!coin) return;

    const error = onAdd({
      type,
      uuid,
      name: coin.name,
      symbol: coin.symbol,
      iconUrl: coin.iconUrl,
      date,
      quantity: Number(quantity),
      price: Number(price),
      fee: Number(fee || 0),
    });

    if (error) {
      setMessage({ text: error, isError: true });
      return;
    }
    setMessage({ text: `${coin.name} ${type === 'buy' ? 'purchase' : 'sale'} added.`, isError: false });
    setQuantity('');
    setPrice('');
    setFee('');
  };

  return (
    <form className='trade-form' onSubmit={submit}>
      <h2>Add a trade</h2>

      <fieldset>
        <legend className='sr-only'>Trade type</legend>
        {['buy', 'sell'].map((value) => (
          <label key={value}>
            <input
              type='radio'
              name='type'
              value={value}
              checked={type === value}
              onChange={() => setType(value)}
            />
            {value === 'buy' ? 'Buy' : 'Sell'}
          </label>
        ))}
      </fieldset>

      <label>
        Coin
        <select required value={uuid} onChange={(event) => setUuid(event.target.value)}>
          <option value=''>Choose a coin</option>
          {coins.map((coin) => (
            <option key={coin.uuid} value={coin.uuid}>{coin.name} ({coin.symbol})</option>
          ))}
        </select>
      </label>

      <label>
        Date
        <input type='date' required min='2009-01-03' max={getToday()} value={date} onChange={(event) => setDate(event.target.value)} />
      </label>

      <label>
        Number of coins
        <input type='number' inputMode='decimal' required min='0.00000001' step='any' value={quantity} onChange={(event) => setQuantity(event.target.value)} />
      </label>

      <label>
        Price per coin (CAD)
        <input type='number' inputMode='decimal' required min='0' step='any' value={price} onChange={(event) => setPrice(event.target.value)} />
      </label>

      <label>
        Fee (CAD, optional)
        <input type='number' inputMode='decimal' min='0' step='any' value={fee} onChange={(event) => setFee(event.target.value)} />
      </label>

      <button type='submit' className='btn'>{type === 'buy' ? 'Add purchase' : 'Add sale'}</button>
      <p role='status' className={message.isError ? 'loss' : ''}>{message.text}</p>
      <p className='hint'>Traded one coin for another? Add a sale of the first and a purchase of the second, at their CAD value that day.</p>
    </form>
  );
};

export default TradeForm;
