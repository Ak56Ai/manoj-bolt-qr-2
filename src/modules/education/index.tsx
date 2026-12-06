import type { Module } from '@/core/types/module';
import { GraduationCap } from 'lucide-react';
import EducationTab from './EducationTab';

const educationModule: Module = {
  id: 'education',
  routes: [],
  dashboardTabs: [
    {
      id: 'education',
      label: 'Education',
      icon: <GraduationCap size={15} />,
      component: <EducationTab />,
      order: 3,
    },
  ],
};

export default educationModule;
