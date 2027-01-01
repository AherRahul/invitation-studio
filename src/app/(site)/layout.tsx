import { Footer, Header } from '@/features/site/Header';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><Header />{children}<Footer /></>;
}
