import authModule from '@/modules/auth';
import marketingModule from '@/modules/marketing';
import profileModule from '@/modules/profile';
import socialLinksModule from '@/modules/social-links';
import educationModule from '@/modules/education';
import workExperienceModule from '@/modules/work-experience';
import templatesModule from '@/modules/templates';
import publicProfileModule from '@/modules/public-profile';
import sharingModule from '@/modules/sharing';
import pdfExportModule from '@/modules/pdf-export';
import type { Module } from '@/core/types/module';
import { templateRegistry } from '@/modules/templates/registry';

export { templateRegistry };

export const moduleRegistry: Module[] = [
  marketingModule,
  authModule,
  sharingModule,
  profileModule,
  socialLinksModule,
  educationModule,
  workExperienceModule,
  templatesModule,
  publicProfileModule,
  pdfExportModule,
];
