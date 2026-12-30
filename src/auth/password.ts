const MIN_PASSWORD_LENGTH = 8

/** What is wrong with a new password and its confirmation, if anything. */
export function checkNewPassword(password: string, confirm: string) {
  return {
    password:
      password.length < MIN_PASSWORD_LENGTH
        ? `Use at least ${MIN_PASSWORD_LENGTH} characters`
        : undefined,
    confirm:
      password !== confirm ? "The two passwords do not match" : undefined,
  }
}
