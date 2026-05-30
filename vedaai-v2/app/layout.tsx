import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title:       "VedaAI — AI Assessment Creator",
  description: "Generate custom question papers in seconds with AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background:   "#111827",
              color:        "#f9fafb",
              borderRadius: "12px",
              fontSize:     "13.5px",
              padding:      "12px 16px",
              boxShadow:    "0 10px 40px -5px rgba(0,0,0,0.3)",
            },
            success: { iconTheme: { primary: "#E85D26", secondary: "#fff" } },
            error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
