import { useLocalSearchParams, useRouter } from 'expo-router';
import { ViewerScreen } from '../modules/viewer';
import type { SharedProfile } from '../modules/viewer';
import { config } from '../core/config';
import { addRecentScan } from '../modules/scan-qr/recentScans';
import { logShareView } from '../modules/show-qr/insights';

export default function ViewerPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ kind?: string; value?: string }>();
  const kind = params.kind === 'public' ? 'public' : 'share';
  const value = params.value ?? '';

  return (
    <ViewerScreen
      kind={kind}
      value={value}
      onScanAgain={() => router.replace('/scan-qr')}
      onLoaded={(profile: SharedProfile) => {
        if (!value) return;
        if (kind === 'share') logShareView(value);
        addRecentScan({
          name: profile.full_name ?? '',
          headline: profile.headline,
          level: profile.level,
          phone: profile.phone,
          city: [profile.city, profile.country].filter(Boolean).join(', ') || null,
          scannedAt: new Date().toISOString(),
          link: `${config.webUrl}${kind === 'share' ? `/s/${value}` : `/p/${value}`}`,
        });
      }}
    />
  );
}
