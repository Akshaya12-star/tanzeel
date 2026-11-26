import { z } from 'zod';

export const permitTypeSchemas = {
  HOT_WORK: z.object({
    hotWorkType: z.enum(['Welding','Grinding','Cutting','Soldering']), fireWatchAssigned: z.boolean(),
    fireExtinguisherType: z.string().min(1), combustiblesClearedRadius: z.number().min(0),
    gasTestLELPercentage: z.number().min(0).max(100).optional(), gasTestO2Percentage: z.number().min(0).max(100).optional(), gasTestTimestamp: z.string().datetime().optional()
  }),
  CONFINED_SPACE_ENTRY: z.object({
    spaceId:z.string().min(1), entryPoint:z.string().min(1), oxygenPercentage:z.number().min(0).max(100), lelPercentage:z.number().min(0).max(100), h2sPpm:z.number().min(0), coPpm:z.number().min(0), atmosphericTestTimestamp:z.string().datetime().optional(), standbyAttendantName:z.string().min(1), rescuePlan:z.string().min(1), ventilationMethod:z.string().min(1), entryExitLog:z.array(z.object({timestamp:z.string(), person:z.string(), direction:z.enum(['IN','OUT'])})).optional()
  }),
  WORKING_AT_HEIGHT: z.object({heightMetres:z.number().positive(), accessMethod:z.enum(['Scaffold','Ladder','MEWP','Rope']), fallArrestEquipment:z.string().min(1), anchorPointChecked:z.boolean(), barricadingBelow:z.boolean()}),
  ELECTRICAL_LOTO: z.object({equipmentTag:z.string().min(1), voltageLevel:z.string().min(1), isolationPoints:z.array(z.string()).min(1), lockNumbers:z.array(z.string()), tagNumbers:z.array(z.string()), earthingApplied:z.boolean(), testedDeadBy:z.string().min(1)})
} as const;

export function validatePermitType(type: keyof typeof permitTypeSchemas, data: unknown) {
  return permitTypeSchemas[type].parse(data);
}
