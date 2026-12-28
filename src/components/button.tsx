import type { ButtonHTMLAttributes } from 'react';
import styles from './button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  look?: 'primary' | 'secondary' | 'link';
};

export function Button({ look = 'primary', type = 'button', ...props }: Props) {
  return <button {...props} type={type} className={styles[look]} />;
}
