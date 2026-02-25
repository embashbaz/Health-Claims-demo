import mongoose, { Document, Schema } from 'mongoose';

export enum ClaimStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PARTIAL = 'PARTIAL',
  REJECTED = 'REJECTED'
}

// --- CLAIM LINE ITEM (The individual procedures) ---
export interface IClaimLineItem extends Document {
  claim_id: mongoose.Types.ObjectId;
  procedure_code: string;
  claimed_amount: number;
  approved_amount: number;
  status: ClaimStatus;
  rejection_reason?: string;
  fraud_flag: boolean;
}

const claimLineItemSchema = new Schema<IClaimLineItem>({
  claim_id: { type: Schema.Types.ObjectId, ref: 'Claim', required: true, index: true },
  procedure_code: { type: String, required: true },
  claimed_amount: { type: Number, required: true },
  approved_amount: { type: Number, default: 0 },
  status: { type: String, enum: Object.values(ClaimStatus), default: ClaimStatus.PENDING },
  rejection_reason: { type: String },
  fraud_flag: { type: Boolean, default: false }
});

export const ClaimLineItem = mongoose.model<IClaimLineItem>('ClaimLineItem', claimLineItemSchema);


// --- CLAIM HEADER (The overall visit) ---
export interface IClaim extends Document {
  claim_reference: string; // Friendly ID like "CLM-2023-001"
  provider_account_id: string; // The Hospital Account UUID
  member_account_id: string; // The Patient Account UUID
  actor_account_id: string; // The Billing Clerk's Account UUID (who submitted it)
  diagnosis_code: string;
  total_claimed_amount: number;
  total_approved_amount: number;
  status: ClaimStatus;
  fraud_flag: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const claimSchema = new Schema<IClaim>(
  {
    claim_reference: { type: String, required: true, unique: true },
    provider_account_id: { type: String, required: true, index: true },
    member_account_id: { type: String, required: true, index: true },
    actor_account_id: { type: String, required: true },
    diagnosis_code: { type: String, required: true },
    total_claimed_amount: { type: Number, required: true },
    total_approved_amount: { type: Number, default: 0 },
    status: { type: String, enum: Object.values(ClaimStatus), default: ClaimStatus.PENDING },
    fraud_flag: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Claim = mongoose.model<IClaim>('Claim', claimSchema);