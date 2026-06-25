import "./globals.css";

export const metadata = {
  title: "Cheat Stories",
  description: "Cheat Stories app description",
};

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
