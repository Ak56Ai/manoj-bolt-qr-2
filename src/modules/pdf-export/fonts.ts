import { Font } from '@react-pdf/renderer';

const InterRegular = 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2';
const InterBold = 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hiA.woff2';

let registered = false;

export function registerPdfFont() {
  if (registered) return;
  Font.register({
    family: 'Inter',
    fonts: [
      { src: InterRegular, fontWeight: 400 },
      { src: InterBold, fontWeight: 700 },
    ],
  });
  registered = true;
}
