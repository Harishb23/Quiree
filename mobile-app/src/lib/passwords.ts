/** Same rule as the website and API: at least 8 characters with a letter and a number. */
export function passwordProblem(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number.'
  return null
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
