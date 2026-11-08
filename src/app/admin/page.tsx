import { Metadata } from 'next';
import { AdminDashboardPage } from '@/views/AdminDashboardPage';

export const metadata: Metadata = {
  title: 'Admin Dashboard | iMart Devices Store Management',
  description: 'Manage store devices, upload phones, update prices, toggle sold out statuses, and moderate customer reviews.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboardPage />;
}
