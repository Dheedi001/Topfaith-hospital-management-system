const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Users
  const admin = await prisma.user.create({
    data: { username: 'admin', role: 'admin' }
  });
  const doctor = await prisma.user.create({
    data: { username: 'dr.julia.morris', role: 'doctor' }
  });
  const nurse = await prisma.user.create({
    data: { username: 'nurse.lee', role: 'nurse' }
  });
  const receptionist = await prisma.user.create({
    data: { username: 'reception.jones', role: 'receptionist' }
  });

  // Login History
  await prisma.loginHistory.createMany({
    data: [
      { userId: admin.id, time: new Date('2024-06-01T08:00:00Z'), ip: '192.168.1.10', status: 'Success' },
      { userId: doctor.id, time: new Date('2024-06-01T08:15:00Z'), ip: '192.168.1.11', status: 'Success' },
      { userId: nurse.id, time: new Date('2024-06-01T08:30:00Z'), ip: '192.168.1.12', status: 'Success' },
      { userId: receptionist.id, time: new Date('2024-06-01T08:45:00Z'), ip: '192.168.1.13', status: 'Failed' }
    ]
  });

  // Patients
  const patient1 = await prisma.patient.create({
    data: { name: 'Emily Carter', dob: new Date('1985-03-22'), gender: 'Female', address: '123 Maple St', phone: '555-1234' }
  });
  const patient2 = await prisma.patient.create({
    data: { name: 'Michael Brown', dob: new Date('1972-11-10'), gender: 'Male', address: '456 Oak Ave', phone: '555-5678' }
  });
  const patient3 = await prisma.patient.create({
    data: { name: 'Sofia Garcia', dob: new Date('1990-07-15'), gender: 'Female', address: '789 Pine Rd', phone: '555-9012' }
  });

  // Admissions
  await prisma.admissionHistory.createMany({
    data: [
      {
        patientId: patient1.id,
        date: new Date('2024-05-30T10:00:00Z'),
        department: 'Cardiology',
        status: 'Admitted'
      },
      {
        patientId: patient2.id,
        date: new Date('2024-05-28T14:30:00Z'),
        department: 'Orthopedics',
        status: 'Discharged'
      },
      {
        patientId: patient3.id,
        date: new Date('2024-06-01T09:00:00Z'),
        department: 'Pediatrics',
        status: 'Admitted'
      }
    ]
  });

  // Expenditures
  await prisma.expenditureHistory.createMany({
    data: [
      { date: new Date('2024-05-25'), category: 'Equipment', amount: 4500, description: 'MRI Machine Maintenance' },
      { date: new Date('2024-05-27'), category: 'Supplies', amount: 800, description: 'Surgical Masks' },
      { date: new Date('2024-05-29'), category: 'Utilities', amount: 1200, description: 'Electricity Bill' },
      { date: new Date('2024-06-01'), category: 'Staff Salaries', amount: 15000, description: 'Monthly Payroll' }
    ]
  });

  // Rooms
  await prisma.room.createMany({
    data: [
      { number: '101', type: 'Single', available: true },
      { number: '102', type: 'Double', available: false },
      { number: '201', type: 'ICU', available: true },
      { number: '202', type: 'Single', available: false }
    ]
  });
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
