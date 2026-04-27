import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input, FormGroup, Select } from '../../components/ui/Forms';
import api from '../../services/api';

const schema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Enter a valid email address'),
  user_type: z.enum(['provider', 'clinic_admin'], {
    required_error: 'Please select an account type',
  }),
  password: z
    .string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/\d/, 'Must contain a number')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Must contain a special character'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

function PasswordStrengthBar({ password }) {
  const score = [
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[!@#$%^&*(),.?":{}|<>]/.test(password),
    password.length >= 12,
  ].filter(Boolean).length;

  const colors = ['bg-danger', 'bg-danger', 'bg-warn', 'bg-warn', 'bg-accent2'];
  const labels = ['', 'Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 h-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`flex-1 rounded-full transition-colors ${i <= score ? colors[score - 1] : 'bg-surface3'}`}
          />
        ))}
      </div>
      <div className="text-[10px] text-ink3 mt-1">{labels[score]}</div>
    </div>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { user_type: 'provider' },
  });

  const password = watch('password', '');

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await api.post('/auth/register', data);
      setSuccess(true);
    } catch (err) {
      const errs = err.response?.data?.errors || {};
      const firstError = Object.values(errs).flat()[0] || 'Registration failed. Please try again.';
      setServerError(firstError);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-2 p-8">
        <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-10 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-accent2-soft rounded-full flex items-center justify-center mx-auto mb-5 text-accent2 text-[22px]">✓</div>
          <h2 className="font-sans font-medium text-[22px] text-ink mb-2">Check your email</h2>
          <p className="text-ink3 text-[14px] leading-relaxed mb-6">
            We've sent a verification link to your email address. Please click it to activate your account.
          </p>
          <Link to="/login">
            <Button variant="primary" size="md">Back to sign in</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-2 p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-md bg-accent flex items-center justify-center">
            <span className="text-white font-mono text-[15px] font-medium">Q</span>
          </div>
          <span className="font-sans font-medium text-[15px] text-ink tracking-tight">Quad Solutions</span>
        </div>

        <h2 className="font-sans font-medium text-[24px] text-ink leading-tight mb-1">Create your account</h2>
        <p className="text-ink3 text-[13px] mb-7">
          Already registered?{' '}
          <Link to="/login" className="text-accent hover:underline font-medium">Sign in</Link>
        </p>

        {serverError && (
          <div className="mb-5 px-4 py-3 bg-danger-soft border-[0.5px] border-danger rounded-md text-danger text-[13px]">
            {serverError}
          </div>
        )}

        <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-6">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormGroup label="First name" error={errors.first_name?.message}>
                <Input placeholder="Jane" error={errors.first_name?.message} {...register('first_name')} />
              </FormGroup>
              <FormGroup label="Last name" error={errors.last_name?.message}>
                <Input placeholder="Smith" error={errors.last_name?.message} {...register('last_name')} />
              </FormGroup>
            </div>

            <FormGroup label="Email address" error={errors.email?.message}>
              <Input type="email" placeholder="you@clinic.com" error={errors.email?.message} {...register('email')} />
            </FormGroup>

            <FormGroup label="Account type" error={errors.user_type?.message}>
              <Select error={errors.user_type?.message} {...register('user_type')}>
                <option value="provider">Healthcare Provider</option>
                <option value="clinic_admin">Clinic Admin</option>
              </Select>
            </FormGroup>

            <FormGroup label="Password" error={errors.password?.message}>
              <Input
                type="password"
                placeholder="Minimum 12 characters"
                error={errors.password?.message}
                {...register('password')}
              />
              <PasswordStrengthBar password={password} />
            </FormGroup>

            <FormGroup label="Confirm password" error={errors.confirm_password?.message}>
              <Input
                type="password"
                placeholder="Re-enter your password"
                error={errors.confirm_password?.message}
                {...register('confirm_password')}
              />
            </FormGroup>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
