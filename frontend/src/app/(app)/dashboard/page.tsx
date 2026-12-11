import { DashboardView } from '@/components/dashboard/dashboard-view';
import { parsePageParam } from '@/lib/pagination';

interface DashboardPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  return <DashboardView page={parsePageParam(params.page)} />;
}
