export interface Profile {
  id: string;
  user_id: string;
  public_id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  photo_url: string | null;
  headline: string | null;
  about: string | null;
  business_name: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  date_of_birth: string | null;
  template_id: string | null;
  visibility: {
    phone: boolean;
    email: boolean;
    address: boolean;
    date_of_birth: boolean;
    education: boolean;
    experience: boolean;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  user_id: string;
  platform: string;
  handle: string;
  visible: boolean;
  sort_order: number;
}

export interface Education {
  id: string;
  user_id: string;
  level: '10th' | '12th' | 'Diploma' | 'Graduation' | 'Post-Graduation' | 'PhD' | 'Other';
  institution: string;
  board_or_university: string | null;
  field_of_study: string | null;
  year_of_passing: number | null;
  grade_or_percentage: string | null;
  sort_order: number;
}

export interface WorkExperience {
  id: string;
  user_id: string;
  company: string;
  role: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  sort_order: number;
}

export interface Template {
  id: string;
  key: string;
  name: string;
  description: string | null;
  preview_image_url: string | null;
  is_premium: boolean;
  price: number;
  is_active: boolean;
}
