// Contact details and social accounts shown around the site (hero button,
// footer). Leave a value empty ('') and it simply won't be displayed.

// WhatsApp / phone: international format with no "+" or spaces.
export const WHATSAPP_NUMBER = '2349068226093';
export const PHONE_DISPLAY = '0906 822 6093';
export const EMAIL = 'tronixxware01@gmail.com';

// Paste the full profile link for each account you have.
export const SOCIALS = [
  { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@tronixxware' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/tronixxware' },
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/tronixxware' },
  { id: 'x', label: 'X', url: '' },
  { id: 'youtube', label: 'YouTube', url: '' },
  { id: 'linkedin', label: 'LinkedIn', url: '' },
];

export function whatsappLink(message) {
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${WHATSAPP_NUMBER}${text}`;
}

// LogBase, the inventory app Tronixxware built.
export const LOGBASE = {
  site: 'https://mylogbase.com',
  appStore: 'https://apps.apple.com/ng/app/logbase/id6835763613',
  playStore: 'https://play.google.com/store/apps/details?id=com.mylogbase.app',
};
