import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../core/theme';
import { Body, Button, Card, Screen, Title, Toast, Loader } from '../../core/ui';
import { fetchPublicProfile, fetchSharedProfile, levelLabel, socialUrl, type SharedProfile } from './profileData';
import { confirmSaveAnyway, saveContact, shareProfilePdf } from './actions';
import { DbThemeViewer, type DbThemeData } from '../../core/ui/DbThemeViewer';

export type ViewerKind = 'share' | 'public';

// Third-party brand colours stay the same in light and dark mode.
const SOCIAL_BRAND: Record<string, { bg: string; fg: string }> = {
  Instagram: { bg: '#E1306C', fg: '#ffffff' },
  Facebook: { bg: '#1877F2', fg: '#ffffff' },
  'X/Twitter': { bg: '#000000', fg: '#ffffff' },
  LinkedIn: { bg: '#0A66C2', fg: '#ffffff' },
  YouTube: { bg: '#FF0000', fg: '#ffffff' },
  WhatsApp: { bg: '#25D366', fg: '#0d0d0d' },
  Telegram: { bg: '#229ED9', fg: '#ffffff' },
  GitHub: { bg: '#24292F', fg: '#ffffff' },
  Snapchat: { bg: '#FFFC00', fg: '#0d0d0d' },
};

interface ViewerScreenProps {
  kind: ViewerKind;
  value: string;
  onScanAgain: () => void;
  onLoaded?: (profile: SharedProfile) => void;
}

// The biodata is rendered natively from the Supabase RPC result (already
// filtered by share level), so it never depends on the website route loading.
export function ViewerScreen({ kind, value, onScanAgain, onLoaded }: ViewerScreenProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<SharedProfile | null>(null);
  const [themeHtml, setThemeHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [toast, setToast] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setFailed(false);
      try {
        const data = kind === 'share' ? await fetchSharedProfile(value) : await fetchPublicProfile(value);
        if (cancelled) return;
        setProfile(data);
        setThemeHtml(null);
        if (data) onLoadedRef.current?.(data);
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [kind, value, reloadKey]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(''), 2600);
  }, []);

  async function handleSaveContact() {
    if (!profile) return;
    const result = await saveContact(profile);
    if (result === 'saved') {
      showToast('Saved to contacts');
    } else if (result === 'no-phone') {
      showToast('No phone number was shared for this profile');
    } else if (result === 'duplicate') {
      confirmSaveAnyway(async () => {
        const forced = await saveContact(profile, true);
        showToast(forced === 'saved' ? 'Saved to contacts' : 'Could not save the contact');
      });
    } else {
      showToast('Could not save the contact');
    }
  }

  async function handleSharePdf() {
    if (!profile) return;
    showToast('Building PDF…');
    try {
      await shareProfilePdf(profile, themeHtml);
      setToast('');
    } catch {
      showToast('Could not create the PDF');
    }
  }

  function open(url: string) {
    Linking.openURL(url).catch(() => showToast('Could not open that link'));
  }

  if (loading) return <Loader />;

  if (failed && !profile) {
    return (
      <Screen>
        <View testID="viewer-error" style={{ flex: 1, justifyContent: 'center', gap: 14, paddingTop: insets.top }}>
          <Title>Something went wrong</Title>
          <Body>Check your connection and try again.</Body>
          <Button label="Retry" onPress={() => setReloadKey((k) => k + 1)} />
          <Button label="Scan again" variant="ghost" onPress={onScanAgain} />
        </View>
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen>
        <View testID="viewer-expired" style={{ flex: 1, justifyContent: 'center', gap: 14, paddingTop: insets.top }}>
          <Title>This QR has expired or was revoked</Title>
          <Body>The person sharing may have turned this link off.</Body>
          <Button label="Scan again" onPress={onScanAgain} />
        </View>
      </Screen>
    );
  }

  const location = [profile.city, profile.country].filter(Boolean).join(', ');
  const links = profile.social_links
    .map((link) => ({ link, url: socialUrl(link) }))
    .filter((entry): entry is { link: typeof entry.link; url: string } => !!entry.url);

  const dbThemeData: DbThemeData = {
    templateKey: profile.template_key,
    profile: {
      full_name: profile.full_name,
      headline: profile.headline,
      about: profile.about,
      business_name: profile.business_name,
      website: profile.website,
      city: profile.city,
      country: profile.country,
      address: profile.address,
      phone: profile.phone,
      email: profile.email,
      date_of_birth: profile.date_of_birth,
      photo_url: profile.photo_url,
    },
    socialLinks: profile.social_links,
    education: profile.education,
    experience: profile.work_experience,
  };

  const sectionTitle = (label: string) => (
    <Text style={{ color: t.colors.textMuted, fontWeight: '800', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', marginTop: 8 }}>
      {label}
    </Text>
  );

  const linkRow = (label: string, url: string, testID: string) => (
    <Pressable key={testID} testID={testID} accessibilityRole="link" onPress={() => open(url)} style={{ paddingVertical: 6 }}>
      <Text style={{ color: t.colors.text, fontSize: 15, fontWeight: '600', textDecorationLine: 'underline' }}>{label}</Text>
    </Pressable>
  );

  return (
    <View testID="viewer-screen" style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ paddingTop: insets.top + 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: t.colors.border, backgroundColor: t.colors.surface }}>
        <Text testID="viewer-level-badge" style={{ color: t.colors.text, fontWeight: '800', fontSize: 13, textAlign: 'center', letterSpacing: 1, textTransform: 'uppercase' }}>
          {levelLabel(profile.level)}
          {profile.expires_at
            ? ` · valid until ${new Date(profile.expires_at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
            : ''}
        </Text>
      </View>

      {toast ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Toast message={toast} tone="success" />
        </View>
      ) : null}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 8 }}>
        {profile.template_key ? (
          <DbThemeViewer data={dbThemeData} onHtmlReady={setThemeHtml} />
        ) : (
          <>
          <Card style={{ gap: 8 }}>
            {profile.photo_url ? (
              <Image source={{ uri: profile.photo_url }} style={{ width: 88, height: 88, borderRadius: 24 }} />
            ) : null}
          <Text testID="viewer-name" style={{ color: t.colors.text, fontWeight: '800', fontSize: 24 }}>
            {profile.full_name ?? 'BioQR profile'}
          </Text>
          {profile.headline ? <Text style={{ color: t.colors.textMuted, fontSize: 14 }}>{profile.headline}</Text> : null}
          {location ? <Text testID="viewer-location" style={{ color: t.colors.textMuted, fontSize: 14 }}>{location}</Text> : null}
        </Card>

        {profile.phone || profile.email || profile.website || profile.address || profile.date_of_birth ? (
          <>
            {sectionTitle('Contact')}
            <Card style={{ gap: 2 }}>
              {profile.phone ? linkRow(profile.phone, `tel:${profile.phone}`, 'viewer-phone') : null}
              {profile.email ? linkRow(profile.email, `mailto:${profile.email}`, 'viewer-email') : null}
              {profile.website
                ? linkRow(profile.website, profile.website.startsWith('http') ? profile.website : `https://${profile.website}`, 'viewer-website')
                : null}
              {profile.address ? <Text style={{ color: t.colors.text, fontSize: 14, paddingVertical: 4 }}>{profile.address}</Text> : null}
              {profile.date_of_birth ? (
                <Text style={{ color: t.colors.textMuted, fontSize: 14, paddingVertical: 4 }}>Born {profile.date_of_birth}</Text>
              ) : null}
            </Card>
          </>
        ) : null}

        {links.length > 0 ? (
          <>
            {sectionTitle('Social media')}
            <View style={{ gap: 8 }}>
              {links.map(({ link, url }, index) => {
                const brand = SOCIAL_BRAND[link.platform] ?? { bg: t.colors.text, fg: t.colors.background };
                return (
                  <Pressable
                    key={`${link.platform}-${index}`}
                    testID={`viewer-follow-${index}`}
                    accessibilityRole="link"
                    accessibilityLabel={`Follow on ${link.platform}`}
                    onPress={() => open(url)}
                    style={({ pressed }) => ({
                      backgroundColor: brand.bg,
                      borderRadius: 999,
                      minHeight: 52,
                      paddingHorizontal: 20,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: pressed ? 0.85 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    })}
                  >
                    <Text style={{ color: brand.fg, fontWeight: '800', fontSize: 15 }}>
                      {link.platform === 'WhatsApp' ? 'Chat on WhatsApp' : `Follow on ${link.platform}`}
                    </Text>
                    <Text style={{ color: brand.fg, fontSize: 13, fontWeight: '600', opacity: 0.85, flexShrink: 1, marginLeft: 12 }} numberOfLines={1}>
                      @{link.handle.replace(/^@/, '')}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        {profile.about ? (
          <>
            {sectionTitle('About me')}
            <Card>
              <Text testID="viewer-about" style={{ color: t.colors.text, fontSize: 14, lineHeight: 21 }}>{profile.about}</Text>
            </Card>
          </>
        ) : null}

        {profile.work_experience.length > 0 ? (
          <>
            {sectionTitle('Work experience')}
            <Card style={{ gap: 12 }}>
              {profile.work_experience.map((item, index) => (
                <View key={`${item.company}-${index}`} style={{ gap: 2 }}>
                  <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 14 }}>{item.role}</Text>
                  <Text style={{ color: t.colors.textMuted, fontSize: 13 }}>
                    {item.company}
                    {item.location ? ` · ${item.location}` : ''}
                  </Text>
                  {item.start_date ? (
                    <Text style={{ color: t.colors.textMuted, fontSize: 12 }}>
                      {item.start_date}
                      {item.is_current ? ' – present' : item.end_date ? ` – ${item.end_date}` : ''}
                    </Text>
                  ) : null}
                  {item.description ? <Text style={{ color: t.colors.text, fontSize: 13 }}>{item.description}</Text> : null}
                </View>
              ))}
            </Card>
          </>
        ) : null}

        {profile.education.length > 0 ? (
          <>
            {sectionTitle('Education')}
            <Card style={{ gap: 12 }}>
              {profile.education.map((item, index) => (
                <View key={`${item.institution}-${index}`} style={{ gap: 2 }}>
                  <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 14 }}>{item.level}</Text>
                  <Text style={{ color: t.colors.textMuted, fontSize: 13 }}>
                    {item.institution}
                    {item.field_of_study ? ` · ${item.field_of_study}` : ''}
                  </Text>
                  {item.year_of_passing || item.grade_or_percentage ? (
                    <Text style={{ color: t.colors.textMuted, fontSize: 12 }}>
                      {[item.year_of_passing, item.grade_or_percentage].filter(Boolean).join(' · ')}
                    </Text>
                  ) : null}
                </View>
              ))}
            </Card>
          </>
        ) : null}
          </>
        )}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          padding: 12,
          paddingBottom: insets.bottom + 12,
          borderTopWidth: 1,
          borderTopColor: t.colors.border,
          backgroundColor: t.colors.surface,
        }}
      >
        <View style={{ flex: 1 }}>
          <Button label="Save Contact" variant="primary" onPress={handleSaveContact} style={{ minHeight: 50 }} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Share PDF" variant="dark" onPress={handleSharePdf} style={{ minHeight: 50 }} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Scan another" variant="ghost" onPress={onScanAgain} style={{ minHeight: 50 }} />
        </View>
      </View>
    </View>
  );
}
