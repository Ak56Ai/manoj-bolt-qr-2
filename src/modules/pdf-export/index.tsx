import type { Module } from '@/core/types/module';
import { FileText } from 'lucide-react';
import DownloadPdfButton from './DownloadPdfButton';
import ResumePdfTab from './ResumePdfTab';

const pdfExportModule: Module = {
  id: 'pdf-export',
  routes: [],
  dashboardTabs: [
    {
      id: 'resume-pdf',
      label: 'Resume PDF',
      icon: <FileText size={15} />,
      component: <ResumePdfTab />,
      order: 7,
    },
  ],
  viewerActions: [
    {
      id: 'download-pdf',
      matches: () => true,
      component: (data) => <DownloadPdfButton data={data as never} />,
    },
  ],
};

export default pdfExportModule;
