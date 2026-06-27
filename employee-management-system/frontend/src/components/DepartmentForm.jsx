import { useEffect, useState } from 'react';

export default function DepartmentForm({ initial, employees, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({ name: '', description: '', departmentHeadId: '' });

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || '',
        description: initial.description || '',
        departmentHeadId: initial.departmentHeadId || '',
      });
    }
  }, [initial]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      departmentHeadId: form.departmentHeadId ? Number(form.departmentHeadId) : null,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field full">
          <label htmlFor="name">Department name</label>
          <input id="name" value={form.name} onChange={update('name')} required />
        </div>
        <div className="field full">
          <label htmlFor="description">Description</label>
          <textarea id="description" rows={2} value={form.description} onChange={update('description')} />
        </div>
        <div className="field full">
          <label htmlFor="departmentHeadId">Department head</label>
          <select id="departmentHeadId" value={form.departmentHeadId} onChange={update('departmentHeadId')}>
            <option value="">— None —</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="modal__actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save department'}
        </button>
      </div>
    </form>
  );
}
