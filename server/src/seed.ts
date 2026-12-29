import {
  DEFAULT_SETTINGS,
  SEED_SERVICES,
  SEED_PORTFOLIO,
  SEED_TEAM,
  SEED_CLIENTS,
  SEED_FAQS,
} from './lib/seedData.js';
import {
  ServiceModel,
  PortfolioModel,
  TeamMemberModel,
  ClientModel,
  FaqModel,
  SettingsModel,
  RbacUserModel,
} from './models/index.js';
import { connectDatabase, getNativeDb } from './config/db.js';
import { env } from './config/env.js';
import { hashPassword, getBetterAuth } from './lib/auth.js';

export async function seedIfEmpty() {
  const count = await ServiceModel.countDocuments();
  if (count === 0) {
    await Promise.all([
      ServiceModel.insertMany(SEED_SERVICES),
      PortfolioModel.insertMany(SEED_PORTFOLIO),
      TeamMemberModel.insertMany(SEED_TEAM),
      ClientModel.insertMany(SEED_CLIENTS),
      FaqModel.insertMany(SEED_FAQS),
      SettingsModel.findOneAndUpdate({ key: 'main' }, DEFAULT_SETTINGS, { upsert: true }),
    ]);
    console.log('Seeded Musafir Tech catalog into MongoDB.');
  }

  // Ensure RBAC admin user exists
  const existingAdmin = await RbacUserModel.findOne({ email: env.ADMIN_EMAIL });
  if (!existingAdmin) {
    const initialHash = env.ADMIN_PASSWORD ? hashPassword(env.ADMIN_PASSWORD) : env.DEFAULT_ADMIN_HASH;
    await RbacUserModel.create({
      email: env.ADMIN_EMAIL,
      name: 'Musafir Tech Admin',
      passwordHash: initialHash,
      role: 'admin',
    });
    console.log(`Seeded RBAC admin account: ${env.ADMIN_EMAIL}`);
  }

  // Ensure Better Auth native MongoDB user carries admin role if created
  const nativeDb = getNativeDb();
  if (nativeDb && getBetterAuth()) {
    try {
      await nativeDb.collection('user').updateOne(
        { email: env.ADMIN_EMAIL },
        { $set: { role: 'admin' } }
      );
    } catch {
      // safe if Better Auth user not yet registered
    }
  }
}

// Allow standalone `bun run seed`
const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  connectDatabase()
    .then(async ({ mongooseReady }) => {
      if (mongooseReady) await seedIfEmpty();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
