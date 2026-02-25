import mongoose, { Document, Schema } from 'mongoose';

export enum AccountType {
  DEFAULT = 'DEFAULT',
  SYS_ADMIN = 'SYS_ADMIN',
  BILLING_CLERK = 'BILLING_CLERK',
  READ_ONLY = 'READ_ONLY',
  MEMBER = 'MEMBER',
  PROVIDER_ADMIN = 'PROVIDER_ADMIN',
  INSURANCE_ADMIN = 'INSURANCE_ADMIN',
  PROVIDER = 'PROVIDER'
}

export interface IAccount extends Document {
  uuid: string;
  parent: string | null; 
  account_type: AccountType;
  account_enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const accountSchema = new Schema<IAccount>(
  {
    uuid: { type: String, required: true, unique: true, index: true },
    parent: { type: String, default: null, index: true }, 
    account_type: { 
      type: String, 
      enum: Object.values(AccountType), 
      default: AccountType.DEFAULT 
    },
    account_enabled: { type: Boolean, default: true }
  },
  { 
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } 
  }
);

export const Account = mongoose.model<IAccount>('Account', accountSchema);