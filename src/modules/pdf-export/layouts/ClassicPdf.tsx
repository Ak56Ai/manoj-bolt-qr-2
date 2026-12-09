import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import type { PdfLayoutProps } from './parts';
import { EducationList, ExperienceList, PdfFooter, PdfSection, SocialLinksRow } from './parts';

const theme: PdfLayoutProps['theme'] = {
  accent: '#f2d100',
  headerBg: '#202020',
  headerText: '#202020',
  bodyText: '#202020',
  mutedText: '#666666',
  divider: '#dddddd',
  sectionTitleSize: 14,
  nameSize: 28,
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#ffffff',
    fontFamily: 'Inter',
    fontSize: 9.5,
    color: theme.bodyText,
    paddingBottom: 36,
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 166,
    padding: 22,
    paddingTop: 28,
    backgroundColor: theme.headerBg,
    color: '#ffffff',
  },
  photo: { width: 112, height: 112, borderRadius: 56, objectFit: 'cover', alignSelf: 'center' },
  initials: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#3b3b3b',
    color: theme.accent,
    fontFamily: 'Inter',
    fontWeight: 700,
    fontSize: 38,
    textAlign: 'center',
    paddingTop: 34,
    alignSelf: 'center',
  },
  sidebarSection: { marginTop: 28 },
  sidebarTitle: {
    color: '#ffffff',
    fontFamily: 'Inter',
    fontWeight: 400,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#666666',
  },
  sidebarBody: { color: '#cfcfcf', fontSize: 8.5, lineHeight: 1.45, marginTop: 8 },
  sidebarContactRow: { flexDirection: 'column', gap: 5, marginTop: 8 },
  sidebarContactItem: { color: '#cfcfcf', fontSize: 8.2, textDecoration: 'none' },
  main: { marginLeft: 166, padding: 28, paddingBottom: 44 },
  header: { borderBottomWidth: 3, borderBottomColor: theme.accent, paddingBottom: 15 },
  name: { fontFamily: 'Inter', fontWeight: 700, fontSize: theme.nameSize, color: theme.bodyText, textTransform: 'uppercase', letterSpacing: 0.6 },
  headline: { fontSize: 9.5, color: '#666666', marginTop: 7, textTransform: 'uppercase', letterSpacing: 1.1 },
  section: { marginTop: 22, paddingHorizontal: 0 },
  sectionTitle: { fontFamily: 'Inter', fontWeight: 400, fontSize: theme.sectionTitleSize, letterSpacing: 2.2, textTransform: 'uppercase', color: theme.bodyText, marginBottom: 10 },
  itemRow: { marginBottom: 15, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: theme.accent },
  itemTitle: { fontFamily: 'Inter', fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.45 },
  itemSub: { color: '#666666', marginTop: 3, fontSize: 9.5 },
  itemMeta: { color: '#777777', fontSize: 8, marginTop: 3 },
  itemDescription: { marginTop: 5, lineHeight: 1.45, color: '#555555' },
  footer: { position: 'absolute', bottom: 16, left: 166, right: 22, textAlign: 'right', fontSize: 7.5, color: '#888888', letterSpacing: 0.4 },
});

export default function ClassicPdfLayout({ profile, socialLinks, education, experience }: PdfLayoutProps) {
  const initial = profile.full_name?.charAt(0).toUpperCase() || 'B';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.sidebar} fixed>
          {profile.photoUrl ? <Image style={styles.photo} src={profile.photoUrl} /> : <Text style={styles.initials}>{initial}</Text>}
          {profile.about ? <View style={styles.sidebarSection}><Text style={styles.sidebarTitle}>About me</Text><Text style={styles.sidebarBody}>{profile.about}</Text></View> : null}
          {(profile.phone || profile.email || profile.website || profile.city || profile.country) ? (
            <View style={styles.sidebarSection}>
              <Text style={styles.sidebarTitle}>Contact</Text>
              <View style={styles.sidebarContactRow}>
                {profile.phone ? <Text style={styles.sidebarContactItem}>{profile.phone}</Text> : null}
                {profile.email ? <Text style={styles.sidebarContactItem}>{profile.email}</Text> : null}
                {profile.website ? <Text style={styles.sidebarContactItem}>{profile.website.replace(/^https?:\/\//, '')}</Text> : null}
                {profile.city || profile.country ? <Text style={styles.sidebarContactItem}>{[profile.city, profile.country].filter(Boolean).join(', ')}</Text> : null}
              </View>
            </View>
          ) : null}
          {socialLinks.length > 0 ? <View style={styles.sidebarSection}><Text style={styles.sidebarTitle}>Links</Text><SocialLinksRow socialLinks={socialLinks} styles={{ contactRow: styles.sidebarContactRow, contactItem: styles.sidebarContactItem }} /></View> : null}
        </View>

        <View style={styles.main}>
          <View style={styles.header}>
            <Text style={styles.name}>{profile.full_name || 'Your name'}</Text>
            {profile.father_name ? <Text style={{ fontSize: 8, color: '#666666', marginTop: 5, textTransform: 'uppercase', letterSpacing: 1 }}>Father's name: {profile.father_name}</Text> : null}
            {profile.headline ? <Text style={styles.headline}>{profile.headline}</Text> : null}
          </View>
          {experience.length > 0 ? <PdfSection title="Experience" styles={styles}><ExperienceList experience={experience} styles={styles} /></PdfSection> : null}
          {education.length > 0 ? <PdfSection title="Education" styles={styles}><EducationList education={education} styles={styles} /></PdfSection> : null}
        </View>
        <PdfFooter styles={styles} />
      </Page>
    </Document>
  );
}
