import mongoose, { Document, Schema } from 'mongoose';

export interface IClaim extends Document {
  member_account_id: string;
  provider_id: string;
  diagnosis_code: string;
  procedure_code: string;
  claim_amount: number;
  status: 'APPROVED' | 'PARTIAL' | 'REJECTED';
  fraud_flag: boolean;
  approved_amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const claimSchema = new Schema<IClaim>(
  {
    member_account_id: { type: String, required: true, index: true },
    provider_id: { type: String, required: true },
    diagnosis_code: { type: String, required: true },
    procedure_code: { type: String, required: true },
    claim_amount: { type: Number, required: true },
    status: { type: String, enum: ['APPROVED', 'PARTIAL', 'REJECTED'], required: true },
    fraud_flag: { type: Boolean, default: false },
    approved_amount: { type: Number, required: true }
  },
  { timestamps: true }
);

export const Claim = mongoose.model<IClaim>('Claim', claimSchema);