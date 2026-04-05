import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import Memberships from "~/components/Tabs/Memberships";
import Ledger from "~/components/Tabs/Ledger";
import Bhajane from "~/components/Tabs/Bhajane";
import HallBooking from "~/components/Tabs/HallBooking";
import Gallery from "~/components/Tabs/Gallery";
import Committee from "~/components/Tabs/Committee";
import useUserRole from "~/hooks/useUserRole";
import User from "~/components/Tabs/User";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

const tabs = [
  { id: "memberships", label: "ಸದಸ್ಯತ್ವಗಳು" },
  { id: "ledger", label: "ಲೆಡ್ಜರ್" },
  { id: "bhajane", label: "ಭಜನೆ" },
  { id: "hallbooking", label: "ಹಾಲ್ ಬುಕಿಂಗ್" },
  { id: "gallery", label: "ಗ್ಯಾಲರಿ" },
  { id: "committee", label: "ಸಮಿತಿ" },
  { id: "user", label: "ಅಧಿಕಾರ" },
];

export default function Dashboard() {
  const userRole = useUserRole();
  const [activeTab, setActiveTab] = useState<string>("");
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      void router.push("/unauthorized");
    }
    if (status === "authenticated" && session?.user?.role === "user") {
      void router.push("/unauthorized");
    }
  }, [session, status, router]);

  const renderComponent = () => {
    switch (activeTab) {
      case "memberships": return <Memberships />;
      case "ledger": return <Ledger />;
      case "bhajane": return <Bhajane />;
      case "hallbooking": return <HallBooking />;
      case "gallery": return <Gallery />;
      case "committee": return <Committee />;
      case "user": return <User />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-yellow-600 drop-shadow-xs">
              ಹೇ {session?.user.name}
            </h1>
            <p className="text-xl text-gray-300">
              ವಿಭಿನ್ನ ವಿವರಗಳಿಗೆ ತೆರೆಯಲು <span className="text-yellow-500 font-bold">ಟ್ಯಾಬ್ಗಳನ್ನು</span> ಬಳಸಿರಿ
            </p>
            <p className="text-md text-gray-400">ನಿಮ್ಮ ಎಲ್ಲಾ ಅಗತ್ಯಗಳನ್ನು ಪೂರೈಸಿದ್ದೇವೆ</p>
          </div>
        );
    }
  };

  if (status === "loading" || userRole !== "admin") {
    return <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#09090b] text-gray-100 font-sans selection:bg-orange-500/30">
      {/* Sidebar */}
      <aside className="md:w-64 w-full bg-black/40 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col items-center space-y-8 sticky top-0 md:h-screen z-10 shadow-2xl">
        <div className="text-center w-full pb-4 border-b border-white/10">
          <h2 className="text-2xl font-bold tracking-widest text-white/90 uppercase">Dashboard</h2>
          <p className="text-xs text-orange-400/80 mt-1">Admin Portal</p>
        </div>

        <nav className="w-full flex-1 flex flex-col justify-start space-y-3">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "ghost"}
              className={`w-full justify-start text-lg h-12 transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-linear-to-r from-orange-500 to-yellow-500 text-black font-bold shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:from-orange-400 hover:to-yellow-400"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </Button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="h-full p-6 md:p-10 relative z-10 w-full overflow-y-auto">
          <Card className="min-h-[80vh] bg-black/40 backdrop-blur-lg border-white/10 shadow-2xl overflow-hidden rounded-2xl w-full">
            <CardContent className="p-0 sm:p-4 h-full">
              {renderComponent()}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
