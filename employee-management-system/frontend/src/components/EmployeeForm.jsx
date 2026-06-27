import { useEffect, useState } from 'react';

const STATUS_OPTIONS = ['ACTIVE', 'ON_LEAVE', 'TERMINATED', 'RESIGNED'];

export default function EmployeeForm({ initial, departments, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    designation: '',
    departmentId: '',
    dateOfJoining: '',
    status: 'ACTIVE',
    address: '',
  });

  useEffect(() => {
    if (initial) {
      setForm({
        firstName: initial.firstName || '',
        lastName: initial.lastName || '',
        email: initial.email || '',
        phoneNumber: initial.phoneNumber || '',
        designation: initial.designation || '',
        departmentId: initial.departmentId || '',
        dateOfJoining: initial.dateOfJoining || '',
        status: initial.status || 'ACTIVE',
        address: initial.address || '',
      });
    }
  }, [initial]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      departmentId: form.departmentId ? Number(form.departmentId) : null,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="firstName">First name</label>
          <input id="firstName" value={form.firstName} onChange={update('firstName')} required />
        </div>
        <div className="field">
          <label htmlFor="lastName">Last name</label>
          <input id="lastName" value={form.lastName} onChange={update('lastName')} required />
        </div>
        <div className="field full">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={form.email} onChange={update('email')} required />
        </div>
        <div className="field">
          <label htmlFor="phoneNumber">Phone</label>
          <input id="phoneNumber" value={form.phoneNumber} onChange={update('phoneNumber')} />
        </div>
        <div className="field">
          <label htmlFor="designation">Designation</label>
          <input id="designation" value={form.designation} onChange={update('designation')} />
        </div>
        <div className="field">
          <label htmlFor="departmentId">Department</label>
          <select id="departmentId" value={form.departmentId} onChange={update('departmentId')}>
            <option value="">— Unassigned —</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="dateOfJoining">Date of joining</label>
          <input
            id="dateOfJoining"
            type="date"
            value={form.dateOfJoining}
            onChange={update('dateOfJoining')}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={form.status} onChange={update('status')}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
        <div className="field full">
          <label htmlFor="address">Address</label>
          <textarea id="address" rows={2} value={form.address} onChange={update('address')} />
        </div>
      </div>
      <div className="modal__actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save employee'}
        </button>
      </div>
    </form>
  );
}
