import { useRouter } from 'expo-router';
import { TemplatesScreen } from '../modules/templates/TemplatesScreen';

export default function TemplatesPage() {
  const router = useRouter();
  return <TemplatesScreen onBack={() => router.back()} />;
}
