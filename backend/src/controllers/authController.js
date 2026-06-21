import bcrypt from 'bcryptjs';
import { users } from '../data/repo.js';
import { signToken } from '../middleware/auth.js';
import { requireFields, validateEmail, validatePassword, HttpError } from '../middleware/validate.js';

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  preferredCurrency: u.preferredCurrency,
  mobile: u.mobile,
  address: u.address,
  upiId: u.upiId,
  metamaskId: u.metamaskId,
  kyc: u.kyc,
  createdAt: u.createdAt,
});

export async function register(req, res) {
  const { name, email, password } = req.body;
  requireFields(req.body, ['email', 'password']);
  validateEmail(email);
  validatePassword(password);

  const existing = await users.findByEmailWithPassword(email);
  if (existing) throw new HttpError(409, 'An account with this email already exists.');

  const hash = await bcrypt.hash(password, 10);
  const user = await users.create({
    name: name || email.split('@')[0],
    email: String(email).toLowerCase(),
    password: hash,
    preferredCurrency: 'USD',
  });

  const token = signToken(user._id);
  res.status(201).json({ token, user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  requireFields(req.body, ['email', 'password']);

  const user = await users.findByEmailWithPassword(email);
  if (!user) throw new HttpError(401, 'Invalid email or password.');

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new HttpError(401, 'Invalid email or password.');

  const token = signToken(user._id);
  res.json({ token, user: publicUser(user) });
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function updateProfile(req, res) {
  const allowed = ['name', 'mobile', 'address', 'preferredCurrency', 'upiId', 'metamaskId'];
  const patch = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) patch[key] = req.body[key];
  }
  const updated = await users.updateById(req.userId, patch);
  res.json({ user: publicUser(updated) });
}
