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
exports.PlanLimit = exports.MemberPolicy = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ReferenceData_1 = require("../../reference_data/models/ReferenceData");
const memberPolicySchema = new mongoose_1.Schema({
    member_account_id: { type: String, required: true, index: true },
    insurer_account_id: { type: String, required: true },
    plan_name: { type: String, required: true },
    is_active: { type: Boolean, default: true }
});
exports.MemberPolicy = mongoose_1.default.model('MemberPolicy', memberPolicySchema);
const planLimitSchema = new mongoose_1.Schema({
    insurer_account_id: { type: String, required: true },
    plan_name: { type: String, required: true, index: true },
    benefit_group: { type: String, enum: Object.values(ReferenceData_1.BenefitGroup), required: true },
    max_limit: { type: Number, required: true }
});
// A plan can only have one limit per benefit group
planLimitSchema.index({ plan_name: 1, benefit_group: 1 }, { unique: true });
exports.PlanLimit = mongoose_1.default.model('PlanLimit', planLimitSchema);
