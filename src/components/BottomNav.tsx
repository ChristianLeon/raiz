type Tab = "today" | "plants" | "tracking" | "stats" | "settings";

interface BottomNavProps {
  activeTab: Tab;
  onChangeTab: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "today", label: "Hoy", icon: "🏠" },
  { id: "plants", label: "Plantas", icon: "🌱" },
  { id: "tracking", label: "Seg.", icon: "📸" },
  { id: "stats", label: "Stats", icon: "📊" },
  { id: "settings", label: "Config", icon: "⚙️" },
];

export default function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200">
      <div className="max-w-md mx-auto grid grid-cols-5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`py-3 text-xs flex flex-col items-center gap-1 ${
                isActive ? "text-green-600 font-semibold" : "text-slate-400"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}