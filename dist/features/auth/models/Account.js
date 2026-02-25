"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Account = exports.AccountType = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var AccountType;
(function (AccountType) {
    AccountType["DEFAULT"] = "DEFAULT";
    AccountType["SYS_ADMIN"] = "SYS_ADMIN";
    AccountType["BILLING_CLERK"] = "BILLING_CLERK";
    AccountType["READ_ONLY"] = "READ_ONLY";
    AccountType["MEMBER"] = "MEMBER";
    AccountType["PROVIDER_ADMIN"] = "PROVIDER_ADMIN";
    AccountType["INSURANCE_ADMIN"] = "INSURANCE_ADMIN";
    AccountType["PROVIDER"] = "PROVIDER";
})(AccountType || (exports.AccountType = AccountType = {}));
const accountSchema = new mongoose_1.Schema({
    uuid: { type: String, required: true, unique: true, index: true },
    parent: { type: String, default: null, index: true },
    account_type: {
        type: String,
        enum: Object.values(AccountType),
        default: AccountType.DEFAULT
    },
    account_enabled: { type: Boolean, default: true }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});
exports.Account = mongoose_1.default.model('Account', accountSchema);
