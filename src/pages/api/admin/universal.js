import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const loginHistory = await prisma.loginHistory.findMany({
    include: { user: true }
  });
  const admissionHistory = await prisma.admissionHistory.findMany({
    include: { patient: true }
  });
  const expenditureHistory = await prisma.expenditureHistory.findMany();
  const roomsAvailable = await prisma.room.count({ where: { available: true } });

  res.json({
    loginHistory: loginHistory.map(l => ({
      id: l.id,
      user: l.user.username,
      time: l.time.toISOString(),
      ip: l.ip,
      status: l.status
    })),
    admissionHistory: admissionHistory.map(a => ({
      id: a.id,
      patient: a.patient.name,
      date: a.date.toISOString(),
      department: a.department,
      status: a.status
    })),
    expenditureHistory: expenditureHistory.map(e => ({
      id: e.id,
      date: e.date.toISOString(),
      category: e.category,
      amount: e.amount
    })),
    roomsAvailable
  });
}
