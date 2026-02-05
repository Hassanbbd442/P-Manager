import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/api';

export function VisitFormPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [form, setForm] = useState<any>({ appointmentId: '', notes: '', temperatureC: 36.5, bloodPressureSystolic: 120, bloodPressureDiastolic: 80, heartRate: 72, weightKg: 70 });

  useEffect(() => {
    api.getDailyAppointments().then((data) => setAppointments(data.filter((a: any) => a.status !== 'COMPLETED' && a.status !== 'CANCELLED')));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api.createVisit({
      appointmentId: form.appointmentId,
      notes: form.notes,
      vitals: {
        temperatureC: Number(form.temperatureC),
        bloodPressureSystolic: Number(form.bloodPressureSystolic),
        bloodPressureDiastolic: Number(form.bloodPressureDiastolic),
        heartRate: Number(form.heartRate),
        weightKg: Number(form.weightKg),
      },
    });
    alert('Visit saved');
  };

  return (
    <section>
      <h1>Visit Notes + Vitals</h1>
      <form onSubmit={submit}>
        <select required value={form.appointmentId} onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}>
          <option value="">Appointment</option>
          {appointments.map((a) => <option key={a.id} value={a.id}>{a.patient.firstName} {a.patient.lastName} - {new Date(a.startsAt).toLocaleTimeString()}</option>)}
        </select>
        <textarea placeholder="Clinical notes" required onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <input type="number" step="0.1" placeholder="Temp (C)" value={form.temperatureC} onChange={(e) => setForm({ ...form, temperatureC: e.target.value })} />
        <input type="number" placeholder="Systolic" value={form.bloodPressureSystolic} onChange={(e) => setForm({ ...form, bloodPressureSystolic: e.target.value })} />
        <input type="number" placeholder="Diastolic" value={form.bloodPressureDiastolic} onChange={(e) => setForm({ ...form, bloodPressureDiastolic: e.target.value })} />
        <input type="number" placeholder="Heart rate" value={form.heartRate} onChange={(e) => setForm({ ...form, heartRate: e.target.value })} />
        <input type="number" step="0.1" placeholder="Weight kg" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
        <button type="submit">Save visit</button>
      </form>
    </section>
  );
}
