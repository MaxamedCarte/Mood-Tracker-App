import { type Metadata } from 'next';
import { ClerkProvider, SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import { Geist } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Mood Tracker App',
  description: 'Track your mood and sleep trends with ease.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${geistSans.variable} antialiased bg-[#F5F7FF]`}>
          {/* --- Responsive Header --- */}
          {/* MODIFICATION: Added responsive padding (px-4 on mobile, px-8 on medium screens and up) */}
          <header className="flex justify-between items-center px-4 md:px-8 py-4 bg-white border-b border-gray-200">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="24" height="24" rx="12" fill="#6366F1"/>
                <path d="M12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z" fill="#FFFFFF"/>
                <path d="M12 14C12.5523 14 13 13.5523 13 13C13 12.4477 12.5523 12 12 12C11.4477 12 11 12.4477 11 13C11 13.5523 11.4477 14 12 14Z" fill="#6366F1"/>
              </svg>
              <span className="text-lg font-semibold text-gray-900 hidden sm:block">Mood Tracker</span>
            </div>

            {/* Auth Buttons */}
            <div>
              <SignedOut>
                {/* MODIFICATION: Wrapped buttons in a flex container with a gap. */}
                {/* It uses `flex-row` by default and the gap handles spacing. */}
                <div className="flex items-center gap-2">
                  <SignInButton mode="modal">
                    {/* MODIFICATION: Simplified button styles for consistency. */}
                    <button className="px-4 py-2 rounded-lg font-semibold text-sm text-gray-700 hover:bg-gray-200 transition-colors duration-200 border border-blue-600 cursor-pointer">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="px-4 py-2 rounded-lg font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200  cursor-pointer">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </SignedOut>
              <SignedIn>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
            </div>
          </header>
          <main>
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
