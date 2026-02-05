import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/api';

export function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'RECEPTIONIST' });

  const load = () => {
    api.getUsers().then(setUsers);
    api.getAuditLogs().then(setLogs);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api.createUser(form);
    setForm({ fullName: '', email: '', password: '', role: 'RECEPTIONIST' });
    load();
  };

  return (
    <section>
      <h1>Admin</h1>
      <h2>Users</h2>
      <ul>{users.map((u) => <li key={u.id}>{u.fullName} - {u.email} ({u.role})</li>)}</ul>
      <form onSubmit={submit}>
        <input placeholder="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <input placeholder="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Password" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option>RECEPTIONIST</option><option>CLINICIAN</option><option>ADMIN</option></select>
        <button type="submit">Create user</button>
      </form>
      <h2>Audit logs</h2>
      <ul>{logs.map((l) => <li key={l.id}>{new Date(l.createdAt).toLocaleString()} {l.actor.fullName} {l.action} {l.entityType}</li>)}</ul>
    </section>
  );
}
