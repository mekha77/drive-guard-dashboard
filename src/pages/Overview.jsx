import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import RiskChart from '../components/RiskChart';
import TopDrivers from '../components/TopDrivers';
import AlertsTable from '../components/AlertsTable';
import { getOverview } from '../services/api';

const sign = (n) => (n > 0 ? `+${n}` : `${n}`);

export default function Overview() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOverview()
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Overview">
        <p className="text-body text-secondary">Loading dashboard data...</p>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Overview">
        <p className="text-body text-danger">{error}</p>
      </DashboardLayout>
    );
  }

  if (!data.setup.hasAnyTrip) {
    return (
      <DashboardLayout title="Overview">
        <p className="text-body text-secondary">
          Your dashboard fills up once your drivers start their first trips.
        </p>
      </DashboardLayout>
    );
  }

  const { kpis } = data;

  const cards = [
    {
      label: 'Trips today',
      value: kpis.tripsToday.value,
      change: `${sign(kpis.tripsToday.changeVsSameDayLastWeek)} vs same day last week`,
      tone: 'neutral',
    },
    {
      label: `Average risk · ${kpis.averageRisk.level}`,
      value: kpis.averageRisk.value,
      change: `${sign(kpis.averageRisk.changeVsLastWeek)} vs last week`,
      tone: kpis.averageRisk.changeVsLastWeek <= 0 ? 'good' : 'bad',
    },
    {
      label: 'Alerts today',
      value: kpis.alertsToday.value,
      change: `${sign(kpis.alertsToday.changeVsYesterday)} vs yesterday`,
      tone: kpis.alertsToday.changeVsYesterday <= 0 ? 'good' : 'bad',
    },
    {
      label: 'Drivers on the road',
      value: kpis.driversOnTheRoad.value,
      change: `of ${kpis.driversOnTheRoad.totalDrivers} drivers`,
      tone: 'neutral',
    },
  ];

  const riskTrend = data.riskTrend.map((p) => ({
    week: new Date(p.weekStart).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    score: p.avgRiskScore,
  }));

  const recentAlerts = data.recentAlerts.map((a) => ({
    time: new Date(a.time).toLocaleString('en-GB', { timeZone: 'Africa/Cairo' }),
    driver: a.driverName,
    type: a.category === 'DROWSINESS' ? 'Drowsiness' : 'Phone use',
    level: a.severity,
    tripId: a.tripId,
  }));

  const openTrip = (row) => {
    if (row?.tripId) navigate(`/trips/${row.tripId}`);
  };

  const openDriver = (driver) => {
    if (driver?.id) navigate(`/drivers/${driver.id}`);
  };

  return (
    <DashboardLayout title="Overview">
      <div className="grid grid-cols-4 gap-md">
        {cards.map((k) => (
          <StatCard key={k.label} {...k} />
        ))}
      </div>

      <div className="flex gap-md items-start">
        <RiskChart data={riskTrend} className="flex-[712]" />
        <TopDrivers drivers={data.topRiskDrivers} onOpen={openDriver} className="flex-[400]" />
      </div>

      <AlertsTable rows={recentAlerts} onOpenTrip={openTrip} />
    </DashboardLayout>
  );
}