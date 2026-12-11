import { AuthGuard } from '@/components/auth/auth-guards';
import { AppHeader } from '@/components/layout/app-header';

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthGuard>
      <AppHeader />
      {children}
    </AuthGuard>
  );
}
