import {
  Facebook,
  Github,
  Globe,
  Ghost,
  Instagram,
  Linkedin,
  MessageCircle,
  Send,
  Twitter,
  Youtube,
  type LucideIcon,
} from 'lucide-react';

export type SocialPlatform =
  | 'Instagram'
  | 'Facebook'
  | 'X/Twitter'
  | 'LinkedIn'
  | 'YouTube'
  | 'WhatsApp'
  | 'Telegram'
  | 'GitHub'
  | 'Snapchat'
  | 'Website'
  | 'Other';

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

export const socialIconMap: Record<SocialPlatform, LucideIcon> = {
  Instagram,
  Facebook,
  'X/Twitter': Twitter,
  LinkedIn: Linkedin,
  YouTube: Youtube,
  WhatsApp: MessageCircle,
  Telegram: Send,
  GitHub: Github,
  Snapchat: Ghost,
  Website: Globe,
  Other: Globe,
};
