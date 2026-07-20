import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "พื้นที่ข้อความส่วนตัว",
  description: "พื้นที่สำหรับเขียนและบันทึกข้อความสั้น ๆ ในเบราว์เซอร์ของคุณ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
