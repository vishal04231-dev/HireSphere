import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.model.js';

/**
 * Ensures an Admin account exists and syncs its role/status/password when configured via env or CLI.
 * Safe to run automatically on server startup and via `npm run seed:admin`.
 * @param {{ resetPassword?: boolean }} options
 */
export const ensureAdminSeeded = async ({ resetPassword = false } = {}) => {
  const hasEmailEnv = Boolean(process.env.ADMIN_EMAIL?.trim());
  const rawPasswordEnv = (process.env.ADMIN_PASSWORD || '').trim();
  const hasPasswordEnv = Boolean(rawPasswordEnv);
  const name = (process.env.ADMIN_NAME || 'Platform Admin').trim();
  const email = (process.env.ADMIN_EMAIL || 'admin@hiresphere.io').trim().toLowerCase();
  const password = rawPasswordEnv || 'ChangeMe123!';
  const pwdSha8 = crypto.createHash('sha256').update(password).digest('hex').slice(0, 8);

  const countWithEmail = await User.countDocuments({ email });
  const existing = await User.findOne({ email }).select('+password');

  if (existing) {
    let changed = false;
    const updates = {};

    if (existing.role !== 'admin') {
      updates.role = 'admin';
      changed = true;
    }
    if (!existing.isActive) {
      updates.isActive = true;
      changed = true;
    }

    const hasValidBcryptHash =
      typeof existing.password === 'string' && existing.password.startsWith('$2');
    const passwordMatches = hasValidBcryptHash ? await existing.comparePassword(password) : false;

    if (resetPassword || hasPasswordEnv || !hasValidBcryptHash) {
      if (!passwordMatches) {
        updates.password = await bcrypt.hash(password, 12);
        changed = true;
      }
    }

    if (changed) {
      await User.updateMany({ email }, { $set: updates });
    }

    const verifiedDoc = await User.findById(existing._id).select('+password');
    const verifyMatches = verifiedDoc ? await verifiedDoc.comparePassword(password) : false;

    console.log(
      `[AdminSeed] ${changed ? 'Updated' : 'Ready'} admin: ${email} (emailEnv=${hasEmailEnv}, passwordEnv=${hasPasswordEnv}, pwdLen=${password.length}, pwdSha8=${pwdSha8}, count=${countWithEmail}, verifyMatches=${verifyMatches})`
    );
    return verifiedDoc;
  }

  if (!hasEmailEnv && !hasPasswordEnv && !resetPassword) {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) {
      return null;
    }
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    isActive: true,
  });

  console.log(
    `[AdminSeed] Created admin: ${email} (emailEnv=${hasEmailEnv}, passwordEnv=${hasPasswordEnv}, pwdLen=${password.length}, pwdSha8=${pwdSha8})`
  );
  return admin;
};
