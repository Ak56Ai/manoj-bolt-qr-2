import type { Module } from '@/core/types/module';
import { Palette, Store } from 'lucide-react';
import TemplatePicker from './TemplatePicker';
import TemplateCatalog from './TemplateCatalog';

const templatesModule: Module = {
  id: 'templates',
  routes: [{ path: '/templates', element: <TemplateCatalog /> }],
  dashboardTabs: [
    {
      id: 'templates',
      label: 'Template',
      icon: <Palette size={15} />,
      component: <TemplatePicker />,
      order: 5,
    },
    {
      id: 'catalog',
      label: 'Catalog',
      icon: <Store size={15} />,
      component: <TemplateCatalog />,
      order: 6,
    },
  ],
};

export default templatesModule;
