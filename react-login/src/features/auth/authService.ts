export type LoginParams = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: { email: string };
};

/**
 * Simulates an async login call.
 * Accepts only user@example.com / Password123! for demo purposes.
 */
export async function login({ email, password }: LoginParams): Promise<LoginResponse> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const validEmail = 'user@example.com';
  const validPassword = 'Password123!';

  if (email === validEmail && password === validPassword) {
    const token = btoa(`${email}:${Date.now()}`);
    return { token, user: { email } };
  }

  const error: Error & { code?: string } = new Error('Invalid email or password');
  error.code = 'INVALID_CREDENTIALS';
  throw error;
}
