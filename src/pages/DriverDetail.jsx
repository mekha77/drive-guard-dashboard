import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { getDrivers, getTrips } from '../services/api';
import { demoTrips } from '../data/trips';
import { demoDrivers, shifts } from '../data/drivers';

// A4 Driver detail. There is no GET /drivers/{id} yet, so the row comes from
// GET /drivers and the trips from GET /trips filtered by driverId.

const cairo = { timeZone: 'Africa/Cairo' };
const dayTime = (iso) => new Date(iso).toLocaleString('en-GB', { ...cairo, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const pick = (source, ...keys) => {
  for (const key of keys) {
    if (source && source[key] !== undefined && source[key] !== null) return source[key];
  }
  return null;
};

const toTripRow = (trip) => ({
  id: String(pick(trip, 'id', 'tripId') ?? ''),
  driverId: String(pick(trip, 'driverId', 'driver_id') ?? ''),
  start: pick(trip, 'startTime', 'startedAt', 'start', 'startAt'),
  end: pick(trip, 'endTime', 'endedAt', 'end', 'endAt'),
  distance: pick(trip, 'distanceKm', 'distance', 'distance_km'),
  risk: pick(trip, 'riskScore', 'risk', 'avgRiskScore'),
  level: pick(trip, 'riskLevel', 'level'),
});

const shiftLabel = (value) => shifts.find((s) => s.value === value)?.label ?? '';

const th = 'px-md text-left text-overline uppercase text-secondary font-semibold';

export default function DriverDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const demo = params.get('demo') === '1';

  const [driver, setDriver] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;

    if (demo) {
      const row = demoDrivers.find((d) => String(d.id) === String(id)) ?? demoDrivers[0];
      setDriver({
        id: String(row.id),
        name: row.name,
        shift: row.shift,
        trips: row.trips30d ?? 0,
        alerts: row.alerts30d ?? 0,
        risk: row.riskScore ?? null,
        level: row.riskLevel ?? null,
        onRoad: Boolean(row.onTheRoad),
      });
      setTrips(demoTrips.filter((t) => t.driverId === String(row.id)).map(toTripRow));
      setLoading(false);
      return () => { alive = false; };
    }

    Promise.all([getDrivers(), getTrips()])
      .then(([driversData, tripsData]) => {
        if (!alive) return;
        const row = (driversData?.drivers ?? []).find((d) => String(d.id) === String(id));
        if (!row) {
          setError('This driver could not be found.');
          return;
        }
        setDriver({
          id: String(row.id),
          name: row.name ?? 'Driver',
          shift: row.shift,
          trips: row.trips30d ?? 0,
          alerts: row.alerts30d ?? 0,
          risk: row.riskScore ?? null,
          level: row.riskLevel ?? null,
          onRoad: Boolean(row.onTheRoad),
        });
        const all = tripsData?.trips ?? tripsData?.rows ?? (Array.isArray(tripsData) ? tripsData : []);
        setTrips(all.map(toTripRow).filter((t) => t.driverId === String(id)));
      })
      .catch((err) => alive && setError(err.message || 'Could not load this driver.'))
      .finally(() => alive && setLoading(false));

    return () => { alive = false; };
  }, [id, demo]);

  const back = (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="inline-flex items-center gap-xs text-label text-secondary hover:text-primary w-fit"
    >
      <ChevronLeft size={16} />
      Back
    </button>
  );

  if (loading) {
    return (
      <DashboardLayout title="page.driverDetail" active="drivers">
        <p className="text-body text-secondary">Loading driver…</p>
      </DashboardLayout>
    );
  }

  if (error || !driver) {
    return (
      <DashboardLayout title="page.driverDetail" active="drivers">
        <div className="flex flex-col gap-md">
          {back}
          <p className="text-body text-danger">{error || 'This driver could not be found.'}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="page.driverDetail" active="drivers">
      {back}

      <section className="bg-surface border border-default rounded-lg p-lg flex flex-col gap-lg">
        <div className="flex items-start justify-between gap-md">
          <div>
            <p className="text-overline uppercase text-secondary">Driver</p>
            <h2 className="text-h2 text-primary">{driver.name}</h2>
            <p className="text-body-sm text-secondary">
              {[shiftLabel(driver.shift), driver.onRoad ? 'On the road' : null].filter(Boolean).join(' · ') || '—'}
            </p>
          </div>
          <StatusBadge level={driver.level} score={driver.risk ?? undefined} />
        </div>

        <div className="grid grid-cols-3 gap-lg">
          <div>
            <p className="text-caption text-secondary">Trips (30 days)</p>
            <p className="text-display-score text-primary">{driver.trips}</p>
          </div>
          <div>
            <p className="text-caption text-secondary">Alerts (30 days)</p>
            <p className="text-display-score text-primary">{driver.alerts}</p>
          </div>
          <div>
            <p className="text-caption text-secondary">Average risk</p>
            <p className="text-display-score text-primary">{driver.risk ?? '—'}</p>
          </div>
        </div>
      </section>

      <section className="bg-surface border border-default rounded-lg p-lg">
        <h3 className="text-h3 text-primary mb-md">Trips</h3>
        <div className="overflow-x-auto rounded-md border border-default">
          <table className="w-full">
            <thead>
              <tr className="h-[44px] bg-raised">
                <th className={th}>Started</th>
                <th className={th}>Duration</th>
                <th className={th}>Distance</th>
                <th className={th}>Risk</th>
                <th className={th}><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {trips.length === 0 && (
                <tr className="h-[56px] border-t border-default">
                  <td colSpan={5} className="px-md text-body-sm text-secondary">
                    No trips recorded for this driver yet.
                  </td>
                </tr>
              )}
              {trips.map((trip) => {
                const minutes = trip.start && trip.end ? Math.round((new Date(trip.end) - new Date(trip.start)) / 60000) : null;
                return (
                  <tr
                    key={trip.id}
                    onClick={() => navigate(`/trips/${trip.id}${demo ? '?demo=1' : ''}`)}
                    className="h-[56px] border-t border-default hover:bg-raised cursor-pointer"
                  >
                    <td className="px-md text-body-sm text-primary">{trip.start ? dayTime(trip.start) : '—'}</td>
                    <td className="px-md text-body-sm text-primary">{minutes != null ? `${minutes} min` : '—'}</td>
                    <td className="px-md text-body-sm text-primary">{trip.distance != null ? `${trip.distance} km` : '—'}</td>
                    <td className="px-md"><StatusBadge level={trip.level ?? (trip.risk >= 70 ? 'HIGH' : trip.risk >= 40 ? 'MEDIUM' : 'LOW')} score={trip.risk ?? undefined} /></td>
                    <td className="px-md text-right">
                      <span className="inline-flex items-center gap-2xs text-label text-primary">
                        View trip<ChevronRight size={14} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}
