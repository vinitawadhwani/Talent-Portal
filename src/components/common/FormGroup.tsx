import React from 'react';

interface Props {
  label: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const FormGroup = ({ label, children, style }: Props) => (
  <div className="form-group" style={style}>
    <label>{label}</label>
    {children}
  </div>
);
