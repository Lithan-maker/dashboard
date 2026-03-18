import React, { useState, useRef, useEffect } from 'react';
import './UI.css';

// Button
export function Button({ children, variant = 'primary', size = 'md', onClick, disabled, className = '', icon, type = 'button' }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="btn-icon">{icon}</span>}
      {children}
    </button>
  );
}

// Input
export function Input({ label, value, onChange, placeholder, type = 'text', required, error, readOnly, prefix, min, max, step }) {
  return (
    <div className="form-field">
      {label && <label className="form-label">{label}{required && <span className="required">*</span>}</label>}
      <div className={`input-wrapper ${prefix ? 'has-prefix' : ''}`}>
        {prefix && <span className="input-prefix">{prefix}</span>}
        <input
          type={type}
          className={`form-input ${error ? 'error' : ''} ${readOnly ? 'readonly' : ''}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          min={min} max={max} step={step}
        />
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

// Textarea
export function Textarea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div className="form-field">
      {label && <label className="form-label">{label}</label>}
      <textarea
        className="form-textarea"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
      />
    </div>
  );
}

// Select
export function Select({ label, value, onChange, options = [], required, error, disabled }) {
  return (
    <div className="form-field">
      {label && <label className="form-label">{label}{required && <span className="required">*</span>}</label>}
      <select
        className={`form-select ${error ? 'error' : ''}`}
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        <option value="">Select...</option>
        {options.map(opt => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

// MultiSelect
export function MultiSelect({ label, value = [], onChange, options = [] }) {
  const toggle = (v) => {
    const next = value.includes(v) ? value.filter(x => x !== v) : [...value, v];
    onChange(next);
  };
  return (
    <div className="form-field">
      {label && <label className="form-label">{label}</label>}
      <div className="multiselect-options">
        {options.map(opt => {
          const v = opt.value ?? opt;
          const l = opt.label ?? opt;
          const selected = value.includes(v);
          return (
            <label key={v} className={`ms-option ${selected ? 'selected' : ''}`}>
              <input type="checkbox" checked={selected} onChange={() => toggle(v)} />
              {l}
            </label>
          );
        })}
      </div>
    </div>
  );
}

// Checkbox
export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="checkbox-label">
      <input type="checkbox" checked={checked} onChange={onChange} className="checkbox-input" />
      <span className="checkbox-custom" />
      {label}
    </label>
  );
}

// Modal
export function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box modal-${size} fade-in`}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// Confirm Dialog
export function ConfirmDialog({ open, onClose, onConfirm, title, message }) {
  if (!open) return null;
  return (
    <div className="modal-overlay">
      <div className="modal-box modal-sm fade-in">
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>{message}</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="danger" onClick={onConfirm}>Delete</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Toast
let toastId = 0;
let setToastsExternal = null;

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => { setToastsExternal = setToasts; }, []);
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type} fade-in`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

export function showToast(message, type = 'success') {
  const id = ++toastId;
  if (setToastsExternal) {
    setToastsExternal(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToastsExternal(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }
}

// Color Picker
export function ColorPicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="form-field" ref={ref}>
      {label && <label className="form-label">{label}</label>}
      <div className="color-picker-wrapper">
        <div
          className="color-swatch"
          style={{ background: value }}
          onClick={() => setOpen(!open)}
        />
        <input
          type="text"
          className="form-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
        />
        {open && (
          <div className="color-picker-popup">
            <input
              type="color"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              style={{ width: '100%', height: '80px', border: 'none', cursor: 'pointer' }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// Badge
export function Badge({ label, variant = 'default' }) {
  return <span className={`badge badge-${variant}`}>{label}</span>;
}

// Empty State
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{icon}</div>}
      <h3 className="empty-title">{title}</h3>
      {description && <p className="empty-desc">{description}</p>}
      {action}
    </div>
  );
}
