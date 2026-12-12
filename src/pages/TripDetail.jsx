import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, EyeOff, Smartphone, Clock, Route, TriangleAlert } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { getTrip, getTripEvents, getDrivers } from '../services/api';
import { demoTrips, demoEvents } from '../data/trips';

// A5 Trip detail. Reads GET /trips/{id} and GET /trips/{id}/events; the driver's
// name comes from GET /drivers because the trip only carries driverId.

const cairo = { timeZone: 'Africa/Cairo' };
const dayTime = (iso) => new Date(iso).toLocaleString('en-GB', { ...cairo, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const clock = (iso) => new Date(iso).toLocaleTimeString('en-GB', { ...cairo, hour: '2-digit', minute: '2-digit' });

const pick = (source, ...keys) => {
  for (const key of keys) {
    if (source && source[key] !== undefined && source[key] !== null) return source[key];
  }
  return null;
};

const toTrip = (trip) => ({
  id: String(pick(trip, 'id', 'tripId') ?? ''),
  driverId: String(pick(trip, 'driverId', 'driver_id') ?? ''),
  status: pick(trip, 'status', 'state') ?? 'COMPLETED',
  start: pick(trip, 'startTime', 'startedAt', 'start', 'startAt'),
  end: pick(trip, 'endTime', 'endedAt', 'end', 'endAt'),
  distance: pick(trip, 'distanceKm', 'distance', 'distance_km'),
  risk: pick(trip, 'riskScore', 'risk', 'avgRiskScore'),
  level: pick(trip, 'riskLevel', 'level'),
  drowsiness: pick(trip, 'drowsinessEvents', 'drowsyEvents', 'eyeClosureEvents', 'drowsinessCount') ?? 0,
  phone: pick(trip, 'phoneUseEvents', 'phoneEvents', 'phoneUseCount') ?? 0,
});

const EVENT_LABELS = {
  EYE_CLOSURE: 'Eyes closed',
  YAWN: 'Yawn',
  HEAD_NOD: 'Head nod',
  PHONE_USE: 'Phone use',
};

const toEvent = (event) => ({
  type: pick(event, 'type', 'eventType', 'category') ?? 'EVENT',
  time: pick(event, 'time', 'timestamp', 'occurredAt', 'startTime'),
  duration: pick(event, 'durationSeconds', 'duration', 'durationS'),
  severity: pick(event, 'severity', 'level') ?? 'LOW',
});

const minutesBetween = (start, end) => {
  if (!start || !end) return null;
  const diff = (new Date(end) - new Date(start)) / 60000;
  return Number.isNaN(diff) ? null : Math.round(diff);
};

const th = 'px-md text-left text-overline uppercase text-secondary font-semibold';

function Fact({ Icon, label, value }) {
  return (
    <div className="flex items-center gap-md">
      <span className="grid place-items-center w-[36px] h-[36px] rounded-md bg-raised text-secondary shrink-0">
        <Icon size={16} />
      </span>
      <div>
        <p className="text-caption text-secondary">{label}</p>
        <p className="text-body-strong text-primary">{value}</p>
      </div>
    </div>
  );
}

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const demo = params.get('demo') === '1';

  const [trip, setTrip] = useState(null);
  const [events, setEvents] = useState([]);
  const [driverName, setDriverName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;

    if (demo) {
      setTrip(toTrip(demoTrips.find((t) => t.id === id) ?? demoTrips[0]));
      setEvents((demoEvents[id] ?? demoEvents.t1).map(toEvent));
      setDriverName('Mona Adel');
      setLoading(false);
      return () => { alive = false; };
    }

    Promise.all([getTrip(id), getTripEvents(id), getDrivers().catch(() => null)])
      .then(([tripData, eventData, driversData]) => {
        if (!alive) return;
        const mapped = toTrip(tripData);
        setTrip(mapped);
        setEvents((eventData?.events ?? eventData?.rows ?? []).map(toEvent));
        const driver = (driversData?.drivers ?? []).find((d) => String(d.id) === mapped.driverId);
        setDriverName(driver?.name ?? '');
      })
      .catch((err) => alive && setError(err.message || 'Could not load this trip.'))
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
      <DashboardLayout title="page.tripDetail" active="drivers">
        <p className="text-body text-secondary">Loading trip…</p>
      </DashboardLayout>
    );
  }

  if (error || !trip) {
    return (
      <DashboardLayout title="page.tripDetail" active="drivers">
        <div className="flex flex-col gap-md">
          {back}
          <p className="text-body text-danger">{error || 'This trip could not be found.'}</p>
        </div>
      </DashboardLayout>
    );
  }

  const minutes = minutesBetween(trip.start, trip.end);

  return (
    <DashboardLayout title="page.tripDetail" active="drivers">
      {back}

      <section className="bg-surface border border-default rounded-lg p-lg flex flex-col gap-lg">
        <div className="flex items-start justify-between gap-md">
          <div>
            <p className="text-overline uppercase text-secondary">Trip</p>
            <h2 className="text-h2 text-primary">
              {driverName ? (
                <Link to={`/drivers/${trip.driverId}${demo ? '?demo=1' : ''}`} className="hover:underline underline-offset-4">
                  {driverName}
                </Link>
              ) : (
                'Trip'
              )}
            </h2>
            <p className="text-body-sm text-secondary">
              {trip.start ? dayTime(trip.start) : '—'}
              {trip.end ? ` → ${clock(trip.end)}` : ''}
            </p>
          </div>
          <StatusBadge level={trip.level ?? (trip.risk >= 70 ? 'HIGH' : trip.risk >= 40 ? 'MEDIUM' : 'LOW')} score={trip.risk ?? undefined} />
        </div>

        <div className="grid grid-cols-4 gap-lg">
          <Fact Icon={Clock} label="Duration" value={minutes != null ? `${minutes} min` : '—'} />
          <Fact Icon={Route} label="Distance" value={trip.distance != null ? `${trip.distance} km` : '—'} />
          <Fact Icon={EyeOff} label="Drowsiness alerts" value={trip.drowsiness} />
          <Fact Icon={Smartphone} label="Phone use alerts" value={trip.phone} />
        </div>
      </section>

      <section className="bg-surface border border-default rounded-lg p-lg">
        <h3 className="text-h3 text-primary mb-md">Alerts in this trip</h3>
        <div className="overflow-x-auto rounded-md border border-default">
          <table className="w-full">
            <thead>
              <tr className="h-[44px] bg-raised">
                <th className={th}>Time</th>
                <th className={th}>Type</th>
                <th className={th}>Duration</th>
                <th className={th}>Severity</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr className="h-[56px] border-t border-default">
                  <td colSpan={4} className="px-md text-body-sm text-secondary">
                    No alerts in this trip.
                  </td>
                </tr>
              )}
              {events.map((event, index) => {
                const Icon = event.type === 'PHONE_USE' ? Smartphone : event.type === 'EYE_CLOSURE' || event.type === 'HEAD_NOD' ? TriangleAlert : EyeOff;
                return (
                  <tr key={`${event.time}-${index}`} className="h-[56px] border-t border-default">
                    <td className="px-md text-body-sm text-primary">{event.time ? clock(event.time) : '—'}</td>
                    <td className="px-md text-body-sm text-primary">
                      <span className="inline-flex items-center gap-xs">
                        <Icon size={16} />
                        {EVENT_LABELS[event.type] ?? event.type}
                      </span>
                    </td>
                    <td className="px-md text-body-sm text-primary">
                      {event.duration != null ? `${event.duration} s` : '—'}
                    </td>
                    <td className="px-md"><StatusBadge level={event.severity} /></td>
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
