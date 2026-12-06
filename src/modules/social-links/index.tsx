import type { Module } from '@/core/types/module';
import { Link2 } from 'lucide-react';
import SocialLinksTab from './SocialLinksTab';

const socialLinksModule: Module = {
  id: 'social-links',
  routes: [],
  dashboardTabs: [
    {
      id: 'social-links',
      label: 'Social Links',
      icon: <Link2 size={15} />,
      component: <SocialLinksTab />,
      order: 2,
    },
  ],
};

export default socialLinksModule;
