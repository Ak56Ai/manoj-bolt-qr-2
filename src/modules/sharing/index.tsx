import type { Module } from '@/core/types/module';
import { Share2 } from 'lucide-react';
import ShareQrTab from './ShareQrTab';
import SharedProfilePage from './SharedProfilePage';

const sharingModule: Module = {
  id: 'sharing',
  routes: [{ path: '/s/:token', element: <SharedProfilePage /> }],
  dashboardTabs: [
    {
      id: 'sharing',
      label: 'Share QR',
      icon: <Share2 size={15} />,
      component: <ShareQrTab />,
      order: 0,
    },
  ],
};

export default sharingModule;
