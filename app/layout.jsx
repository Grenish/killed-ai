import './globals.css';

export const metadata = {
  title: 'Killed AI — A memorial for machines',
  description: 'An independent archive of AI models and products that went offline, and those with a final date on the calendar.',
  applicationName: 'Killed AI',
  openGraph: { title: 'Killed AI — A memorial for machines', description: 'The models went offline. The record stays.', type: 'website' },
};
export const viewport = { themeColor: '#151310' };

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
