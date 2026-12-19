import AgentDashboard, { AgentDashboardConfig } from '../../components/agent/AgentDashboard';

const config: AgentDashboardConfig = {
  service: 'police',
  title: 'Police Nationale',
  subtitle: 'Mes incidents assignés — violences et accidents',
  searchPlaceholder: 'Rechercher un incident…',
  items: 'Incidents',
  emptyTitle: 'Aucun incident',
  emptyHint: 'Les incidents vous seront assignés par votre superviseur',
  detailTitle: "Détail de l'incident",
  tabs: { all: 'Tous', active: 'Actifs', assigned: 'Assignés', inProgress: 'En intervention', resolved: 'Clôturés' },
  kpis: { toStart: 'À démarrer', inProgress: 'En intervention', resolved: 'Clôturés' },
  startLabel: "Démarrer l'intervention",
  startToast: 'Intervention démarrée',
  resolveLabel: "Clôturer l'incident",
  resolveToast: 'Incident clôturé',
  mapIcon: 'P',
};

export default function PoliceDashboard() {
  return <AgentDashboard config={config} />;
}
