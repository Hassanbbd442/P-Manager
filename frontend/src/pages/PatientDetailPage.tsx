import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/api';

export function PatientDetailPage() {
  const { id = '' } = useParams();
  const [patient, setPatient] = useState<any>(null);

  useEffect(() => {
    api.getPatient(id).then(setPatient).catch(console.error);
  }, [id]);

  if (!patient) return <p>Loading...</p>;

  return (
    <section>
      <h1>{patient.firstName} {patient.lastName}</h1>
      <p>Phone: {patient.phone}</p>
      <p>DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}</p>
      <h2>Visit history</h2>
      <ul>
        {patient.visits.map((v: any) => (
          <li key={v.id}>
            {new Date(v.createdAt).toLocaleString()} - {v.clinician.fullName}
            <br />
            Notes: {v.notes}
            {v.vitals && <span> | Temp {v.vitals.temperatureC}°C, BP {v.vitals.bloodPressureSystolic}/{v.vitals.bloodPressureDiastolic}, HR {v.vitals.heartRate}, Weight {v.vitals.weightKg}kg</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
