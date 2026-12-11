import { GuestGuard } from '@/components/auth/auth-guards';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <GuestGuard>
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-8">
        <div className="pointer-events-none absolute left-6 right-6 top-8 border-t border-[#b99542]/20" />
        <div className="pointer-events-none absolute bottom-8 left-6 right-6 border-t border-[#b99542]/20" />
        <div className="w-full max-w-md">{children}</div>
      </main>
    </GuestGuard>
  );
}
