import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/api';

export function AppointmentSchedulerPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [form, setForm] = useState({ patientId: '', clinicianId: '', startsAt: '', endsAt: '', reason: '' });

  const load = () => api.getDailyAppointments(date).then(setAppointments).catch(console.error);
  useEffect(() => { load(); api.getUsers().then(setUsers).catch(() => {}); api.getPatients().then(setPatients); }, [date]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api.createAppointment({ ...form, startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString() });
    load();
  };

  const exportCsv = async () => {
    const csv = await api.exportDailyCsv(date);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section>
      <h1>Appointments</h1>
      <div className="row"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /><button onClick={load}>Load</button><button onClick={exportCsv}>Export CSV</button></div>
      <ul>
        {appointments.map((a) => <li key={a.id}>{new Date(a.startsAt).toLocaleTimeString()} {a.patient.firstName} {a.patient.lastName} ({a.status}) <button onClick={() => api.checkIn(a.id).then(load)}>Check in</button> <button onClick={() => api.checkOut(a.id).then(load)}>Check out</button></li>)}
      </ul>
      <h2>Schedule appointment</h2>
      <form onSubmit={submit}>
        <select required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}><option value="">Patient</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select>
        <select required value={form.clinicianId} onChange={(e) => setForm({ ...form, clinicianId: e.target.value })}><option value="">Clinician</option>{users.filter((u) => u.role === 'CLINICIAN').map((u) => <option key={u.id} value={u.id}>{u.fullName}</option>)}</select>
        <input type="datetime-local" required onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
        <input type="datetime-local" required onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
        <input placeholder="Reason" required onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        <button type="submit">Create</button>
      </form>
    </section>
  );
}
