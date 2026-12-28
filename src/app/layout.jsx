import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/session";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "RepoZenix — Project Manager & Developer Showcase",
  description:
    "Discover, rate, share, and manage developer projects with dark glassmorphism UI, MongoDB + Mongoose, Better Auth JWT security, and Cloudinary media uploads.",
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-grid-pattern text-slate-100 selection:bg-teal-500/30 selection:text-teal-100">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-32 left-[10%] h-[420px] w-[420px] rounded-full bg-emerald-500/12 blur-[120px]" />
          <div className="absolute top-[15%] right-[6%] h-[460px] w-[460px] rounded-full bg-sky-500/12 blur-[130px]" />
          <div className="absolute bottom-[-120px] left-[35%] h-[380px] w-[380px] rounded-full bg-teal-500/10 blur-[120px]" />
        </div>

        <Navbar user={user} />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        <Footer />

        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(9, 20, 34, 0.92)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(45, 212, 191, 0.28)",
              color: "#ecfeff",
            },
          }}
        />
      </body>
    </html>
  );
}
