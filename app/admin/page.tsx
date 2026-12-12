import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import AdminClient from "@/components/AdminClient";

export default function AdminPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />
      <div className="flex-1">
        <AdminClient />
      </div>
      <Footer />
    </div>
  );
}
