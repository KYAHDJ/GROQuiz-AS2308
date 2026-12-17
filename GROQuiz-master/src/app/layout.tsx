import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { QuizProvider } from "@/context/QuizContext";

export const metadata: Metadata = {
  title: "GROQuiz — AS2308 Biological Psychology Review",
  description:
    "Review quiz for AS2308 Biological Psychology: 14 lessons with key points, hints, power-ups and saved history.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <QuizProvider>{children}</QuizProvider>
      </body>
    </html>
  );
}