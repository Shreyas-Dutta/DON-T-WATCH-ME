import { motion } from "framer-motion";
import { TrendingUp, BarChart3, ShieldAlert, Activity } from "lucide-react";

interface Props {
  engagementScore: number;
  diversityIndex: number;
  churnRisk: { level: "Low" | "Medium" | "High"; score: number };
}

const riskColors = {
  Low: "text-success",
  Medium: "text-warning",
  High: "text-destructive",
};

const riskBg = {
  Low: "bg-success/10",
  Medium: "bg-warning/10",
  High: "bg-destructive/10",
};

export default function Dashboard({ engagementScore, diversityIndex, churnRisk }: Props) {
  const cards = [
    {
      title: "Engagement Score",
      value: `${engagementScore}%`,
      subtitle: "Based on top 5 matches",
      icon: TrendingUp,
      color: "text-primary",
    },
    {
      title: "Content Diversity",
      value: `${diversityIndex}%`,
      subtitle: "Genre & language spread",
      icon: BarChart3,
      color: "text-info",
    },
    {
      title: "Churn Risk",
      value: churnRisk.level,
      subtitle: `Risk score: ${churnRisk.score}`,
      icon: ShieldAlert,
      color: riskColors[churnRisk.level],
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {cards.map((card, i) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className={`glass-card rounded-2xl p-5 card-shadow ${card.title === "Churn Risk" ? riskBg[churnRisk.level] : ""}`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{card.title}</span>
            <card.icon className={`w-4 h-4 ${card.color}`} />
          </div>
          <div className={`text-3xl font-display font-bold ${card.color}`}>{card.value}</div>
          <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
        </motion.div>
      ))}
    </div>
  );
}
