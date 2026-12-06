import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import type { PdfLayoutProps } from './parts';
import { ContactRow, EducationList, ExperienceList, PdfFooter, PdfSection, SocialLinksRow, buildSharedStyles } from './parts';
import { truncate } from './shared';

const theme: PdfLayoutProps['theme'] = {
  accent: '#4d7c0f',
  headerBg: '#ffffff',
  headerText: '#111111',
  bodyText: '#111111',
  mutedText: '#666666',
  divider: '#e5e5e5',
  sectionTitleSize: 10,
  nameSize: 24,
};

const styles = StyleSheet.create({
  ...buildSharedStyles(theme),
  header: {
    padding: 32,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    borderBottomWidth: 2,
    borderBottomColor: '#c9f03d',
  },
  photo: { width: 72, height: 72, borderRadius: 36 },
  initials: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#c9f03d',
    color: '#0d0d0d',
    fontFamily: 'Inter',
    fontWeight: 700,
    fontSize: 28,
    textAlign: 'center',
    paddingTop: 18,
  },
  name: { fontFamily: 'Inter', fontWeight: 700, fontSize: theme.nameSize, color: theme.headerText },
  headline: { fontSize: 10.5, color: theme.mutedText, marginTop: 3 },
});

export default function ModernPdfLayout({ profile, socialLinks, education, experience }: PdfLayoutProps) {
  const initial = profile.full_name?.charAt(0).toUpperCase() || 'B';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          {profile.photoUrl ? (
            <Image style={styles.photo} src={profile.photoUrl} />
          ) : (
            <Text style={styles.initials}>{initial}</Text>
          )}
          <View>
            <Text style={styles.name}>{profile.full_name || 'Your name'}</Text>
            {profile.headline ? <Text style={styles.headline}>{profile.headline}</Text> : null}
          </View>
        </View>

        {profile.about ? (
          <PdfSection title="About" styles={styles}>
            <Text style={styles.itemDescription}>{truncate(profile.about)}</Text>
          </PdfSection>
        ) : null}

        <PdfSection title="Contact" styles={styles}>
          <ContactRow profile={profile} styles={styles} />
          <SocialLinksRow socialLinks={socialLinks} styles={styles} />
        </PdfSection>

        {experience.length > 0 ? (
          <PdfSection title="Work experience" styles={styles}>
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
