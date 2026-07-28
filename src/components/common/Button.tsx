import React from 'react';

type Variant = 'primary' | 'ghost' | 'outline' | 'success' | 'danger' | 'teams';
type Size = 'default' | 'sm' | 'xs';

interface Props {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  block?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
  style?: React.CSSProperties;
}

const sizeMap: Record<Size, string> = { default: '', sm: 'btn-sm', xs: 'btn-xs' };

export const Button = ({ children, variant = 'primary', size = 'default', block, disabled, onClick, type = 'button', className = '', style }: Props) => (
  <button
    type={type}
    disabled={disabled}
    onClick={onClick}
    style={style}
    className={`btn btn-${variant} ${sizeMap[size]} ${block ? 'btn-block' : ''} ${className}`}
  >
    {children}
  </button>
);
