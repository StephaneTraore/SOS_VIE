import AgentDashboard, { AgentDashboardConfig } from '../../components/agent/AgentDashboard';

const config: AgentDashboardConfig = {
  service: 'fire',
  title: 'Sapeurs-Pompiers',
  subtitle: 'Mes interventions assignées — incendies et inondations',
  searchPlaceholder: 'Rechercher une intervention…',
  items: 'Interventions',
  emptyTitle: 'Aucune intervention assignée',
  emptyHint: 'Les interventions vous seront assignées par votre commandant',
  detailTitle: "Détail de l'intervention",
  tabs: { all: 'Toutes', active: 'Actives', assigned: 'Assignées', inProgress: 'En cours', resolved: 'Terminées' },
  kpis: { toStart: 'À déclencher', inProgress: 'En cours', resolved: 'Terminées' },
  startLabel: "Déclencher l'intervention",
  startToast: 'Intervention déclenchée',
  resolveLabel: "Terminer l'intervention",
  resolveToast: 'Intervention terminée',
  mapIcon: 'F',
};

export default function FireDashboard() {
  return <AgentDashboard config={config} />;
}
