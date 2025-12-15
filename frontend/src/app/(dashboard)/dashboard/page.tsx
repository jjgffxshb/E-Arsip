'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { documentsApi, dispositionsApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import {
  FileText,
  FileCheck,
  FileClock,
  FileArchive,
  AlertTriangle,
  Inbox,
  Send,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: docStats } = useQuery({
    queryKey: ['document-statistics'],
    queryFn: () => documentsApi.getStatistics(),
  });

  const { data: dispStats } = useQuery({
    queryKey: ['disposition-statistics'],
    queryFn: () => dispositionsApi.getStatistics(),
  });

  const statsCards = [
    {
      title: 'Total Naskah',
      value: docStats?.total || 0,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Draft',
      value: docStats?.byStatus?.find((s: any) => s.status === 'DRAFT')?.count || 0,
      icon: FileClock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      title: 'Terkirim',
      value: docStats?.byStatus?.find((s: any) => s.status === 'TERKIRIM')?.count || 0,
      icon: Send,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Arsip',
      value: docStats?.byStatus?.find((s: any) => s.status === 'ARSIP')?.count || 0,
      icon: FileArchive,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const dispCards = [
    {
      title: 'Disposisi Masuk',
      value: dispStats?.unread || 0,
      icon: Inbox,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      alert: (dispStats?.unread || 0) > 0,
    },
    {
      title: 'Sedang Diproses',
      value: dispStats?.inProgress || 0,
      icon: FileClock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Selesai',
      value: dispStats?.completed || 0,
      icon: FileCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Terlambat',
      value: dispStats?.overdue || 0,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      alert: (dispStats?.overdue || 0) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Selamat datang, {user?.nama} - {user?.jabatan}
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Statistik Naskah Dinas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="flex items-center p-6">
                <div className={`${stat.bgColor} p-3 rounded-lg mr-4`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Disposisi Saya</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {dispCards.map((stat) => (
            <Card key={stat.title} className={stat.alert ? 'border-red-200' : ''}>
              <CardContent className="flex items-center p-6">
                <div className={`${stat.bgColor} p-3 rounded-lg mr-4`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                {stat.alert && (
                  <span className="ml-auto flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Naskah Berdasarkan Jenis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {docStats?.byJenis?.slice(0, 5).map((item: any) => (
                <div key={item.jenis} className="flex justify-between items-center">
                  <span className="text-sm">{item.jenis.replace(/_/g, ' ')}</span>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informasi Pengguna</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">NIP</span>
                <span className="font-medium">{user?.nip}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Role</span>
                <span className="font-medium">{user?.role?.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">OPD</span>
                <span className="font-medium">{user?.organization?.nama}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
