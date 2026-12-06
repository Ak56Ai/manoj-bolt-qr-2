import type { Module } from '@/core/types/module';
import { Palette } from 'lucide-react';
import TemplatePicker from './TemplatePicker';

const templatesModule: Module = {
  id: 'templates',
  routes: [],
  dashboardTabs: [
    {
      id: 'templates',
      label: 'Template',
      icon: <Palette size={15} />,
      component: <TemplatePicker />,
      order: 5,
    },
  ],
};

export default templatesModule;
