import type { ReactElement } from 'react';
import type { TemplateEducation, TemplateExperience, TemplateSocialLink } from '@/core/types/template';
import { compressImageToJpeg } from '@/core/utils/imageCompress';

export interface PdfGenerationInput {
  layoutKey: string | null | undefined;
  profile: {
    full_name?: string | null;
    father_name?: string | null;
    headline?: string | null;
    about?: string | null;
    business_name?: string | null;
    website?: string | null;
    city?: string | null;
    country?: string | null;
    pin_code?: string | null;
    phone?: string | null;
    email?: string | null;
    photo_url?: string | null;
  };
  socialLinks: TemplateSocialLink[];
  education: TemplateEducation[];
  experience: TemplateExperience[];
}

export interface PdfGenerationResult {
  blob: Blob;
  fileName: string;
  sizeKb: number;
}

export async function generateResumePdf(input: PdfGenerationInput): Promise<PdfGenerationResult> {
  const [{ resolvePdfLayout }, { registerPdfFont }, { fileNameFor }, renderer] = await Promise.all([
    import('./layouts/registry'),
    import('./fonts'),
    import('./layouts/shared'),
    import('@react-pdf/renderer'),
  ]);

  registerPdfFont();
  const { component: Layout } = resolvePdfLayout(input.layoutKey);

  let photoUrl: string | null = null;
  if (input.profile.photo_url) {
    photoUrl = await compressImageToJpeg(input.profile.photo_url, { size: 150, quality: 0.7 });
  }

  const sortedExperience = [...input.experience].sort((a, b) =>
    (b.start_date ?? '').localeCompare(a.start_date ?? ''),
  );
  const sortedEducation = [...input.education].sort(
    (a, b) => (b.year_of_passing ?? 0) - (a.year_of_passing ?? 0),
  );

  const element: ReactElement = (
    <Layout
      profile={{ ...input.profile, photoUrl }}
      socialLinks={input.socialLinks}
      education={sortedEducation}
      experience={sortedExperience}
      theme={{} as never}
    />
  );

  const blob = await renderer.pdf(element).toBlob();
  const fileName = fileNameFor(input.profile.full_name);
  return { blob, fileName, sizeKb: Math.round(blob.size / 1024) };
}
