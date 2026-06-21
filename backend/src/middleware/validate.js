// Minimal dependency-free request-body validation helpers.

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || body[f] === '');
  if (missing.length) {
    throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}.`);
  }
}

export function validateEmail(email) {
  if (!EMAIL_RE.test(String(email))) {
    throw new HttpError(400, 'Please provide a valid email address.');
  }
}

export function validatePassword(password) {
  if (String(password).length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters long.');
  }
}

export function validateAmount(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) {
    throw new HttpError(400, 'Amount must be a positive number.');
  }
  return n;
}
