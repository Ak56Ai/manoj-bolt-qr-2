import type { ComponentType, ReactNode } from 'react';

export type TemplateLevel = 'preview' | 'full';

export interface TemplateProfile {
  public_id?: string;
  full_name?: string | null;
  father_name?: string | null;
  headline?: string | null;
  about?: string | null;
  business_name?: string | null;
  website?: string | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  pin_code?: string | null;
  phone?: string | null;
  email?: string | null;
  date_of_birth?: string | null;
  photo_url?: string | null;
}

export interface TemplateSocialLink {
  platform: string;
  handle: string;
}

export interface TemplateEducation {
  level: string;
  institution: string;
  board_or_university?: string | null;
  field_of_study?: string | null;
  year_of_passing?: number | null;
  grade_or_percentage?: string | null;
}

export interface TemplateExperience {
  company: string;
  role: string;
  location?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current: boolean;
  description?: string | null;
  highlights?: string[] | null;
}

export interface TemplateProps {
  profile: TemplateProfile;
  socialLinks: TemplateSocialLink[];
  education: TemplateEducation[];
  experience: TemplateExperience[];
  level: TemplateLevel;
}

export interface TemplateMeta {
  key: string;
  name: string;
  isPremium: boolean;
  price: number;
  description?: string;
}

export interface TemplateDefinition {
  component: ComponentType<TemplateProps>;
  meta: TemplateMeta;
}

export type TemplateRegistry = Record<string, TemplateDefinition>;

export interface TemplatePreviewCard {
  key: string;
  content: ReactNode;
}
