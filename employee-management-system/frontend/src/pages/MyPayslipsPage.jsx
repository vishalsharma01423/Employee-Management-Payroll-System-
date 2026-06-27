import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSalariesByEmployee } from '../api/salaries';
import { formatCurrency, formatPayPeriod, extractErrorMessage } from '../utils/format';
import StatusPill from '../components/StatusPill';

export default function MyPayslipsPage() {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user.employeeId) {
        setError('Your account is not linked to an employee profile yet. Contact HR.');
        setLoading(false);
        return;
      }
      try {
        const data = await getSalariesByEmployee(user.employeeId);
        setSalaries(data);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) return <p className="text-soft">Loading your payslips…</p>;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>My Payslips</h1>
          <p>{salaries.length} record{salaries.length === 1 ? '' : 's'} on file</p>
        </div>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        {salaries.length === 0 && !error ? (
          <div className="empty-state">No payslips yet. They'll show up here once payroll is processed.</div>
        ) : salaries.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Pay period</th>
                <th>Basic</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net pay</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((s) => (
                <tr key={s.id} className={`has-rail ${s.status === 'PENDING' ? 'rail-amber' : 'rail-accent'}`}>
                  <td>{formatPayPeriod(s.payPeriod)}</td>
                  <td><span className="num">{formatCurrency(s.basicSalary)}</span></td>
                  <td><span className="num">{formatCurrency(s.allowances)}</span></td>
                  <td><span className="num">{formatCurrency(s.deductions)}</span></td>
                  <td><span className="num" style={{ fontWeight: 600 }}>{formatCurrency(s.netSalary)}</span></td>
                  <td><StatusPill value={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
}
