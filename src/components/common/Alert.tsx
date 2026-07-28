import React from 'react';

type AlertType = 'info' | 'warn' | 'success';

interface Props {
  type?: AlertType;
  children: React.ReactNode;
}

export const Alert = ({ type = 'info', children }: Props) => (
  <div className={`alert alert-${type}`}>{children}</div>
);
