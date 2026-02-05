import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api';

export function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', dateOfBirth: '', phone: '' });

  const load = () => api.getPatients(q).then(setPatients).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api.createPatient({ ...form, dateOfBirth: new Date(form.dateOfBirth).toISOString() });
    setForm({ firstName: '', lastName: '', dateOfBirth: '', phone: '' });
    load();
  };

  return (
    <section>
      <h1>Patients</h1>
      <div className="row">
        <input placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load}>Search</button>
      </div>
      <ul>
        {patients.map((p) => <li key={p.id}><Link to={`/patients/${p.id}`}>{p.firstName} {p.lastName} - {p.phone}</Link></li>)}
      </ul>
      <h2>Register patient</h2>
      <form onSubmit={submit}>
        <input placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
        <input placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
        <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} required />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        <button type="submit">Create</button>
      </form>
    </section>
  );
}
