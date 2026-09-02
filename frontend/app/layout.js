import './globals.css';
import '../src/page-styles/Auth.css';
import '../src/page-styles/Home.css';
import '../src/page-styles/Profile.css';
import '../src/page-styles/Search.css';
import '../src/page-styles/Stories.css';
import { AuthProvider } from '../src/context/AuthContext';

export const metadata = {
  title: 'SarvaGram',
  description: 'A modern social media app built with Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
