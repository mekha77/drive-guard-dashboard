import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Plus, TriangleAlert } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Input from '../components/Input';
import Button from '../components/Button';
import SegmentedControl from '../components/SegmentedControl';
import DriversTable from '../components/DriversTable';
import AddDriverModal from '../components/AddDriverModal';
import { getDrivers } from '../services/api';
import { views, viewParams, demoDrivers } from '../data/drivers';

const sortLabels = { risk: 'Risk', lastTrip: 'Last trip', name: 'Name' };

// The design writes the last trip as "Today, 08:42" / "Yesterday, 18:02" / "Mon 19 Oct",
// relative to Cairo, which is where the fleet runs.
const cairoDay = (date) => date.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const cairoTime = (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });

function lastTripLabel(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const day = cairoDay(date);
  if (day === cairoDay(new Date())) return `Today, ${cairoTime(date)}`;
  if (day === cairoDay(new Date(Date.now() - 86400000))) return `Yesterday, ${cairoTime(date)}`;
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Cairo' }).replace(',', '');
}

const toRow = (driver) => ({
  id: String(driver.id),
  name: driver.name ?? 'Driver',
  lastTrip: lastTripLabel(driver.lastTripTime),
  lastTripAt: driver.lastTripTime ?? '',
  trips: driver.trips30d ?? 0,
  alerts: driver.alerts30d ?? 0,
  risk: driver.riskScore ?? null,
  // riskLevel is null on one live row; StatusBadge falls back to a neutral "Unknown" pill.
  level: driver.riskLevel ?? null,
  onRoad: Boolean(driver.onTheRoad),
  // inviteStatus is ACTIVE on every current row. The pending value is not documented yet,
  // so anything that is not ACTIVE is treated as an invite that has not been accepted.
  pending: (driver.inviteStatus ?? 'ACTIVE') !== 'ACTIVE',
});

// GET /drivers?search=&view= — the only read on this page.
async function loadDrivers({ search, view }) {
  const data = await getDrivers({ search, view: viewParams[view] ?? 'all' });
  const rows = (data.drivers ?? []).map(toRow);
  return { rows, total: data.total ?? rows.length };
}

// Design preview: /drivers?demo=1 renders the sample rows from data/drivers.js so the
// screen can be reviewed without a login. The normal page always reads the API.
function loadDemo({ search, view }) {
  const query = search.trim().toLowerCase();
  const rows = demoDrivers
    .map(toRow)
    .filter((row) => {
      const matchesSearch = !query || row.name.toLowerCase().includes(query);
      const matchesView = view === 'all' || (view === 'high' ? row.risk >= 70 : row.onRoad);
      return matchesSearch && matchesView;
    });
  return { rows, total: rows.length };
}

// A2.x Drivers – Error. Also reachable on its own at /drivers/error, the way
// /overview/empty and /overview/loading show the other Overview states.
function DriversError({ onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-md min-h-[380px] px-xl py-2xl text-center bg-surface border border-default rounded-lg">
      <span className="grid place-items-center w-[44px] h-[44px] rounded-md bg-danger-subtle text-danger">
        <TriangleAlert size={22} />
      </span>
      <p className="text-h3 text-primary">Can’t load drivers</p>
      <p className="text-body-sm text-secondary max-w-[400px]">
        Check your internet connection. We’ll keep trying in the background — your drivers are still being protected in their cars.
      </p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}

export default function Drivers({ forceError = false }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const demo = params.get('demo') === '1';

  const [search, setSearch] = useState('');
  const [view, setView] = useState('all');
  const [sort, setSort] = useState({ key: 'risk', dir: 'desc' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);
  const [invited, setInvited] = useState([]);

  useEffect(() => {
    if (forceError) {
      setError('offline');
      setLoading(false);
      return undefined;
    }
    let alive = true;
    setLoading(true);
    setError('');
    // Small debounce so typing in the search field does not fire a request per keystroke.
    const timer = setTimeout(() => {
      const request = demo
        ? Promise.resolve(loadDemo({ search, view }))
        : loadDrivers({ search, view });
      request
        .then((result) => { if (alive) setData(result); })
        .catch(() => { if (alive) setError('offline'); })
        .finally(() => { if (alive) setLoading(false); });
    }, 250);
    return () => { alive = false; clearTimeout(timer); };
  }, [search, view, attempt, forceError, demo]);

  const rows = useMemo(() => {
    // A driver invited from the modal replaces their own pending row instead of doubling it.
    const invitedNames = new Set(invited.map((row) => row.name.toLowerCase()));
    const list = [...(data?.rows || []).filter((row) => !invitedNames.has(row.name.toLowerCase())), ...invited];
    list.sort((a, b) => {
      if (sort.key === 'name') return a.name.localeCompare(b.name) * (sort.dir === 'desc' ? -1 : 1);
      if (sort.key === 'lastTrip') return String(a.lastTripAt).localeCompare(String(b.lastTripAt)) * (sort.dir === 'desc' ? -1 : 1);
      return ((a.risk ?? -1) - (b.risk ?? -1)) * (sort.dir === 'desc' ? -1 : 1);
    });
    return list;
  }, [data, invited, sort]);

  const cycleSort = () => setSort((s) => (s.key === 'risk' && s.dir === 'desc'
    ? { key: 'risk', dir: 'asc' }
    : s.key === 'risk' && s.dir === 'asc'
      ? { key: 'lastTrip', dir: 'desc' }
      : s.key === 'lastTrip'
        ? { key: 'name', dir: 'asc' }
        : { key: 'risk', dir: 'desc' }));

  const knownNames = new Set((data?.rows || []).map((row) => row.name.toLowerCase()));
  const extra = invited.filter((row) => !knownNames.has(row.name.toLowerCase())).length;
  const total = (data?.total ?? 0) + extra;

  return (
    <DashboardLayout title="Drivers" active="drivers">
      <div className="flex items-end gap-md">
        <div className="flex flex-col gap-xs w-[260px] shrink-0">
          <Input
            label="Search"
            icon={Search}
            placeholder="Name or phone"
            aria-label="Search by name or phone"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <p className="text-caption text-secondary">{total} drivers</p>
        </div>

        <SegmentedControl options={views} value={view} onChange={setView} />

        <div className="flex-1" />

        <button
          type="button"
          className="inline-flex items-center gap-xs h-[44px] px-md rounded-md border border-default bg-raised text-label text-primary whitespace-nowrap shrink-0 hover:bg-surface"
        >
          <Filter size={16} />
          Filters
        </button>
        <button
          type="button"
          onClick={cycleSort}
          className="inline-flex items-center gap-xs h-[44px] px-md rounded-md border border-default bg-raised text-label text-primary whitespace-nowrap shrink-0 hover:bg-surface"
        >
          <ArrowUpDown size={16} />
          Sort: {sortLabels[sort.key]}
          {sort.dir === 'desc' ? <ArrowDown size={16} /> : <ArrowUp size={16} />}
        </button>
        <Button onClick={() => setAdding(true)}>
          <Plus size={16} />
          Add driver
        </Button>
      </div>

      {error ? (
        <DriversError onRetry={() => setAttempt((n) => n + 1)} />
      ) : loading ? (
        <p className="text-body text-secondary">Loading drivers...</p>
      ) : (
        <>
          <DriversTable
            rows={rows}
            sort={sort}
            onSort={(key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'desc' ? 'asc' : 'desc' } : { key, dir: 'desc' }))}
            onOpen={(driver) => navigate(`/drivers/${driver.id}`)}
          />
          <div className="flex items-center justify-between">
            <p className="text-body-sm text-secondary">Showing 1-{rows.length} of {total} drivers</p>
            <div className="flex items-center gap-xs">
              <Button variant="secondary" className="h-[44px]">
                <ChevronLeft size={16} />
                Previous
              </Button>
              <Button variant="secondary" className="h-[44px]">
                Next
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </>
      )}

      <AddDriverModal
        open={adding}
        onClose={() => setAdding(false)}
        onInvite={(driver) => setInvited((list) => [
          {
            id: `invite-${driver.phone}`,
            name: driver.name,
            lastTrip: '',
            lastTripAt: '',
            trips: 0,
            alerts: 0,
            risk: null,
            level: null,
            onRoad: false,
            pending: true,
          },
          ...list.filter((row) => row.id !== `invite-${driver.phone}`),
        ])}
      />
    </DashboardLayout>
  );
}
