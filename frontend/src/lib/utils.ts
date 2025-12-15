import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    ...options,
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-800',
    MENUNGGU_PARAF: 'bg-yellow-100 text-yellow-800',
    MENUNGGU_TANDA_TANGAN: 'bg-orange-100 text-orange-800',
    MENUNGGU_PENOMORAN: 'bg-blue-100 text-blue-800',
    TERKIRIM: 'bg-green-100 text-green-800',
    DITERIMA: 'bg-green-100 text-green-800',
    DISPOSISI: 'bg-purple-100 text-purple-800',
    PROSES: 'bg-blue-100 text-blue-800',
    SELESAI: 'bg-green-100 text-green-800',
    ARSIP: 'bg-gray-100 text-gray-800',
    BELUM_DIBACA: 'bg-red-100 text-red-800',
    SUDAH_DIBACA: 'bg-yellow-100 text-yellow-800',
    DIPROSES: 'bg-blue-100 text-blue-800',
    DITERUSKAN: 'bg-purple-100 text-purple-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    DRAFT: 'Draft',
    MENUNGGU_PARAF: 'Menunggu Paraf',
    MENUNGGU_TANDA_TANGAN: 'Menunggu TTE',
    MENUNGGU_PENOMORAN: 'Menunggu Nomor',
    TERKIRIM: 'Terkirim',
    DITERIMA: 'Diterima',
    DISPOSISI: 'Disposisi',
    PROSES: 'Diproses',
    SELESAI: 'Selesai',
    ARSIP: 'Diarsipkan',
    BELUM_DIBACA: 'Belum Dibaca',
    SUDAH_DIBACA: 'Sudah Dibaca',
    DIPROSES: 'Diproses',
    DITERUSKAN: 'Diteruskan',
  };
  return labels[status] || status;
}

export function getUrgencyColor(urgency: string) {
  const colors: Record<string, string> = {
    BIASA: 'bg-gray-100 text-gray-800',
    SEGERA: 'bg-yellow-100 text-yellow-800',
    SANGAT_SEGERA: 'bg-red-100 text-red-800',
  };
  return colors[urgency] || 'bg-gray-100 text-gray-800';
}

export function getSecurityColor(security: string) {
  const colors: Record<string, string> = {
    BIASA: 'bg-green-100 text-green-800',
    TERBATAS: 'bg-yellow-100 text-yellow-800',
    RAHASIA: 'bg-orange-100 text-orange-800',
    SANGAT_RAHASIA: 'bg-red-100 text-red-800',
  };
  return colors[security] || 'bg-gray-100 text-gray-800';
}
