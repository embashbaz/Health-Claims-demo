"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const Account_1 = require("../features/auth/models/Account");
const User_1 = require("../features/auth/models/User");
const Profiles_1 = require("../features/profiles/models/Profiles");
const ReferenceData_1 = require("../features/reference_data/models/ReferenceData");
const Policy_1 = require("../features/policy/models/Policy");
dotenv_1.default.config();
const seedDatabase = async () => {
    try {
        await mongoose_1.default.connect(process.env.MONGO_URI);
        console.log('🌱 Connected to Database. Starting seed process...');
        // 1. Clear existing data to prevent duplicates on multiple runs
        console.log('🧹 Clearing old data...');
        await Promise.all([
            Account_1.Account.deleteMany({}), User_1.User.deleteMany({}), Profiles_1.ProviderProfile.deleteMany({}),
            Profiles_1.InsurerProfile.deleteMany({}), ReferenceData_1.Diagnosis.deleteMany({}), ReferenceData_1.Procedure.deleteMany({}),
            Policy_1.MemberPolicy.deleteMany({}), Policy_1.PlanLimit.deleteMany({})
        ]);
        // 2. Seed Reference Data (Dictionaries)
        console.log('📚 Seeding Reference Data...');
        const diagnosis = await ReferenceData_1.Diagnosis.create({
            code: 'A01',
            description: 'Typhoid Fever'
        });
        const consultation = await ReferenceData_1.Procedure.create({
            code: 'C001',
            description: 'General Consultation',
            benefit_group: ReferenceData_1.BenefitGroup.OUTPATIENT,
            average_cost: 5000
        });
        const bloodTest = await ReferenceData_1.Procedure.create({
            code: 'L001',
            description: 'Full Blood Count',
            benefit_group: ReferenceData_1.BenefitGroup.OUTPATIENT,
            average_cost: 3000
        });
        // 3. Seed Organizations (The Principals)
        console.log('🏢 Seeding Organizations...');
        // Insurer Account & Profile
        const insurerAccount = await Account_1.Account.create({
            uuid: crypto_1.default.randomUUID(),
            account_type: Account_1.AccountType.DEFAULT
        });
        await Profiles_1.InsurerProfile.create({
            account_id: insurerAccount.uuid,
            name: 'Ginja Health Insurance',
            regulatory_code: 'INS-001'
        });
        // Hospital Account & Profile
        const hospitalAccount = await Account_1.Account.create({
            uuid: crypto_1.default.randomUUID(),
            account_type: Account_1.AccountType.DEFAULT
        });
        await Profiles_1.ProviderProfile.create({
            account_id: hospitalAccount.uuid,
            name: 'Kigali Central Hospital',
            license_number: 'HOSP-KGL-999',
            provider_type: Profiles_1.ProviderType.HOSPITAL
        });
        // 4. Seed the Actor (Billing Clerk for the Hospital)
        console.log('🧑‍💻 Seeding Billing Clerk...');
        const clerkAccount = await Account_1.Account.create({
            uuid: crypto_1.default.randomUUID(),
            parent: hospitalAccount.uuid, // Links clerk to the hospital
            account_type: Account_1.AccountType.BILLING_CLERK
        });
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash('password123', salt);
        const clerkUser = await User_1.User.create({
            uuid: crypto_1.default.randomUUID(),
            email: 'clerk@kigalihospital.com',
            account: clerkAccount._id,
            account_id: clerkAccount.uuid,
            first_name: 'John',
            last_name: 'Doe',
            user_password: hashedPassword,
            user_role: User_1.UserRole.DEFAULT
        });
        // 5. Seed the Patient & Policy
        console.log('🤒 Seeding Patient and Policy Limits...');
        const patientAccount = await Account_1.Account.create({
            uuid: crypto_1.default.randomUUID(),
            account_type: Account_1.AccountType.MEMBER
        });
        await Policy_1.MemberPolicy.create({
            member_account_id: patientAccount.uuid,
            insurer_account_id: insurerAccount.uuid,
            plan_name: 'GOLD_PLAN',
            is_active: true // Change this to false later to test rejection!
        });
        await Policy_1.PlanLimit.create({
            insurer_account_id: insurerAccount.uuid,
            plan_name: 'GOLD_PLAN',
            benefit_group: ReferenceData_1.BenefitGroup.OUTPATIENT,
            max_limit: 40000 // Test data limit
        });
        console.log('✅ Seeding complete!');
        console.log('-------------------------------------------');
        console.log('Test Credentials for Login:');
        console.log(`Email: ${clerkUser.email}`);
        console.log(`Password: password123`);
        console.log(`Hospital Account ID (Provider): ${hospitalAccount.uuid}`);
        console.log(`Patient Account ID (Member): ${patientAccount.uuid}`);
        console.log('-------------------------------------------');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};
seedDatabase();
