import { useEffect, useState } from 'react';
import {
  getSalaries, createSalary, updateSalary, markSalaryPaid, deleteSalary,
} from '../api/salaries';
import { getEmployees } from '../api/employees';
import { formatCurrency, formatPayPeriod, formatDate, extractErrorMessage } from '../utils/format';
import StatusPill from '../components/StatusPill';
import Modal from '../components/Modal';
import SalaryForm from '../components/SalaryForm';

export default function PayrollPage() {
  const [salaries, setSalaries] = useState([]);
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
      const [sals, emps] = await Promise.all([getSalaries(), getEmployees()]);
      setSalaries(sals);
      setEmployees(emps);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (sal) => { setEditing(sal); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await updateSalary(editing.id, payload);
      } else {
        await createSalary(payload);
      }
      closeModal();
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await markSalaryPaid(id);
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payroll record? This cannot be undone.')) return;
    try {
      await deleteSalary(id);
      await loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Payroll</h1>
          <p>{salaries.length} record{salaries.length === 1 ? '' : 's'}</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Run payroll for employee</button>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading payroll records…</div>
        ) : salaries.length === 0 ? (
          <div className="empty-state">No payroll records yet. Run payroll for an employee to get started.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Pay period</th>
                <th>Basic</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net pay</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((s) => (
                <tr key={s.id} className={`has-rail ${s.status === 'PENDING' ? 'rail-amber' : 'rail-accent'}`}>
                  <td>{s.employeeName}</td>
                  <td>{formatPayPeriod(s.payPeriod)}</td>
                  <td><span className="num">{formatCurrency(s.basicSalary)}</span></td>
                  <td><span className="num">{formatCurrency(s.allowances)}</span></td>
                  <td><span className="num">{formatCurrency(s.deductions)}</span></td>
                  <td><span className="num" style={{ fontWeight: 600 }}>{formatCurrency(s.netSalary)}</span></td>
                  <td>
                    <StatusPill value={s.status} />
                    {s.status === 'PAID' && s.paymentDate && (
                      <div className="text-soft" style={{ fontSize: 11, marginTop: 2 }}>
                        {formatDate(s.paymentDate)}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {s.status === 'PENDING' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleMarkPaid(s.id)}>
                          Mark paid
                        </button>
                      )}
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit payroll record' : 'Run payroll for employee'} onClose={closeModal}>
          <SalaryForm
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
