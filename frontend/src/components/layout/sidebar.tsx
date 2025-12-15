'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  Inbox,
  Send,
  Archive,
  Building2,
  Users,
  FolderTree,
  Settings,
  FileArchive,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Naskah Masuk', href: '/documents/inbox', icon: Inbox },
  { name: 'Naskah Keluar', href: '/documents/outbox', icon: Send },
  { name: 'Buat Naskah', href: '/documents/create', icon: FilePlus },
  { name: 'Semua Naskah', href: '/documents', icon: FileText },
  { name: 'Disposisi', href: '/dispositions', icon: Inbox },
  { name: 'Arsip', href: '/archive', icon: Archive },
];

const masterData = [
  { name: 'Organisasi/OPD', href: '/master/organizations', icon: Building2 },
  { name: 'Pengguna', href: '/master/users', icon: Users },
  { name: 'Klasifikasi Arsip', href: '/master/classifications', icon: FolderTree },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const isAdmin = ['SUPER_ADMIN', 'ADMIN_OPD'].includes(user?.role || '');

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <FileArchive className="h-8 w-8 text-primary mr-3" />
        <div>
          <h1 className="font-bold text-lg text-primary">E-Arsip</h1>
          <p className="text-xs text-muted-foreground">Permendagri 1/2023</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-100',
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </div>

        {isAdmin && (
          <>
            <div className="mt-8 mb-2 px-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Master Data
              </p>
            </div>
            <div className="space-y-1">
              {masterData.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-gray-700 hover:bg-gray-100',
                    )}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-muted-foreground">
          <p>{user?.organization?.nama}</p>
          <p>v1.0.0</p>
        </div>
      </div>
    </aside>
  );
}
