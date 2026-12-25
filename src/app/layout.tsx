import "./globals.css";

/** The real document, with its language and direction, is rendered in app/[locale]/layout.tsx. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
