import { describe,it,expect } from 'vitest';
import { assertTransition } from '../services/stateMachine.js';
import { validatePermitType } from '../services/permitTypeSchemas.js';

describe('permit state machine',()=>{
  it('allows active lifecycle transitions',()=>{expect(()=>assertTransition('ACTIVE','SUSPENDED')).not.toThrow();expect(()=>assertTransition('SUSPENDED','ACTIVE')).not.toThrow();});
  it('rejects illegal transitions',()=>{expect(()=>assertTransition('DRAFT','ACTIVE')).toThrow(/Invalid permit transition/) });
  it('rejects expired reactivation',()=>{expect(()=>assertTransition('EXPIRED','ACTIVE')).toThrow()});
});

describe('dynamic permit validation',()=>{
  it('validates hot work data',()=>expect(validatePermitType('HOT_WORK',{hotWorkType:'Welding',fireWatchAssigned:true,fireExtinguisherType:'CO2',combustiblesClearedRadius:10})).toBeTruthy());
  it('rejects invalid hot work type',()=>expect(()=>validatePermitType('HOT_WORK',{hotWorkType:'Burning',fireWatchAssigned:true,fireExtinguisherType:'CO2',combustiblesClearedRadius:10})).toThrow());
});
