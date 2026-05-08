import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../models/User.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/token.js';

const allowedRoles = ['patient', 'caregiver', 'admin'];

function createEmailVerifyToken() {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
}

function sanitizeProfile(profile = {}) {
  return {
    age: profile.age ? Number(profile.age) : undefined,
    weight: profile.weight ? Number(profile.weight) : undefined,
    bloodType: profile.bloodType || '',
    allergies: Array.isArray(profile.allergies) ? profile.allergies : [],
    chronicConditions: Array.isArray(profile.chronicConditions) ? profile.chronicConditions : [],
    currentMedicines: Array.isArray(profile.currentMedicines) ? profile.currentMedicines : [],
    emergencyContact: {
      name: profile.emergencyContact?.name || '',
      phone: profile.emergencyContact?.phone || '',
      relationship: profile.emergencyContact?.relationship || '',
    },
  };
}

function authPayload(user) {
  return {
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
  };
}

async function issueTokens(user) {
  const payload = authPayload(user);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 12);
  await user.save();

  return { accessToken, refreshToken };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role = 'patient', healthProfile } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Please choose a valid role.',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const { rawToken, tokenHash } = createEmailVerifyToken();
    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role,
      healthProfile: sanitizeProfile(healthProfile),
      emailVerificationToken: tokenHash,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const tokens = await issueTokens(user);

    return res.status(201).json({
      success: true,
      message: 'Account created. Email verification token generated for Phase 3 email delivery.',
      data: {
        user,
        ...tokens,
        emailVerificationToken: rawToken,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password +refreshTokenHash');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const tokens = await issueTokens(user);

    return res.json({
      success: true,
      message: 'Login successful.',
      data: {
        user,
        ...tokens,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function refreshToken(req, res, next) {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Refresh token is required.' });
    }

    const payload = verifyRefreshToken(token);
    const user = await User.findById(payload.sub).select('+refreshTokenHash');

    if (!user || !user.refreshTokenHash || !(await bcrypt.compare(token, user.refreshTokenHash))) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }

    const tokens = await issueTokens(user);

    return res.json({
      success: true,
      message: 'Token refreshed.',
      data: { user, ...tokens },
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const tokenHash = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      emailVerificationToken: tokenHash,
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Verification token is invalid or expired.',
      });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully.', data: { user } });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.sub);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, data: { user } });
  } catch (error) {
    return next(error);
  }
}

export async function updateHealthProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.sub);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.healthProfile = sanitizeProfile(req.body);
    await user.save();

    return res.json({
      success: true,
      message: 'Health profile updated.',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
}
