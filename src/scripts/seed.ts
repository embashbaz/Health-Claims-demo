import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Account, AccountType } from '../features/auth/models/Account';
import { User, UserRole } from '../features/auth/models/User';
import { ProviderProfile, InsurerProfile, ProviderType } from '../features/profiles/models/Profiles';
import { Diagnosis, Procedure, BenefitGroup } from '../features/reference_data/models/ReferenceData';
import { MemberPolicy, PlanLimit } from '../features/policy/models/Policy';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log('🌱 Connected to Database. Starting seed process...');

    console.log('🧹 Clearing old data...');
    await Promise.all([
      Account.deleteMany({}), User.deleteMany({}), ProviderProfile.deleteMany({}),
      InsurerProfile.deleteMany({}), Diagnosis.deleteMany({}), Procedure.deleteMany({}),
      MemberPolicy.deleteMany({}), PlanLimit.deleteMany({})
    ]);

    console.log('📚 Seeding Reference Data...');
    const diagnosis = await Diagnosis.create({
      code: 'A01',
      description: 'Typhoid Fever'
    });

    const consultation = await Procedure.create({
      code: 'C001',
      description: 'General Consultation',
      benefit_group: BenefitGroup.OUTPATIENT,
      average_cost: 5000
    });

    const bloodTest = await Procedure.create({
      code: 'L001',
      description: 'Full Blood Count',
      benefit_group: BenefitGroup.OUTPATIENT,
      average_cost: 3000
    });

    console.log('🏢 Seeding Organizations...');
    
    // Insurer Account & Profile
    const insurerAccount = await Account.create({
      uuid: crypto.randomUUID(),
      account_type: AccountType.DEFAULT
    });
    await InsurerProfile.create({
      account_id: insurerAccount.uuid,
      name: 'Ginja Health Insurance',
      regulatory_code: 'INS-001'
    });

    // Hospital Account & Profile
    const hospitalAccount = await Account.create({
      uuid: crypto.randomUUID(),
      account_type: AccountType.DEFAULT
    });
    await ProviderProfile.create({
      account_id: hospitalAccount.uuid,
      name: 'Kigali Central Hospital',
      license_number: 'HOSP-KGL-999',
      provider_type: ProviderType.HOSPITAL
    });

    // Actor (Billing Clerk for the Hospital)
    console.log('🧑‍💻 Seeding Billing Clerk...');
    const clerkAccount = await Account.create({
      uuid: crypto.randomUUID(),
      parent: hospitalAccount.uuid, // Links clerk to the hospital
      account_type: AccountType.BILLING_CLERK
    });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const clerkUser = await User.create({
      uuid: crypto.randomUUID(),
      email: 'clerk@kigalihospital.com',
      account: clerkAccount._id,
      account_id: clerkAccount.uuid,
      first_name: 'John',
      last_name: 'Doe',
      user_password: hashedPassword,
      user_role: UserRole.DEFAULT
    });

    // Patients & Policy Limits
    console.log('🤒 Seeding Patients, User Profiles, and Policy Limits...');
    
    // --- Limits for Plans ---
    await PlanLimit.create({
      insurer_account_id: insurerAccount.uuid,
      plan_name: 'GOLD_PLAN',
      benefit_group: BenefitGroup.OUTPATIENT,
      max_limit: 40000 
    });

    await PlanLimit.create({
      insurer_account_id: insurerAccount.uuid,
      plan_name: 'SILVER_PLAN',
      benefit_group: BenefitGroup.OUTPATIENT,
      max_limit: 10000 
    });

    // --- Patient 1: Alice (Active, Gold Plan) ---
    const patient1Account = await Account.create({ uuid: crypto.randomUUID(), account_type: AccountType.MEMBER });
    await User.create({
      uuid: crypto.randomUUID(),
      email: 'alice@example.com',
      account: patient1Account._id,
      account_id: patient1Account.uuid,
      first_name: 'Alice',
      last_name: 'Smith',
      user_password: hashedPassword,
      user_role: UserRole.DEFAULT
    });
    await MemberPolicy.create({
      member_account_id: patient1Account.uuid,
      insurer_account_id: insurerAccount.uuid,
      plan_name: 'GOLD_PLAN',
      is_active: true
    });

    // --- Patient 2: Bob (Inactive, Gold Plan) ---
    const patient2Account = await Account.create({ uuid: crypto.randomUUID(), account_type: AccountType.MEMBER });
    await User.create({
      uuid: crypto.randomUUID(),
      email: 'bob@example.com',
      account: patient2Account._id,
      account_id: patient2Account.uuid,
      first_name: 'Bob',
      last_name: 'Jones',
      user_password: hashedPassword,
      user_role: UserRole.DEFAULT
    });
    await MemberPolicy.create({
      member_account_id: patient2Account.uuid,
      insurer_account_id: insurerAccount.uuid,
      plan_name: 'GOLD_PLAN',
      is_active: false // Triggers REJECTED
    });

    // --- Patient 3: Charlie (Active, Silver Plan) ---
    const patient3Account = await Account.create({ uuid: crypto.randomUUID(), account_type: AccountType.MEMBER });
    await User.create({
      uuid: crypto.randomUUID(),
      email: 'charlie@example.com',
      account: patient3Account._id,
      account_id: patient3Account.uuid,
      first_name: 'Charlie',
      last_name: 'Brown',
      user_password: hashedPassword,
      user_role: UserRole.DEFAULT
    });
    await MemberPolicy.create({
      member_account_id: patient3Account.uuid,
      insurer_account_id: insurerAccount.uuid,
      plan_name: 'SILVER_PLAN',
      is_active: true
    });

   

    console.log('✅ Seeding complete!');
    console.log('-------------------------------------------');
    console.log('Test Credentials for Login:');
    console.log(`Email: ${clerkUser.email}`);
    console.log(`Password: password123`);
    console.log(`Provider ID (Hospital): ${hospitalAccount.uuid}\n`);
    
    console.log('Test Patients:');
    console.log(`1. Active Gold Plan (Limit: 40k) : ${patient1Account.uuid}`);
    console.log(`2. Inactive Gold Plan (Rejected) : ${patient2Account.uuid}`);
    console.log(`3. Active Silver Plan (Limit: 10k): ${patient3Account.uuid}`);
    console.log('-------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();