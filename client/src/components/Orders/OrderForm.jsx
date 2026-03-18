import React, { useState, useEffect } from 'react';
import { Modal, Input, Select, Button, showToast } from '../UI';
import { createOrder, updateOrder } from '../../utils/api';

const COUNTRIES = ['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'];
const PRODUCTS = [
  'Fiber Internet 300 Mbps',
  '5G Unlimited Mobile Plan',
  'Fiber Internet 1 Gbps',
  'Business Internet 500 Mbps',
  'VoIP Corporate Package'
];
const STATUSES = ['Pending', 'In progress', 'Completed'];
const CREATED_BY = [
  'Mr. Michael Harris', 'Mr. Ryan Cooper', 'Ms. Olivia Carter', 'Mr. Lucas Martin'
];

const EMPTY = {
  firstName: '', lastName: '', email: '', phone: '',
  streetAddress: '', city: '', state: '', postalCode: '', country: '',
  product: '', quantity: 1, unitPrice: '', totalAmount: '',
  status: 'Pending', createdBy: ''
};

export default function OrderForm({ open, onClose, onSaved, editData }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({ ...editData, unitPrice: editData.unitPrice || '', totalAmount: editData.totalAmount || '' });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [editData, open]);

  useEffect(() => {
    const qty = parseFloat(form.quantity) || 0;
    const price = parseFloat(form.unitPrice) || 0;
    setForm(f => ({ ...f, totalAmount: (qty * price).toFixed(2) }));
  }, [form.quantity, form.unitPrice]);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    const required = [
      'firstName','lastName','email','phone',
      'streetAddress','city','state','postalCode','country',
      'product','unitPrice','status','createdBy'
    ];
    required.forEach(k => { if (!form[k]) e[k] = 'Please fill the field'; });
    if (form.quantity < 1) e.quantity = 'Please fill the field';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      if (editData?._id) {
        await updateOrder(editData._id, form);
        showToast('Order updated successfully');
      } else {
        await createOrder(form);
        showToast('Order created successfully');
      }
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving order', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editData ? 'Edit Order' : 'Create Order'} size="lg">
      <div className="order-form">
        <div className="form-section">
          <h3 className="section-title">Customer Information</h3>
          <div className="form-grid-2">
            <Input label="First Name" value={form.firstName} onChange={set('firstName')} required error={errors.firstName} placeholder="John" />
            <Input label="Last Name" value={form.lastName} onChange={set('lastName')} required error={errors.lastName} placeholder="Doe" />
            <Input label="Email ID" value={form.email} onChange={set('email')} required error={errors.email} placeholder="john@example.com" type="email" />
            <Input label="Phone Number" value={form.phone} onChange={set('phone')} required error={errors.phone} placeholder="+1 234 567 8900" />
          </div>
          <Input label="Street Address" value={form.streetAddress} onChange={set('streetAddress')} required error={errors.streetAddress} placeholder="123 Main St" />
          <div className="form-grid-3">
            <Input label="City" value={form.city} onChange={set('city')} required error={errors.city} placeholder="New York" />
            <Input label="State / Province" value={form.state} onChange={set('state')} required error={errors.state} placeholder="NY" />
            <Input label="Postal Code" value={form.postalCode} onChange={set('postalCode')} required error={errors.postalCode} placeholder="10001" />
          </div>
          <Select label="Country" value={form.country} onChange={set('country')} required error={errors.country}
            options={COUNTRIES.map(c => ({ value: c, label: c }))} />
        </div>

        <div className="form-section">
          <h3 className="section-title">Order Information</h3>
          <Select label="Choose Product" value={form.product} onChange={set('product')} required error={errors.product}
            options={PRODUCTS.map(p => ({ value: p, label: p }))} />
          <div className="form-grid-3">
            <Input label="Quantity" value={form.quantity}
              onChange={(e) => { const v = Math.max(1, parseInt(e.target.value) || 1); setForm(f => ({ ...f, quantity: v })); }}
              type="number" min={1} required error={errors.quantity} />
            <Input label="Unit Price" value={form.unitPrice} onChange={set('unitPrice')}
              type="number" min={0} step="0.01" prefix="$" required error={errors.unitPrice} />
            <Input label="Total Amount" value={`$${form.totalAmount || '0.00'}`} readOnly />
          </div>
          <div className="form-grid-2">
            <Select label="Status" value={form.status} onChange={set('status')} required error={errors.status}
              options={STATUSES.map(s => ({ value: s, label: s }))} />
            <Select label="Created By" value={form.createdBy} onChange={set('createdBy')} required error={errors.createdBy}
              options={CREATED_BY.map(s => ({ value: s, label: s }))} />
          </div>
        </div>

        <div className="form-actions">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading && <span className="spinner" />}
            {editData ? 'Update Order' : 'Submit'}
          </Button>
        </div>
      </div>

      <style>{`
        .order-form { display: flex; flex-direction: column; gap: 24px; }
        .form-section { display: flex; flex-direction: column; gap: 14px; }
        .section-title {
          font-family: var(--font-display); font-size: 0.875rem; font-weight: 600;
          color: var(--accent); text-transform: uppercase; letter-spacing: 0.08em;
          padding-bottom: 10px; border-bottom: 1px solid var(--border);
        }
        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
        .form-actions {
          display: flex; justify-content: flex-end; gap: 10px;
          padding-top: 16px; border-top: 1px solid var(--border);
        }
        @media (max-width: 600px) {
          .form-grid-2, .form-grid-3 { grid-template-columns: 1fr; }
        }
      `}</style>
    </Modal>
  );
}
