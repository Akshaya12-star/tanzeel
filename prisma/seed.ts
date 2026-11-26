import { PrismaClient, Role, PermitType, PermitStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Demo@123', 10);
  const users = await Promise.all([
    prisma.user.upsert({ where: { email: 'requester@opmaint.demo' }, update: {}, create: { name: 'Riley Requester', email: 'requester@opmaint.demo', passwordHash, role: Role.REQUESTER } }),
    prisma.user.upsert({ where: { email: 'owner@opmaint.demo' }, update: {}, create: { name: 'Aisha Area Owner', email: 'owner@opmaint.demo', passwordHash, role: Role.AREA_OWNER } }),
    prisma.user.upsert({ where: { email: 'safety@opmaint.demo' }, update: {}, create: { name: 'Sam Safety', email: 'safety@opmaint.demo', passwordHash, role: Role.SAFETY_OFFICER } }),
    prisma.user.upsert({ where: { email: 'admin@opmaint.demo' }, update: {}, create: { name: 'Alex Admin', email: 'admin@opmaint.demo', passwordHash, role: Role.ADMIN } }),
  ]);

  const plantA = await prisma.plant.upsert({ where: { code: 'PLT-A' }, update: {}, create: { name: 'North Refinery', code: 'PLT-A' } });
  const plantB = await prisma.plant.upsert({ where: { code: 'PLT-B' }, update: {}, create: { name: 'Utilities Complex', code: 'PLT-B' } });
  const areaA = await prisma.area.create({ data: { name: 'Pump Hall', code: 'A-101', plantId: plantA.id, ownerIds: [users[1].id], owners: { connect: { id: users[1].id } } } }).catch(() => prisma.area.findFirst({ where: { code: 'A-101' }, include: { owners: true } })).then(async (a: any) => a);
  const areaB = await prisma.area.create({ data: { name: 'Tank Farm', code: 'B-204', plantId: plantB.id, ownerIds: [users[1].id] } }).catch(() => prisma.area.findFirst({ where: { code: 'B-204' } })).then((a: any) => a);

  const equipmentNames = ['Pump P-101','Compressor C-201','Vessel V-301','Transformer T-401','Fan F-501','Mixer M-601'];
  const equipment: any[] = [];
  for (let i = 0; i < equipmentNames.length; i++) {
    const eq = await prisma.equipment.upsert({ where: { tag: `EQ-${i + 101}` }, update: {}, create: { name: equipmentNames[i], tag: `EQ-${i + 101}`, areaId: i < 3 ? areaA.id : areaB.id } });
    equipment.push(eq);
  }

  const types = [PermitType.HOT_WORK, PermitType.CONFINED_SPACE_ENTRY, PermitType.WORKING_AT_HEIGHT, PermitType.ELECTRICAL_LOTO];
  const statuses = [PermitStatus.DRAFT, PermitStatus.PENDING_APPROVAL, PermitStatus.APPROVED, PermitStatus.ACTIVE, PermitStatus.SUSPENDED, PermitStatus.REJECTED, PermitStatus.EXPIRED, PermitStatus.CLOSED, PermitStatus.CLOSED_VERIFIED, PermitStatus.CANCELLED];
  for (let i = 0; i < 10; i++) {
    const area = i % 2 ? areaA : areaB;
    const plant = i % 2 ? plantA : plantB;
    await prisma.permit.create({ data: {
      permitNumber: `PTW-${2026}-${String(i + 1).padStart(4,'0')}`,
      type: types[i % 4], requesterId: users[i % 2 === 0 ? 0 : 0].id,
      contractorTeam: ['Mechanical Crew A','Electrical Team B','Scaffolding Crew C','Process Contractors'][i % 4],
      workDescription: ['Replace pump coupling','Inspect confined vessel','Install maintenance platform','Isolate 11kV switchgear','Grind flange joint','Gas test vessel','Replace ladder cage','Lock out compressor','Verify tank access','Close isolations'][i],
      plantId: plant.id, areaId: area.id, equipmentId: equipment[i % 6].id,
      plannedStart: i === 3 ? new Date(Date.now() - 30 * 60 * 1000) : new Date(Date.now() + i * 86400000),
      plannedEnd: i === 3 ? new Date(Date.now() + 5 * 3600000) : new Date(Date.now() + i * 86400000 + 8 * 3600000),
      hazards: ['Moving equipment','Hot surfaces'], requiredPpe: ['Safety helmet','Eye protection','Gloves'], requiredApproverIds: [users[1].id, users[2].id],
      typeData: i % 4 === 0 ? { hotWorkType:'Welding', fireWatchAssigned:true, fireExtinguisherType:'CO2', combustiblesClearedRadius:10, gasTestLELPercentage:0 } : i % 4 === 1 ? { spaceId:`V-${i+300}`, entryPoint:'Top manway', oxygenPercentage:20.9, lelPercentage:0, h2sPpm:0, coPpm:0, standbyAttendantName:'Standby Technician', rescuePlan:'Tripod and harness retrieval', ventilationMethod:'Forced air' } : i % 4 === 2 ? { heightMetres:8, accessMethod:'Scaffold', fallArrestEquipment:'Full body harness', anchorPointChecked:true, barricadingBelow:true } : { equipmentTag:`EQ-${i+100}`, voltageLevel:'11kV', isolationPoints:['Breaker','Motor isolator'], lockNumbers:['L-101'], tagNumbers:['T-101'], earthingApplied:true, testedDeadBy:'Electrical technician' },
      status: statuses[i]
    }}).catch(() => null);
  }
}
main().finally(() => prisma.$disconnect());
