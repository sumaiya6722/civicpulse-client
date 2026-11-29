
import "leaflet/dist/leaflet.css";
import Navbar from "./components/Navbar";
import "./globals.css";

export const metadata = {
  title: "CivicPulse",
  description: "Government and civic engagement platform for Bangladesh",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
