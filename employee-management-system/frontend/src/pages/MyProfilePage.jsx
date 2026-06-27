import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEmployee } from '../api/employees';
import { formatDate, extractErrorMessage } from '../utils/format';
import StatusPill from '../components/StatusPill';

export default function MyProfilePage() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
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
        const data = await getEmployee(user.employeeId);
        setEmployee(data);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) return <p className="text-soft">Loading your profile…</p>;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>My Profile</h1>
          <p>Your employee record on file with HR.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {employee && (
        <div className="card">
          <div className="card__header">
            <h2>{employee.firstName} {employee.lastName}</h2>
            <StatusPill value={employee.status} />
          </div>
          <table>
            <tbody>
              <tr><td className="text-soft" style={{ width: 200 }}>Email</td><td className="mono">{employee.email}</td></tr>
              <tr><td className="text-soft">Phone</td><td>{employee.phoneNumber || '—'}</td></tr>
              <tr><td className="text-soft">Designation</td><td>{employee.designation || '—'}</td></tr>
              <tr><td className="text-soft">Department</td><td>{employee.departmentName || '—'}</td></tr>
              <tr><td className="text-soft">Date of joining</td><td>{formatDate(employee.dateOfJoining)}</td></tr>
              <tr><td className="text-soft">Address</td><td>{employee.address || '—'}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
