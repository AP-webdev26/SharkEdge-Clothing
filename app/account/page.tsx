import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import AccountClient from "@/components/AccountClient";

export default function AccountPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />
      <div className="flex-1">
        <AccountClient />
      </div>
      <Footer />
    </div>
  );
}
