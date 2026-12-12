// import { Geist } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

export const metadata = {
  title: "Royal Fitness — Admin Panel",
  description: "Manage members, memberships and admins for Royal Fitness Gym.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${GeistSans.variable} font-sans`}>{children}</body>
    </html>
  );
}
