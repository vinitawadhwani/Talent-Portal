import React, { useEffect, useState } from 'react';

interface Props { message: string; onDone: () => void; }

export const Toast = ({ message, onDone }: Props) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); setTimeout(onDone, 300); }, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="toast" style={{ opacity: visible ? 1 : 0, transition: 'opacity .3s' }}>
      {message}
    </div>
  );
};
