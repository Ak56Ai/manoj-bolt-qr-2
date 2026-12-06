import type { Module } from '@/core/types/module';
import { Briefcase } from 'lucide-react';
import WorkExperienceTab from './WorkExperienceTab';

const workExperienceModule: Module = {
  id: 'work-experience',
  routes: [],
  dashboardTabs: [
    {
      id: 'work-experience',
      label: 'Work Experience',
      icon: <Briefcase size={15} />,
      component: <WorkExperienceTab />,
      order: 4,
    },
  ],
};

export default workExperienceModule;
