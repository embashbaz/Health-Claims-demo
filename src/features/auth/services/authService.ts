import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { IAccount, AccountType } from '../models/Account';

// The specific account types permitted to log into the platform
const ALLOWED_LOGIN_TYPES = [
  AccountType.SYS_ADMIN, 
  AccountType.PROVIDER_ADMIN, 
  AccountType.BILLING_CLERK
];

interface LoginResponse {
  token: string;
  user: {
    uuid: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
  };
  account: {
    actor_account_id: string; // The clerk's ID
    principal_account_id: string | null; // The hospital's ID (parent)
    account_type: AccountType;
  };
}

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  
  const user = await User.findOne({ email }).select('+user_password').populate('account');

  if (!user || !user.account) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(password, user.user_password!);
  if (!isMatch) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const account = user.account as IAccount; 
  if (!ALLOWED_LOGIN_TYPES.includes(account.account_type)) {
    throw new Error('UNAUTHORIZED_ROLE');
  }

  if (!account.account_enabled || !user.is_active) {
    throw new Error('ACCOUNT_DISABLED');
  }

  const jwtSecret = process.env.JWT_SECRET || 'ginja_secret_key';
  
  const payload = {
    user_id: user.uuid,
    actor_account_id: account.uuid,
    principal_account_id: account.parent, // e.g., The Hospital's UUID
    account_type: account.account_type
  };

  const token = jwt.sign(payload, jwtSecret, { expiresIn: '1d' });

  User.updateOne({ _id: user._id }, { last_login: new Date() }).exec();

  return {
    token,
    user: {
      uuid: user.uuid,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name
    },
    account: {
      actor_account_id: account.uuid,
      principal_account_id: account.parent,
      account_type: account.account_type
    }
  };
};