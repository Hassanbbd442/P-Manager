import { useEffect, useState } from 'react';
import { api } from '../api/api';

export function DashboardPage() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    api.getDailyAppointments().then(setItems).catch(console.error);
  }, []);

  return (
    <section>
      <h1>Today's Appointments</h1>
      <table>
        <thead><tr><th>Time</th><th>Patient</th><th>Clinician</th><th>Status</th></tr></thead>
        <tbody>
          {items.map((a) => (
            <tr key={a.id}><td>{new Date(a.startsAt).toLocaleTimeString()}</td><td>{a.patient.firstName} {a.patient.lastName}</td><td>{a.clinician.fullName}</td><td>{a.status}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
