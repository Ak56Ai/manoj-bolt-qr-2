import type { Module } from '@/core/types/module';
import { User } from 'lucide-react';
import ProfileTab from './ProfileTab';

const profileModule: Module = {
  id: 'profile',
  routes: [],
  dashboardTabs: [
    {
      id: 'profile',
      label: 'Basic Info',
      icon: <User size={15} />,
      component: <ProfileTab />,
      order: 1,
    },
  ],
};

export default profileModule;
