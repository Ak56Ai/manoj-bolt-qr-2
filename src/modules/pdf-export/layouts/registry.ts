import type { ComponentType } from 'react';
import type { PdfLayoutProps } from './parts';
import ClassicPdf from './ClassicPdf';
import ModernPdf from './ModernPdf';
import MinimalPdf from './MinimalPdf';

export interface PdfLayoutDefinition {
  component: ComponentType<PdfLayoutProps>;
}

export const pdfLayoutRegistry: Record<string, PdfLayoutDefinition> = {
  classic: { component: ClassicPdf },
  modern: { component: ModernPdf },
  minimal: { component: MinimalPdf },
};

export function resolvePdfLayout(key: string | null | undefined): PdfLayoutDefinition {
  return pdfLayoutRegistry[key ?? ''] ?? pdfLayoutRegistry.classic;
}
