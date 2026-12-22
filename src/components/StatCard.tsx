import {
  Files,
  Network,
  Brain,
  GitBranch,
  ArrowUpRight,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  icon: string;
}

const icons: Record<string, React.ElementType> = {
  files: Files,
  network: Network,
  brain: Brain,
  "git-branch": GitBranch,
};

export default function StatCard({
  title,
  value,
  change,
  icon,
}: StatCardProps) {
  const Icon = icons[icon];

  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-change">
        <ArrowUpRight size={15} />
        <span>{change}</span>
      </div>
    </div>
  );
}