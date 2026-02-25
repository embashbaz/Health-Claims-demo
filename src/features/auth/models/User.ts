import mongoose, { Document, Schema } from 'mongoose';
import { IAccount } from './Account';

export enum UserRole {
  DEFAULT = 'DEFAULT'
}

export interface IUser extends Document {
  uuid: string;
  email: string;
  account: mongoose.Types.ObjectId | IAccount | null; 
  account_id: string; 
  first_name: string | null;
  last_name: string | null;
  user_password?: string;
  organisation?: string;
  user_role: UserRole;
  is_active: boolean;
  verified: boolean;
  system_generated_password?: boolean;
  last_login: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    uuid: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    
    // The user's personal account ObjectId
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      default: null,
      index: true
    },
    account_id: { type: String, required: true },

    first_name: { type: String, default: null },
    last_name: { type: String, default: null },
    user_password: { type: String, required: true, select: false },
    organisation: { type: String },
    user_role: { 
      type: String, 
      enum: Object.values(UserRole), 
      default: UserRole.DEFAULT 
    },
    is_active: { type: Boolean, default: true },
    verified: { type: Boolean, default: false },
    system_generated_password: { type: Boolean, default: false },
    last_login: { type: Date, default: null }
  },
  { 
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } 
  }
);

export const User = mongoose.model<IUser>('User', userSchema);