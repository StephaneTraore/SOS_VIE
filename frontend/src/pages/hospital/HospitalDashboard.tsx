import AgentDashboard, { AgentDashboardConfig } from '../../components/agent/AgentDashboard';

const config: AgentDashboardConfig = {
  service: 'hospital',
  title: 'Cliniques & Hôpitaux',
  subtitle: 'Mes cas assignés — urgences médicales',
  searchPlaceholder: 'Rechercher un cas…',
  items: 'Cas',
  emptyTitle: 'Aucun cas assigné',
  emptyHint: "Les cas vous seront assignés par l'administration",
  detailTitle: 'Détail du cas médical',
  tabs: { all: 'Tous', active: 'Actifs', assigned: 'Assignés', inProgress: 'En traitement', resolved: 'Traités' },
  kpis: { toStart: 'À prendre en charge', inProgress: 'En traitement', resolved: 'Traités' },
  startLabel: 'Prendre en charge',
  startToast: 'Patient pris en charge',
  resolveLabel: 'Clôturer le cas',
  resolveToast: 'Cas médical clôturé',
  mapIcon: 'H',
};

export default function HospitalDashboard() {
  return <AgentDashboard config={config} />;
}
