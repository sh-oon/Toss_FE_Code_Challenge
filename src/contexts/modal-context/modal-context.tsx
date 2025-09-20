import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ModalContextValue, ModalInstance, ModalOptions, ModalRender } from './modal-context.types';
import { DEFAULT_OPTIONS } from './modal-context.constant';
import { ModalA11yStyles, ModalStackView } from './modal-context.ui';

const ModalContext = createContext<ModalContextValue | null>(null);

export function useModal(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('[ModalContext] Provider가 없습니다.');
  return ctx;
}

// body scroll lock 카운터 (스택 기반)
let __scrollLockCount = 0;

function lockBodyScroll() {
  if (__scrollLockCount++ === 0) {
    const doc = document.documentElement;
    doc.setAttribute('data-modal-scroll-lock', '');
    const scrollBarWidth = window.innerWidth - doc.clientWidth;
    // 스크롤바 공간 보정
    document.body.style.overflow = 'hidden';
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }
  }
}

function unlockBodyScroll() {
  if (--__scrollLockCount <= 0) {
    __scrollLockCount = 0;
    document.documentElement.removeAttribute('data-modal-scroll-lock');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }
}

interface ModalProviderProps {
  readonly children: React.ReactNode;
}

export function ModalProvider({ children }: ModalProviderProps) {
  const [stack, setStack] = useState<ModalInstance<any>[]>([]);
  const idRef = useRef(0);
  const portalRootRef = useRef<HTMLElement | null>(null);

  const prefersReducedMotion = useMemo(() =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  []);

  // portalRoot 생성
  useEffect(() => {
    let root = document.getElementById('modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modal-root';
      document.body.appendChild(root);
    }
    portalRootRef.current = root;
  }, []);

  const removeById = useCallback((id: number) => {
    setStack(prev => prev.filter(m => m.id !== id));
  }, []);

  const open = useCallback(<T,>(render: ModalRender<T>, options?: ModalOptions): Promise<T | null> => {
    const id = ++idRef.current;
    const merged: Required<ModalOptions> = {
      ...DEFAULT_OPTIONS,
      ...options,
    };

    if (prefersReducedMotion) {
      merged.durationMs = 0;
    }

    const triggerEl = document.activeElement as HTMLElement | null;

    return new Promise<T | null>((resolve) => {
      const instance: ModalInstance<T> = {
        id,
        render,
        options: merged,
        resolve,
        phase: merged.animate ? 'enter' : 'idle',
        triggerEl,
        labelId: `modal-${id}-label`,
        descId: `modal-${id}-desc`,
      };

      setStack(prev => {
        const next = [...prev, instance];
        if (prev.length === 0) {
          lockBodyScroll();
        }
        return next;
      });

      if (merged.animate) {
        requestAnimationFrame(() => {
          setStack(prev => prev.map(m => (m.id === id ? { ...m, phase: 'idle' } : m)));
        });
      }
    });
  }, [prefersReducedMotion]);

  const settle = useCallback((id: number, payload: any = null) => {
    const instance = stack.find(m => m.id === id);
    if (!instance) return;

    const duration = instance.options.durationMs;

    setStack(prev => prev.map(m => (m.id === id ? { ...m, phase: 'exit' } : m)));

    setTimeout(() => {
      removeById(id);

      // 포커스 복귀
      instance.triggerEl?.focus();

      // resolve 호출
      instance.resolve(payload);

      // 스택이 비면 body scroll unlock
      setStack(prev => {
        if (prev.length <= 1) {
          unlockBodyScroll();
        }
        return prev;
      });
    }, duration);
  }, [removeById, stack]);

  const closeTop = useCallback(<T,>(value: T) => {
    const top = stack.at(-1);
    if (top) {
      settle(top.id, value);
    }
  }, [stack, settle]);

  const dismissTop = useCallback(() => {
    const top = stack.at(-1);
    if (top) {
      settle(top.id, null);
    }
  }, [stack, settle]);

  const contextValue = useMemo(() => ({
    open,
    closeTop,
    dismissTop,
    size: stack.length,
  }), [open, closeTop, dismissTop, stack.length]);

  return (
    <ModalContext.Provider value={contextValue}>
      {children}
      {portalRootRef.current && createPortal(
        <ModalStackView
          stack={stack}
          onClose={(id, value) => settle(id, value)}
        />,
        portalRootRef.current
      )}
      <ModalA11yStyles />
    </ModalContext.Provider>
  );
}