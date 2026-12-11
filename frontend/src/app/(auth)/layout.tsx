import { GuestGuard } from '@/components/auth/auth-guards';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <GuestGuard>
      <main className="flex min-h-dvh items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </GuestGuard>
  );
}
