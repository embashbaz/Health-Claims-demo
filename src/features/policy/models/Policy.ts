import mongoose, { Document, Schema } from 'mongoose';
import { BenefitGroup } from '../../reference_data/models/ReferenceData';


// --- MEMBER POLICY (Eligibility) ---
export interface IMemberPolicy extends Document {
  member_account_id: string; 
  insurer_account_id: string; 
  plan_name: string; 
  is_active: boolean; 
}

const memberPolicySchema = new Schema<IMemberPolicy>({
  member_account_id: { type: String, required: true, index: true },
  insurer_account_id: { type: String, required: true },
  plan_name: { type: String, required: true },
  is_active: { type: Boolean, default: true }
});

export const MemberPolicy = mongoose.model<IMemberPolicy>('MemberPolicy', memberPolicySchema);


export interface IPlanLimit extends Document {
  insurer_account_id: string; 
  plan_name: string; 
  benefit_group: BenefitGroup; 
  max_limit: number; 
}

const planLimitSchema = new Schema<IPlanLimit>({
  insurer_account_id: { type: String, required: true },
  plan_name: { type: String, required: true, index: true },
  benefit_group: { type: String, enum: Object.values(BenefitGroup), required: true },
  max_limit: { type: Number, required: true }
});

planLimitSchema.index({ plan_name: 1, benefit_group: 1 }, { unique: true });

export const PlanLimit = mongoose.model<IPlanLimit>('PlanLimit', planLimitSchema);