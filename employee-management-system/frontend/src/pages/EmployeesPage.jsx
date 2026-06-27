import { useEffect, useState } from 'react';
import {
  getEmployees, createEmployee, updateEmployee, deleteEmployee,
} from '../api/employees';
import { getDepartments } from '../api/departments';
import { formatDate, extractErrorMessage } from '../utils/format';
import StatusPill from '../components/StatusPill';
import Modal from '../components/Modal';
import EmployeeForm from '../components/EmployeeForm';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [emps, depts] = await Promise.all([getEmployees(), getDepartments()]);
      setEmployees(emps);
      setDepartments(depts);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const runSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = search.trim() ? await getEmployees({ search: search.trim() }) : await getEmployees();
      setEmployees(result);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (emp) => { setEditing(emp); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await updateEmployee(editing.id, payload);
      } else {
        await createEmployee(payload);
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
    if (!window.confirm('Delete this employee? This cannot be undone.')) return;
    try {
      await deleteEmployee(id);
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Employees</h1>
          <p>{employees.length} total</p>
        </div>
        <div className="toolbar">
          <form onSubmit={runSearch}>
            <input
              type="search"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <button className="btn btn-primary" onClick={openCreate}>+ Add employee</button>
        </div>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading employees…</div>
        ) : employees.length === 0 ? (
          <div className="empty-state">No employees found. Add your first employee to get started.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Joined</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>{emp.firstName} {emp.lastName}</td>
                  <td className="mono">{emp.email}</td>
                  <td>{emp.designation || '—'}</td>
                  <td>{emp.departmentName || '—'}</td>
                  <td>{formatDate(emp.dateOfJoining)}</td>
                  <td><StatusPill value={emp.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(emp)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(emp.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit employee' : 'Add employee'} onClose={closeModal}>
          <EmployeeForm
            initial={editing}
            departments={departments}
            onSubmit={handleSubmit}
            onCancel={closeModal}
            submitting={submitting}
          />
        </Modal>
      )}
    </div>
  );
}
