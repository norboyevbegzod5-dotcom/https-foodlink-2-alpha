import { requireRole } from '@/lib/auth/helpers';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(['super_admin']);

  return (
    <div className="flex min-h-screen">
      <AdminSidebar userEmail={profile.email} />
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}
