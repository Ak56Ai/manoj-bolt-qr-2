import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { PdfLayoutProps } from './parts';
import { ContactRow, EducationList, ExperienceList, PdfFooter, PdfSection, SocialLinksRow, buildSharedStyles } from './parts';
import { truncate } from './shared';

const theme: PdfLayoutProps['theme'] = {
  accent: '#111111',
  headerBg: '#ffffff',
  headerText: '#111111',
  bodyText: '#111111',
  mutedText: '#888888',
  divider: '#eeeeee',
  sectionTitleSize: 9,
  nameSize: 20,
};

const styles = StyleSheet.create({
  ...buildSharedStyles(theme),
  header: { padding: 36, paddingBottom: 8 },
  name: { fontFamily: 'Inter', fontWeight: 700, fontSize: theme.nameSize, color: theme.headerText, letterSpacing: 0.5 },
  headline: { fontSize: 10, color: theme.mutedText, marginTop: 4 },
  rule: { borderBottomWidth: 0.5, borderBottomColor: theme.divider, marginHorizontal: 36 },
});

export default function MinimalPdfLayout({ profile, socialLinks, education, experience }: PdfLayoutProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          <Text style={styles.name}>{(profile.full_name || 'Your name').toUpperCase()}</Text>
          {profile.headline ? <Text style={styles.headline}>{profile.headline}</Text> : null}
        </View>
        <View style={styles.rule} />

        <PdfSection title="Contact" styles={styles}>
          <ContactRow profile={profile} styles={styles} />
          <SocialLinksRow socialLinks={socialLinks} styles={styles} />
        </PdfSection>

        {profile.about ? (
          <PdfSection title="About" styles={styles}>
            <Text style={styles.itemDescription}>{truncate(profile.about)}</Text>
          </PdfSection>
        ) : null}

        {experience.length > 0 ? (
          <PdfSection title="Experience" styles={styles}>
            <ExperienceList experience={experience} styles={styles} />
          </PdfSection>
        ) : null}

        {education.length > 0 ? (
          <PdfSection title="Education" styles={styles}>
            <EducationList education={education} styles={styles} />
          </PdfSection>
        ) : null}

        <PdfFooter styles={styles} />
      </Page>
    </Document>
  );
}
