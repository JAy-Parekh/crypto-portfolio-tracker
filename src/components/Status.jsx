import React from 'react';

// Shows the loading text, or an error with a retry button
const Status = ({ loading, error, onRetry, label = 'Loading coins...' }) => {
  if (loading) return <p className='status' role='status'>{label}</p>;
  if (!error) return null;

  return (
    <div className='status' role='alert'>
      <p>{error}</p>
      <button type='button' className='btn' onClick={onRetry}>Try again</button>
    </div>
  );
};

export default Status;
