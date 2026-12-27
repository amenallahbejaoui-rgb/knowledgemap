import {
  LayoutDashboard,
  Files,
  Network,
  UploadCloud,
  Settings,
  HelpCircle,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  activePage: string;
  documentCount: number;
  onNavigate: (page: string) => void;
}

export default function Sidebar({
  activePage,
  documentCount,
  onNavigate,
}: SidebarProps) {
  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Documents", icon: Files },
    { name: "Knowledge Graphs", icon: Network },
    { name: "Upload Document", icon: UploadCloud },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Network size={22} />
        </div>
        <span>Knowledge<span className="brand-accent">Map</span></span>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {menu.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => onNavigate(item.name)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.name}</span>
              {item.name === "Documents" && (
                <span className="nav-count">{documentCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="workspace-label">SUPPORT</div>

        <button className="nav-item" onClick={() => onNavigate("Help")}>
          <HelpCircle size={19} />
          <span>Help & Support</span>
        </button>

        <button className="nav-item" onClick={() => onNavigate("Settings")}>
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="upgrade-card">
          <div className="upgrade-icon">
            <Sparkles size={18} />
          </div>
          <strong>Your knowledge workspace</strong>
          <p>Turn your documents into connected knowledge.</p>
          <button onClick={() => onNavigate("Upload Document")}>
            Get started <ChevronLeft size={14} />
          </button>
        </div>

        <div className="profile">
          <div className="avatar">AB</div>
          <div className="profile-info">
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>
          <Settings size={17} className="profile-settings" />
        </div>
      </div>
    </aside>
  );
}