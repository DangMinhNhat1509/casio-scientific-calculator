import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "fx-580VN X | Máy tính khoa học",
  description: "Mô phỏng máy tính khoa học Casio fx-580VN X trên trình duyệt.",
  applicationName: "fx-580VN X Calculator"
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e8edf1" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
