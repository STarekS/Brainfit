import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cap Exécutif — Six Bricks & ScratchJr',
  description: 'Planificateur pédagogique sur 12 semaines pour la classe préparatoire.',
  metadataBase: new URL('https://cap-executif-six-bricks.stareks.chatgpt.site'),
  openGraph: {
    title: 'Cap Exécutif — Six Bricks & ScratchJr',
    description: '72 activités planifiées pour exercer les fonctions exécutives au CP.',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Cap Exécutif — Six Bricks × ScratchJr' }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
