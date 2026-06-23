import { useState } from "react";
import BottomNav from "./components/BottomNav";
import PlantsPage from "./pages/PlantsPage";
import SettingsPage from "./pages/SettingsPage";
import StatsPage from "./pages/StatsPage";
import TodayPage from "./pages/TodayPage";
import TrackingPage from "./pages/TrackingPage";

type Tab = "today" | "plants" | "tracking" | "stats" | "settings";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("today");

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="max-w-md mx-auto p-4 pb-28">
        {activeTab === "today" && <TodayPage />}
        {activeTab === "plants" && <PlantsPage />}
        {activeTab === "tracking" && <TrackingPage />}
        {activeTab === "stats" && <StatsPage />}
        {activeTab === "settings" && <SettingsPage />}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
}