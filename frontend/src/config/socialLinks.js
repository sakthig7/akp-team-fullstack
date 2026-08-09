import { Facebook, Instagram, Youtube, Twitter, MessageCircle } from 'lucide-react';

// Single source of truth for the club's social links — edit the `url` values
// below and every icon across the site (Footer, Home page) updates together.
// Leave a url as '' to hide that icon entirely.
const socialLinks = [
  { icon: Facebook, url: '', label: 'Facebook' },
  { icon: Instagram, url: '', label: 'Instagram' },
  { icon: Youtube, url: '', label: 'YouTube' },
  { icon: Twitter, url: '', label: 'Twitter / X' },
  { icon: MessageCircle, url: '', label: 'WhatsApp' }
].filter((s) => s.url);

export default socialLinks;
