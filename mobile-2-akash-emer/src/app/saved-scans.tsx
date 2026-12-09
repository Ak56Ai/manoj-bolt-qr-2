import { useRouter } from 'expo-router';
import { SavedScansScreen } from '../modules/scan-qr';

export default function SavedScansPage() {
  const router = useRouter();
  return (
    <SavedScansScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
      onOpen={(scan) => router.push({ pathname: '/scan-qr', params: { reopen: scan.link } })}
    />
  );
}
