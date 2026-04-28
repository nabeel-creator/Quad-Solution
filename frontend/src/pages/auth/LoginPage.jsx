import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input, FormGroup } from '../../components/ui/Forms';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const res = await api.post('/auth/login', data);
      const { tokens, user } = res.data.data;
      login(tokens, user);
      // All admin roles (including clinic_admin) should go to /admin
      const isAdminRole = ['system_admin', 'clinic_admin', 'credentialing_specialist', 'read_only_auditor'].includes(user.user_type);
      navigate(isAdminRole ? '/admin' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.errors?.non_field_errors?.[0]
        || err.response?.data?.errors?.detail
        || 'Invalid email or password.';
      setServerError(msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-surface-2">
      <div className="hidden lg:flex w-1/2 bg-ink flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-9 h-9 rounded-md bg-accent flex items-center justify-center">
              <span className="text-white font-mono text-[15px] font-medium">Q</span>
            </div>
            <span className="text-white font-sans font-medium text-[15px] tracking-tight">Quad Solutions</span>
          </div>
          <h1 className="text-white font-sans font-light text-[36px] leading-[1.2] mb-4">
            Medical credentialing,<br />
            <span className="font-medium">simplified.</span>
          </h1>
          <p className="text-[rgba(255,255,255,0.5)] font-sans text-[14px] leading-[1.7] max-w-sm">
            A HIPAA-compliant platform built to streamline credentialing for
            healthcare providers, clinics, and credentialing specialists.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Providers', value: '2,400+' },
            { label: 'Applications', value: '18,000+' },
            { label: 'Avg. turnaround', value: '6.2 days' },
            { label: 'Approval rate', value: '94%' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[rgba(255,255,255,0.05)] rounded-[10px] p-4">
              <div className="text-[rgba(255,255,255,0.4)] text-[10px] uppercase tracking-[0.08em] mb-1">{stat.label}</div>
              <div className="text-white font-sans font-medium text-[22px]">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="text-[11px] uppercase tracking-widest text-ink3 mb-2">Provider & Admin Access</div>
            <h2 className="font-sans font-medium text-[24px] text-ink leading-tight">Sign in to your account</h2>
          </div>

          {serverError && (
            <div className="mb-4 px-4 py-3 bg-danger-soft border-[0.5px] border-danger rounded-md text-danger text-[13px]">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <FormGroup label="Email address" error={errors.email?.message}>
              <Input
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email')}
              />
            </FormGroup>

            <FormGroup label="Password" error={errors.password?.message}>
              <Input
                type="password"
                placeholder="Enter your password"
                error={errors.password?.message}
                {...register('password')}
              />
            </FormGroup>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-[13px] text-ink3">
            Don't have an account?{' '}
            <Link to="/register" className="text-accent font-medium hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
