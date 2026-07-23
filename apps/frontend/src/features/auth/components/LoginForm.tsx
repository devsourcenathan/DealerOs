import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/features/auth/api/useAuth';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function LoginForm() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login.mutateAsync({ email, password });
      navigate({ to: '/' });
    } catch (err: any) {
      setError(
        err.response?.data?.message || t('auth.login.invalid_credentials'),
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>{t('auth.login.title')}</CardTitle>
            <CardDescription>{t('auth.login.description')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? <div className="text-sm text-destructive">{error}</div> : null}
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.login.email')}</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.login.password')}</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending
                ? t('auth.login.submitting')
                : t('auth.login.submit')}
            </Button>
            <div className="text-sm text-center text-muted-foreground">
              {t('auth.login.no_account')}{' '}
              <button
                type="button"
                onClick={() => navigate({ to: '/register' })}
                className="text-primary hover:underline font-medium"
              >
                {t('auth.login.create_org')}
              </button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
