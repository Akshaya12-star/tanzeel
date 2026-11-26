export type PermitStatus = 'DRAFT'|'PENDING_APPROVAL'|'APPROVED'|'ACTIVE'|'SUSPENDED'|'REJECTED'|'EXPIRED'|'CLOSED'|'CLOSED_VERIFIED'|'CANCELLED';

export const transitions: Record<PermitStatus, PermitStatus[]> = {
  DRAFT:['PENDING_APPROVAL','CANCELLED'], PENDING_APPROVAL:['APPROVED','REJECTED','CANCELLED'], APPROVED:['ACTIVE','EXPIRED','CANCELLED'],
  ACTIVE:['SUSPENDED','EXPIRED','CLOSED','CANCELLED'], SUSPENDED:['ACTIVE','EXPIRED','CANCELLED'], REJECTED:['DRAFT','CANCELLED'], EXPIRED:['CANCELLED'],
  CLOSED:['CLOSED_VERIFIED','CANCELLED'], CLOSED_VERIFIED:['CANCELLED'], CANCELLED:[]
};

export function assertTransition(current: PermitStatus, next: PermitStatus) {
  if (!transitions[current]?.includes(next)) throw Object.assign(new Error(`Invalid permit transition: ${current} to ${next}`), { status:409, code:'INVALID_TRANSITION' });
}
