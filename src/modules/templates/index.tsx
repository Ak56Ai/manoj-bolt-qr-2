import type { Module } from '@/core/types/module';
import { Palette } from 'lucide-react';
import TemplateCatalog from './TemplateCatalog';

const templatesModule: Module = {
  id: 'templates',
  routes: [{ path: '/templates', element: <TemplateCatalog /> }],
  dashboardTabs: [
    {
      id: 'templates',
      label: 'Templates',
      icon: <Palette size={15} />,
      component: <TemplateCatalog />,
      order: 5,
    },
  ],
};

export default templatesModule;
