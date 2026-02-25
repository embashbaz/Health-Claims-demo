import mongoose, { Document, Schema } from 'mongoose';

export enum ProviderType {
  HOSPITAL = 'HOSPITAL',
  CLINIC = 'CLINIC',
  PHARMACY = 'PHARMACY',
  LABORATORY = 'LABORATORY'
}

// --- PROVIDER PROFILE ---
// Stores specific details for Accounts that are Hospitals/Clinics
export interface IProviderProfile extends Document {
  account_id: string; // Links to the Provider's Account UUID
  name: string;
  license_number: string;
  provider_type: ProviderType;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

const providerProfileSchema = new Schema<IProviderProfile>(
  {
    account_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    license_number: { type: String, required: true, unique: true },
    provider_type: { 
      type: String, 
      enum: Object.values(ProviderType), 
      required: true 
    },
    address: { type: String }
  }, 
  { timestamps: true }
);

export const ProviderProfile = mongoose.model<IProviderProfile>('ProviderProfile', providerProfileSchema);


// --- INSURER PROFILE ---
// Stores specific details for Accounts that are Insurance Companies
export interface IInsurerProfile extends Document {
  account_id: string; // Links to the Insurer's Account UUID
  name: string;
  regulatory_code: string;
  createdAt: Date;
  updatedAt: Date;
}

const insurerProfileSchema = new Schema<IInsurerProfile>(
  {
    account_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    regulatory_code: { type: String, required: true, unique: true }
  }, 
  { timestamps: true }
);

export const InsurerProfile = mongoose.model<IInsurerProfile>('InsurerProfile', insurerProfileSchema);