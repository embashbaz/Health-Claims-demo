"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const Account_1 = require("../models/Account");
// The specific account types permitted to log into the platform
const ALLOWED_LOGIN_TYPES = [
    Account_1.AccountType.SYS_ADMIN,
    Account_1.AccountType.PROVIDER_ADMIN,
    Account_1.AccountType.BILLING_CLERK
];
const loginUser = async (email, password) => {
    // 1. Find user, explicitly select the password, and populate their associated Account
    const user = await User_1.User.findOne({ email }).select('+user_password').populate('account');
    if (!user || !user.account) {
        throw new Error('INVALID_CREDENTIALS');
    }
    // 2. Verify Password
    const isMatch = await bcryptjs_1.default.compare(password, user.user_password);
    if (!isMatch) {
        throw new Error('INVALID_CREDENTIALS');
    }
    // 3. Verify Account Permissions
    const account = user.account; // Type casting for populated data
    if (!ALLOWED_LOGIN_TYPES.includes(account.account_type)) {
        throw new Error('UNAUTHORIZED_ROLE');
    }
    if (!account.account_enabled || !user.is_active) {
        throw new Error('ACCOUNT_DISABLED');
    }
    // 4. Generate JWT
    const jwtSecret = process.env.JWT_SECRET || 'ginja_secret_key_change_in_production';
    // The Payload: Everything we need to validate a claim submission later
    const payload = {
        user_id: user.uuid,
        actor_account_id: account.uuid,
        principal_account_id: account.parent, // e.g., The Hospital's UUID
        account_type: account.account_type
    };
    const token = jsonwebtoken_1.default.sign(payload, jwtSecret, { expiresIn: '1d' });
    // 5. Update last login (fire and forget, no need to await it blocking the return)
    User_1.User.updateOne({ _id: user._id }, { last_login: new Date() }).exec();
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
exports.loginUser = loginUser;
