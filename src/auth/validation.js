// Custom validation rules for email and password.
// Each function returns an error message (string) or "" when the value is fine.

const BLOCKED_DOMAINS = ['mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com']

export function validateEmail(rawEmail) {
  const email = rawEmail.trim().toLowerCase()

  if (!email) return 'Email is required.'
  if (email.length > 254) return 'Email is too long.'
  if (/\s/.test(email)) return 'Email cannot contain spaces.'

  const parts = email.split('@')
  if (parts.length !== 2) return 'Email must have exactly one "@" sign.'

  const [local, domain] = parts
  if (!local) return 'Add the name before the "@" sign.'
  if (local.length > 64) return 'The part before "@" is too long.'
  if (!/^[a-z0-9._+-]+$/.test(local)) {
    return 'Use only letters, numbers and . _ + - before the "@" sign.'
  }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return 'The name before "@" cannot start or end with a dot, or have two dots in a row.'
  }

  if (!domain || !domain.includes('.')) return 'Add a domain like gmail.com after the "@" sign.'
  if (!/^[a-z0-9.-]+$/.test(domain)) return 'The domain has invalid characters.'
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return 'The domain part is not written correctly.'
  }
  if (domain.startsWith('-') || domain.endsWith('-')) return 'The domain part is not written correctly.'
  const tld = domain.split('.').pop()
  if (tld.length < 2) return 'The domain ending (like .com) must have at least 2 letters.'
  if (BLOCKED_DOMAINS.includes(domain)) return 'Temporary email addresses are not allowed.'

  return ''
}

export function validatePassword(password) {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (password.length > 64) return 'Password must be 64 characters or fewer.'
  if (!/[a-z]/.test(password)) return 'Add at least one small letter (a-z).'
  if (!/[A-Z]/.test(password)) return 'Add at least one capital letter (A-Z).'
  if (!/[0-9]/.test(password)) return 'Add at least one number (0-9).'
  return ''
}
