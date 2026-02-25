import crypto from 'crypto';
import { MemberPolicy, PlanLimit } from '../../policy/models/Policy';
import { Procedure, Diagnosis } from '../../reference_data/models/ReferenceData';
import { Claim, ClaimLineItem, ClaimStatus } from '../models/Claim';

interface ClaimInput {
  member_id: string;      
  provider_id: string;    
  diagnosis_code: string;
  procedure_code: string;
  claim_amount: number;
}

export const processClaim = async (data: ClaimInput, actor_id: string) => {
  let status = ClaimStatus.APPROVED;
  let approved_amount = data.claim_amount;
  let fraud_flag = false;
  let rejection_reason = '';

  //Fetch related data from DB 
  const policy = await MemberPolicy.findOne({ member_account_id: data.member_id });
  const procedure = await Procedure.findOne({ code: data.procedure_code });
  const diagnosis = await Diagnosis.findOne({ code: data.diagnosis_code });

  //Member Eligibility & Dictionary Checks
  if (!policy || !policy.is_active) {
    status = ClaimStatus.REJECTED;
    approved_amount = 0;
    rejection_reason = 'Member is inactive or policy not found';
  } 
  
  else if (!diagnosis) {
    status = ClaimStatus.REJECTED;
    approved_amount = 0;
    rejection_reason = 'Invalid diagnosis code';
  } 
  else if (!procedure) {
    status = ClaimStatus.REJECTED;
    approved_amount = 0;
    rejection_reason = 'Invalid procedure code';
  } 
  else {
    // Fraud Check (> 2x average procedure cost)
    if (data.claim_amount > (procedure.average_cost * 2)) {
      fraud_flag = true;
    }

    //Benefit Limit Check
    const limit = await PlanLimit.findOne({ 
      plan_name: policy.plan_name, 
      benefit_group: procedure.benefit_group 
    });

    if (limit && data.claim_amount > limit.max_limit) {
      status = ClaimStatus.PARTIAL;
      approved_amount = limit.max_limit;
    }
  }

  // Save Claim Header
  const claim = new Claim({
    claim_reference: `CLM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    provider_account_id: data.provider_id,
    member_account_id: data.member_id,
    actor_account_id: actor_id, 
    diagnosis_code: data.diagnosis_code,
    total_claimed_amount: data.claim_amount,
    total_approved_amount: approved_amount,
    status,
    fraud_flag
  });
  await claim.save();

  // Save Claim Line Item
  await ClaimLineItem.create({
    claim_id: claim._id,
    procedure_code: data.procedure_code,
    claimed_amount: data.claim_amount,
    approved_amount,
    status,
    rejection_reason,
    fraud_flag
  });

  return {
    claim_id: claim.claim_reference, 
    status,
    fraud_flag,
    rejection_reason,
    approved_amount
  };
};

export const getClaimStatus = async (claim_id: string) => {
  const claim = await Claim.findOne({ claim_reference: claim_id });
  if (!claim) return null;

  return {
    claim_id: claim.claim_reference,
    status: claim.status,
    fraud_flag: claim.fraud_flag,
    approved_amount: claim.total_approved_amount
  };
};