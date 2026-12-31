import React from 'react';
import type { Metadata } from 'next';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin CMS Dashboard | Phạm Minh Hiếu',
  description: 'Trang quản trị nội dung song ngữ trên Supabase.',
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
