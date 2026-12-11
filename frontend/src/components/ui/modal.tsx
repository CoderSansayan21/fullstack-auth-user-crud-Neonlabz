'use client';

import { useEffect, useRef } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  closeDisabled?: boolean;
}

export function Modal({ open, onClose, title, children, closeDisabled = false }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    const handleCancel = (event: Event) => {
      if (closeDisabled) event.preventDefault();
    };
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [closeDisabled, onClose, open]);

  function handleBackdropClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget && !closeDisabled) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onClick={handleBackdropClick}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#b99542]/65 bg-[#232323] p-0 text-[#f5e6c0] shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop:bg-black/75"
    >
      <div className="max-h-[85dvh] overflow-y-auto p-6">
        <h2 id="modal-title" className="text-xl font-semibold text-[#f5e6c0]">
          {title}
        </h2>
        <div className="mt-5">{children}</div>
      </div>
    </dialog>
  );
}
