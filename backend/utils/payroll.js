// Simple demo salary split. Real payroll rules differ by country and company.
export function breakdown(emp) {
  const gross = emp.salary;
  const basic = Math.round(gross * 0.5);
  const hra = Math.round(basic * 0.4);
  const other = gross - basic - hra;
  const pf = Math.round(basic * 0.12);
  const tax = Math.round(gross * 0.08);
  return {
    employeeId: emp.employeeId, name: emp.name, department: emp.department, designation: emp.designation,
    basic, hra, other, gross, pf, tax, net: gross - pf - tax,
  };
}
export const today = () => new Date().toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((new Date(to) - new Date(from)) / 864e5) + 1;
