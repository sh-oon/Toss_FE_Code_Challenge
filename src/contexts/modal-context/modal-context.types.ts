export type ModalPhase = "enter" | "idle" | "exit";

export type ModalControls<T = unknown> = {
  close: (value: T) => void;
  dismiss: () => void;
};

export type ModalRender<T = unknown> = (controls: ModalControls<T>) => React.ReactNode;

export type ModalOptions = {
  dismissOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  animate?: boolean;
  durationMs?: number;
  baseZIndex?: number;
};

export type ModalInstance<T = unknown> = {
  id: number;
  render: ModalRender<T>;
  options: Required<ModalOptions>;
  resolve: (value: T | null) => void;
  phase: ModalPhase;
  triggerEl: HTMLElement | null;
  labelId: string;
  descId: string;
};

export type ModalContextValue = {
  open: <T>(render: ModalRender<T>, options?: ModalOptions) => Promise<T | null>;
  closeTop: <T>(value: T) => void;
  dismissTop: () => void;
  size: number;
};