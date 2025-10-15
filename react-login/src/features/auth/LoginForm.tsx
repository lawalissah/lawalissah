import { useEffect, useMemo, useState } from 'react';
import { login } from './authService';
import './login.css';

function isValidEmail(email: string): boolean {
  // RFC 5322-ish, intentionally pragmatic, not exhaustive
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

function passwordRequirements(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 8) issues.push('At least 8 characters');
  if (!/[A-Z]/.test(password)) issues.push('An uppercase letter');
  if (!/[a-z]/.test(password)) issues.push('A lowercase letter');
  if (!/[0-9]/.test(password)) issues.push('A digit');
  if (!/[!@#$%^&*(),.?":{}|<>\[\]\\/;'`~_-]/.test(password)) issues.push('A special character');
  return issues;
}

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const emailError = useMemo(() => {
    if (!touched.email && email === '') return '';
    if (email.trim() === '') return 'Email is required';
    if (!isValidEmail(email)) return 'Enter a valid email address';
    return '';
  }, [email, touched.email]);

  const passwordIssues = useMemo(() => passwordRequirements(password), [password]);
  const passwordError = useMemo(() => {
    if (!touched.password && password === '') return '';
    if (password.trim() === '') return 'Password is required';
    if (passwordIssues.length > 0) return `Password must include: ${passwordIssues.join(', ')}`;
    return '';
  }, [password, passwordIssues, touched.password]);

  const formValid = emailError === '' && passwordError === '' && email !== '' && password !== '';

  useEffect(() => {
    if (error) setError(null);
    if (successMessage) setSuccessMessage(null);
  }, [email, password]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (!formValid) return;

    setSubmitting(true);
    setError(null);
    try {
      const result = await login({ email, password });
      setSuccessMessage(`Welcome, ${result.user.email}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit} noValidate aria-describedby="form-error">
        <h1 className="login-title">Sign in</h1>

        {error && (
          <div role="alert" id="form-error" className="alert error">
            {error}
          </div>
        )}
        {successMessage && (
          <div role="status" className="alert success">
            {successMessage}
          </div>
        )}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? 'email-error' : undefined}
            placeholder="you@example.com"
            disabled={submitting}
            required
          />
          {emailError && (
            <p role="alert" id="email-error" className="field-error">
              {emailError}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? 'password-error' : undefined}
            placeholder="Enter your password"
            disabled={submitting}
            required
          />
          {passwordError && (
            <p role="alert" id="password-error" className="field-error">
              {passwordError}
            </p>
          )}
          <ul className="hints" aria-live="polite">
            <li className={password.length >= 8 ? 'ok' : ''}>At least 8 characters</li>
            <li className={/[A-Z]/.test(password) ? 'ok' : ''}>One uppercase letter</li>
            <li className={/[a-z]/.test(password) ? 'ok' : ''}>One lowercase letter</li>
            <li className={/[0-9]/.test(password) ? 'ok' : ''}>One number</li>
            <li className={/[!@#$%^&*(),.?":{}|<>\[\]\\/;'`~_-]/.test(password) ? 'ok' : ''}>One special character</li>
          </ul>
        </div>

        <button type="submit" className="login-button" disabled={!formValid || submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="disclaimer">Use <code>user@example.com</code> / <code>Password123!</code> to succeed.</p>
      </form>
    </div>
  );
}
