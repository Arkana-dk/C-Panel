import React, { useEffect } from 'react';
import { Icon } from './Icon';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  titleClassName?: string;
  isAlert?: boolean;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-md',
  titleClassName = 'text-light-on-surface dark:text-dark-on-surface',
  isAlert = false,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role={isAlert ? 'alertdialog' : 'dialog'}
      aria-modal="true"
    >
      <div
        className={`rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant w-full ${maxWidth} shadow-lg overflow-hidden`}
      >
        <header className="px-6 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className={`font-headline text-title-lg ${titleClassName}`}>{title}</h2>
            {subtitle && (
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          {!isAlert && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <Icon name="close" className="text-[20px]" />
            </button>
          )}
        </header>
        {children}
      </div>
    </div>
  );
};
