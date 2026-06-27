import { useEffect, useState } from 'react';

function currentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Days in the selected pay period's month, e.g. "2026-06" -> 30.
// Used to work out a per-day salary rate for the absent-days calculation.
function daysInPayPeriod(payPeriod) {
  if (!payPeriod) return 30;
  const [year, month] = payPeriod.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

export default function SalaryForm({ initial, employees, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    employeeId: '',
    payPeriod: currentYearMonth(),
    basicSalary: '',
    allowances: '0',
    absentDays: '0',
    deductions: '0',
  });
  // Tracks whether deductions should auto-follow absentDays, or whether the
  // person has taken manual control by editing the Deductions field directly.
  const [deductionsAreManual, setDeductionsAreManual] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        employeeId: initial.employeeId || '',
        payPeriod: initial.payPeriod || currentYearMonth(),
        basicSalary: initial.basicSalary ?? '',
        allowances: initial.allowances ?? '0',
        absentDays: '0',
        deductions: initial.deductions ?? '0',
      });
      // Editing an existing record: keep whatever deduction value it already has
      // rather than silently recalculating it from a freshly-reset absentDays of 0.
      setDeductionsAreManual(true);
    }
  }, [initial]);

  const totalDays = daysInPayPeriod(form.payPeriod);
  const perDaySalary = Number(form.basicSalary || 0) / totalDays;
  const autoDeduction = perDaySalary * Number(form.absentDays || 0);

  // Whenever basic salary, pay period, or absent days change -- and the person
  // hasn't manually overridden the deductions field -- recompute deductions automatically.
  useEffect(() => {
    if (!deductionsAreManual) {
      setForm((f) => ({ ...f, deductions: autoDeduction.toFixed(2) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.basicSalary, form.payPeriod, form.absentDays, deductionsAreManual]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const updateAbsentDays = (e) => {
    setDeductionsAreManual(false); // typing absent days re-enables auto-calculation
    setForm((f) => ({ ...f, absentDays: e.target.value }));
  };

  const updateDeductionsManually = (e) => {
    setDeductionsAreManual(true); // editing this field directly takes over from auto-calc
    setForm((f) => ({ ...f, deductions: e.target.value }));
  };

  const resetToAutoDeductions = () => {
    setDeductionsAreManual(false);
    setForm((f) => ({ ...f, deductions: autoDeduction.toFixed(2) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      employeeId: Number(form.employeeId),
      payPeriod: form.payPeriod,
      basicSalary: Number(form.basicSalary),
      allowances: Number(form.allowances || 0),
      deductions: Number(form.deductions || 0),
    });
  };

  const gross = Number(form.basicSalary || 0) + Number(form.allowances || 0);
  const net = gross - Number(form.deductions || 0);

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field full">
          <label htmlFor="employeeId">Employee</label>
          <select
            id="employeeId"
            value={form.employeeId}
            onChange={update('employeeId')}
            required
            disabled={!!initial}
          >
            <option value="">— Select employee —</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="payPeriod">Pay period</label>
          <input
            id="payPeriod"
            type="month"
            value={form.payPeriod}
            onChange={update('payPeriod')}
            required
            disabled={!!initial}
          />
        </div>
        <div className="field">
          <label htmlFor="basicSalary">Basic salary (₹)</label>
          <input
            id="basicSalary"
            type="number"
            min="0"
            step="0.01"
            value={form.basicSalary}
            onChange={update('basicSalary')}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="allowances">Allowances (₹)</label>
          <input
            id="allowances"
            type="number"
            min="0"
            step="0.01"
            value={form.allowances}
            onChange={update('allowances')}
          />
        </div>
        <div className="field">
          <label htmlFor="absentDays">Absent days (out of {totalDays})</label>
          <input
            id="absentDays"
            type="number"
            min="0"
            max={totalDays}
            step="1"
            value={form.absentDays}
            onChange={updateAbsentDays}
          />
          <span className="text-soft" style={{ fontSize: 11.5 }}>
            ₹{perDaySalary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}/day
          </span>
        </div>
        <div className="field">
          <label htmlFor="deductions">
            Deductions (₹){' '}
            {!deductionsAreManual && <span className="text-soft" style={{ fontWeight: 400 }}>(auto)</span>}
          </label>
          <input
            id="deductions"
            type="number"
            min="0"
            step="0.01"
            value={form.deductions}
            onChange={updateDeductionsManually}
          />
          {deductionsAreManual && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: 2 }}
              onClick={resetToAutoDeductions}
            >
              Recalculate from absent days
            </button>
          )}
        </div>
        <div className="field full">
          <label>Computed net salary</label>
          <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
            ₹{net.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-soft" style={{ fontSize: 12 }}>Gross: ₹{gross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>
      <div className="modal__actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save payroll record'}
        </button>
      </div>
    </form>
  );
}
