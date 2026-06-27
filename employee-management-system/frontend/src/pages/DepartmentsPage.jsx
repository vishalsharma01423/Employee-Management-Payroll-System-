import { useEffect, useState } from 'react';
import {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
} from '../api/departments';
import { getEmployees } from '../api/employees';
import { extractErrorMessage } from '../utils/format';
import Modal from '../components/Modal';
import DepartmentForm from '../components/DepartmentForm';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [depts, emps] = await Promise.all([getDepartments(), getEmployees()]);
      setDepartments(depts);
      setEmployees(emps);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (dept) => { setEditing(dept); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await updateDepartment(editing.id, payload);
      } else {
        await createDepartment(payload);
      }
      closeModal();
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department? Employees in it will become unassigned.')) return;
    try {
      await deleteDepartment(id);
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Departments</h1>
          <p>{departments.length} total</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add department</button>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading departments…</div>
        ) : departments.length === 0 ? (
          <div className="empty-state">No departments yet. Create one to start assigning employees.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Head</th>
                <th>Employees</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.id}>
                  <td><strong>{d.name}</strong></td>
                  <td className="text-soft">{d.description || '—'}</td>
                  <td>{d.departmentHeadName || '—'}</td>
                  <td><span className="mono">{d.employeeCount}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(d)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit department' : 'Add department'} onClose={closeModal}>
          <DepartmentForm
            initial={editing}
            employees={employees}
            onSubmit={handleSubmit}
            onCancel={closeModal}
            submitting={submitting}
          />
        </Modal>
      )}
    </div>
  );
}
