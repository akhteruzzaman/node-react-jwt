// src/app/layout.tsx
import "./globals.css";
import NavBar from "../components/NavBar";

export const metadata = {
  title: "Node JWT Frontend",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        <main className="max-w-4xl mx-auto p-4">
          {children}
        </main>
      </body>
    </html>
  );
}
