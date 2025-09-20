import React, { useId, useRef, useState } from 'react';
import type { ModalControls } from '../contexts/modal-context';

export type FormResult = { name: string; email: string };

export type FormModalProps = { title?: string; description?: string };

function VisuallyHidden({ children }: { children: React.ReactNode }) {
  return (
    <span 
      style={{
      position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
      overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0,
      }}
    >
      {children}
    </span>
  );
}

export function FormModal({ title = '입력', description = '정보를 입력하세요', controls }: FormModalProps & { controls: ModalControls<FormResult> }) {
  const liveId = useId();
  const [errors, setErrors] = useState<{ email?: string }>({});
  const formRef = useRef<HTMLFormElement | null>(null);

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') ?? '');
    const email = String(formData.get('email') ?? '');

    const nextErrors: { email?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = '올바른 이메일 주소를 입력하세요.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      const firstErrorEl = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstErrorEl?.focus?.();
      return;
    }

    controls.close({ name, email });
  };

  const labelId = useId();
  const descId = useId();

  return (
    <>
      <header style={{ padding: 16, borderBottom: '1px solid #eee' }}>
        <h3 id={labelId} tabIndex={-1} style={{ margin: 0, fontSize: 18 }}>{title}</h3>
      </header>
      <div id={descId} style={{ padding: 16, color: '#444' }}>{description}</div>
      <form ref={formRef} onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 12, overflow: 'auto' }}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>이름</span>
          <input name="name" required aria-describedby={`${liveId}-name`} style={inputStyle} />
          <VisuallyHidden><span id={`${liveId}-name`}>이름 입력</span></VisuallyHidden>
        </label>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>이메일</span>
          <input
            name="email"
            type="email"
            required
            aria-invalid={errors.email ? 'true' : 'false'}
            aria-describedby={`${liveId}-email ${errors.email ? liveId + '-email-error' : ''}`.trim()}
            style={{ ...inputStyle, borderColor: errors.email ? '#ef4444' : '#ddd' }}
          />
          {errors.email && (
            <span id={`${liveId}-email-error`} role="alert" style={{ color: '#b91c1c', fontSize: 12 }}>{errors.email}</span>
          )}
          <VisuallyHidden><span id={`${liveId}-email`}>이메일 입력</span></VisuallyHidden>
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={() => controls.dismiss()} style={btnSecondary}>취소</button>
          <button type="submit" style={btnPrimary}>제출</button>
        </div>
      </form>
    </>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid #ddd',
  outline: 'none',
};

const btnBase: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid transparent',
  cursor: 'pointer',
  fontSize: 14,
};

const btnPrimary: React.CSSProperties = {
  ...btnBase,
  background: '#111827',
  color: 'white',
};

const btnSecondary: React.CSSProperties = {
  ...btnBase,
  background: '#f3f4f6',
  color: '#111827',
  borderColor: '#e5e7eb',
};
