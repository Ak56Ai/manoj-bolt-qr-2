import type { SocialPlatform } from '@/core/utils/social';

export function buildUrl(platform: SocialPlatform, handle: string): string {
  const value = handle.trim().replace(/^@/, '');
  if (!value) return '';

  const urls: Record<SocialPlatform, string> = {
    Instagram: `https://instagram.com/${value}`,
    Facebook: `https://facebook.com/${value}`,
    'X/Twitter': `https://x.com/${value}`,
    LinkedIn: `https://linkedin.com/in/${value}`,
    YouTube: `https://youtube.com/@${value}`,
    WhatsApp: `https://wa.me/${value.replace(/\D/g, '')}`,
    Telegram: `https://t.me/${value}`,
    GitHub: `https://github.com/${value}`,
    Snapchat: `https://snapchat.com/add/${value}`,
    Website: value.startsWith('http') ? value : `https://${value}`,
    Other: value.startsWith('http') ? value : `https://${value}`,
  };

  return urls[platform];
}
