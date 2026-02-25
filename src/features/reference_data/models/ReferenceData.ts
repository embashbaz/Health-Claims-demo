import mongoose, { Document, Schema } from 'mongoose';

export enum BenefitGroup {
  INPATIENT = 'INPATIENT',
  OUTPATIENT = 'OUTPATIENT',
  DENTAL = 'DENTAL',
  OPTICAL = 'OPTICAL',
  PHARMACY = 'PHARMACY'
}

// --- DIAGNOSIS ---
export interface IDiagnosis extends Document {
  code: string; // e.g., "A01.0" (Typhoid)
  description: string;
}

const diagnosisSchema = new Schema<IDiagnosis>({
  code: { type: String, required: true, unique: true, index: true },
  description: { type: String, required: true }
});

export const Diagnosis = mongoose.model<IDiagnosis>('Diagnosis', diagnosisSchema);


// --- PROCEDURE ---
export interface IProcedure extends Document {
  code: string; // e.g., "D0120" (Dental Exam)
  description: string;
  benefit_group: BenefitGroup;
  average_cost: number; // Used later for your 2x fraud check requirement!
}

const procedureSchema = new Schema<IProcedure>({
  code: { type: String, required: true, unique: true, index: true },
  description: { type: String, required: true },
  benefit_group: { type: String, enum: Object.values(BenefitGroup), required: true },
  average_cost: { type: Number, required: true }
});

export const Procedure = mongoose.model<IProcedure>('Procedure', procedureSchema);