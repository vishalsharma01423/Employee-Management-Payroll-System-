import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEmployees } from '../api/employees';
import { getDepartments } from '../api/departments';
import { getSalaries, getSalariesByEmployee } from '../api/salaries';
import { formatCurrency, formatPayPeriod } from '../utils/format';
import StatusPill from '../components/StatusPill';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentSalaries, setRecentSalaries] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        if (user.role === 'ADMIN' || user.role === 'HR') {
          const [employees, departments, salaries] = await Promise.all([
            getEmployees(),
            getDepartments(),
            getSalaries(),
          ]);
          const pendingCount = salaries.filter((s) => s.status === 'PENDING').length;
          setStats({
            employees: employees.length,
            departments: departments.length,
            pendingPayroll: pendingCount,
            totalPayrollThisRun: salaries.reduce((sum, s) => sum + Number(s.netSalary || 0), 0),
          });
          setRecentSalaries(salaries.slice(-6).reverse());
        } else if (user.employeeId) {
          const salaries = await getSalariesByEmployee(user.employeeId);
          setRecentSalaries(salaries.slice(-6).reverse());
          setStats({
            payslips: salaries.length,
            latestNet: salaries.length ? salaries[salaries.length - 1].netSalary : 0,
          });
        } else {
          setStats({});
        }
      } catch (err) {
        setError('Could not load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) {
    return <p className="text-soft">Loading dashboard…</p>;
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Welcome back, {user.username}</h1>
          <p>Here's what's happening in PayrollHQ today.</p>
        </div>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 16 }}>{error}</div>}

      {(user.role === 'ADMIN' || user.role === 'HR') && stats && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="label">Total employees</div>
            <div className="value">{stats.employees}</div>
          </div>
          <div className="stat-card">
            <div className="label">Departments</div>
            <div className="value">{stats.departments}</div>
          </div>
          <div className="stat-card">
            <div className="label">Pending payroll</div>
            <div className="value">{stats.pendingPayroll}</div>
          </div>
          <div className="stat-card">
            <div className="label">Net payroll (all records)</div>
            <div className="value">{formatCurrency(stats.totalPayrollThisRun)}</div>
          </div>
        </div>
      )}

      {user.role === 'EMPLOYEE' && stats && (
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className="stat-card">
            <div className="label">Payslips on record</div>
            <div className="value">{stats.payslips}</div>
          </div>
          <div className="stat-card">
            <div className="label">Most recent net pay</div>
            <div className="value">{formatCurrency(stats.latestNet)}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card__header">
          <h2>{user.role === 'EMPLOYEE' ? 'Recent payslips' : 'Recent payroll activity'}</h2>
        </div>
        {recentSalaries.length === 0 ? (
          <div className="empty-state">No payroll records yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                {user.role !== 'EMPLOYEE' && <th>Employee</th>}
                <th>Pay period</th>
                <th>Net salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentSalaries.map((s) => (
                <tr key={s.id} className={`has-rail ${s.status === 'PENDING' ? 'rail-amber' : 'rail-accent'}`}>
                  {user.role !== 'EMPLOYEE' && <td>{s.employeeName}</td>}
                  <td>{formatPayPeriod(s.payPeriod)}</td>
                  <td><span className="num">{formatCurrency(s.netSalary)}</span></td>
                  <td><StatusPill value={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
