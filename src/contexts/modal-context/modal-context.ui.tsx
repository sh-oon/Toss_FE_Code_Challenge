import React, { useEffect, useRef } from 'react';
import type { ModalInstance } from './modal-context.types';

interface ModalStackViewProps {
  readonly stack: ModalInstance<any>[];
  readonly onClose: (id: number, value?: any) => void;
}

export function ModalStackView({ stack, onClose }: ModalStackViewProps) {
  return (
    <>
      {stack.map((instance, index) => (
        <ModalDialog
          key={instance.id}
          instance={instance}
          onClose={onClose}
        />
      ))}
    </>
  );
}

interface ModalDialogProps {
  readonly instance: ModalInstance<any>;
  readonly onClose: (id: number, value?: any) => void;
}

function ModalDialog({ instance, onClose }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (instance.phase === 'idle' || instance.phase === 'enter') {
      // showModal()로 열면 자동으로 focus trap이 활성화됩니다
      dialog.showModal();
    } else if (instance.phase === 'exit') {
      dialog.close();
    }

    // ESC 키와 backdrop 클릭은 자동으로 처리됩니다
    const handleClose = () => {
      if (instance.options.closeOnEsc) {
        onClose(instance.id, null);
      }
    };

    const handleCancel = (e: Event) => {
      e.preventDefault(); // 기본 ESC 동작 방지
      if (instance.options.closeOnEsc) {
        onClose(instance.id, null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      // backdrop 클릭 감지
      if (e.target === dialog && instance.options.dismissOnBackdrop) {
        onClose(instance.id, null);
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleClick);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleClick);
    };
  }, [instance, onClose]);

  const getTransform = () => {
    switch (instance.phase) {
      case 'enter':
      case 'exit':
        return 'translateY(12px) scale(0.98)';
      default:
        return 'translateY(0) scale(1)';
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={instance.labelId}
      aria-describedby={instance.descId}
      className="modal-dialog"
      style={{
        padding: 0,
        border: 'none',
        borderRadius: 12,
        backgroundColor: 'white',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
        width: 'min(92vw, 640px)',
        maxHeight: '82vh',
        display: 'grid',
        gridTemplateRows: 'auto minmax(0, 1fr) auto',
        transform: getTransform(),
        transition: instance.options.animate 
          ? `transform ${instance.options.durationMs}ms ease, opacity ${instance.options.durationMs}ms ease` 
          : undefined,
        opacity: instance.phase === 'enter' ? 0 : 1,
      }}
    >
      {instance.render({
        close: (value: any) => onClose(instance.id, value),
        dismiss: () => onClose(instance.id, null),
      })}
    </dialog>
  );
}

export function ModalA11yStyles() {
  return (
    <style>{`
      /* dialog 기본 스타일 리셋 */
      .modal-dialog {
        margin: auto;
      }
      
      /* backdrop 스타일링 */
      .modal-dialog::backdrop {
        background-color: rgba(0, 0, 0, 0.45);
        animation: fade-in 0.2s ease;
      }
      
      @keyframes fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @media (prefers-reduced-motion: reduce) {
        .modal-dialog, .modal-dialog::backdrop { 
          transition: none !important; 
          animation: none !important;
        }
      }
      
      [data-modal-scroll-lock] { 
        overscroll-behavior: contain; 
      }
    `}</style>
  );
}