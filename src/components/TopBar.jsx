import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Bell } from 'lucide-react';
import ThemeSwitch from './ThemeSwitch';
import { useLanguage } from '../i18n/LanguageContext';
import { getAlerts, getDrivers } from '../services/api';

// Figma: Top Bar 72 high. Search reads GET /drivers, the bell reads GET /alerts.

const CACHE_MS = 60_000;
const SEEN_KEY = 'alertsSeenAt';

// Each page mounts its own TopBar, so the lists are cached for a minute to avoid refetching on every page change.
let driversCache = { at: 0, list: null };
let alertsCache = { at: 0, list: null };

async function loadDrivers() {
  if (driversCache.list && Date.now() - driversCache.at < CACHE_MS) return driversCache.list;
  const res = await getDrivers();
  driversCache = { at: Date.now(), list: res.drivers };
  return res.drivers;
}

async function loadAlerts() {
  if (alertsCache.list && Date.now() - alertsCache.at < CACHE_MS) return alertsCache.list;
  const res = await getAlerts({ days: 7 });
  alertsCache = { at: Date.now(), list: res.alerts };
  return res.alerts;
}

function useOutsideClick(ref, onOutside) {
  useEffect(() => {
    const handler = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onOutside();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  });
}

const timeLabel = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Africa/Cairo',
  });

const readSeenAt = () => {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
};

const PANEL = 'absolute top-[52px] z-40 rounded-lg border border-default bg-raised shadow-xl overflow-hidden';

function DriverSearch() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const box = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [drivers, setDrivers] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);

  useOutsideClick(box, () => setOpen(false));

  const onFocus = () => {
    setOpen(true);
    if (!drivers) {
      loadDrivers().then(setDrivers).catch((err) => setError(err.message));
    }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!drivers || !q) return [];
    return drivers.filter((driver) => driver.name.toLowerCase().includes(q)).slice(0, 6);
  }, [drivers, query]);

  const go = (driver) => {
    setOpen(false);
    setQuery('');
    navigate(`/drivers/${driver.id}`);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && results[active]) {
      go(results[active]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const showPanel = open && query.trim() !== '';

  return (
    <div ref={box} className="relative w-[260px]">
      <label className="flex items-center gap-xs w-full h-[44px] px-md rounded-md border border-default bg-surface text-secondary">
        <Search size={16} />
        <input
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); setOpen(true); }}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          placeholder={t('topbar.search')}
          aria-label={t('topbar.search')}
          className="flex-1 min-w-0 bg-transparent outline-none text-body-sm text-primary placeholder:text-secondary"
        />
      </label>

      {showPanel && (
        <div className={`${PANEL} start-0 w-full`}>
          {error ? (
            <p className="px-md py-sm text-body-sm text-danger">{error}</p>
          ) : !drivers ? (
            <p className="px-md py-sm text-body-sm text-secondary">{t('common.loading')}</p>
          ) : results.length === 0 ? (
            <p className="px-md py-sm text-body-sm text-secondary">{t('topbar.noDrivers')}</p>
          ) : (
            <ul>
              {results.map((driver, index) => (
                <li key={driver.id}>
                  <button
                    type="button"
                    onClick={() => go(driver)}
                    onMouseEnter={() => setActive(index)}
                    className={`w-full flex items-center justify-between gap-sm px-md py-sm text-start ${index === active ? 'bg-surface' : ''}`}
                  >
                    <span className="text-body-sm text-primary truncate">{driver.name}</span>
                    <span className="text-caption text-secondary shrink-0">{driver.riskScore ?? '—'}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const box = useRef(null);
  const [alerts, setAlerts] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(readSeenAt);
  const [shownSince, setShownSince] = useState(0); // what counted as new when the panel was opened

  useOutsideClick(box, () => setOpen(false));

  useEffect(() => {
    let alive = true;
    loadAlerts()
      .then((list) => { if (alive) setAlerts(list); })
      .catch((err) => { if (alive) setError(err.message); });
    return () => { alive = false; };
  }, []);

  const unread = alerts ? alerts.filter((alert) => new Date(alert.at).getTime() > seenAt).length : 0;

  const toggle = () => {
    if (!open) {
      const now = Date.now();
      setShownSince(seenAt);
      setSeenAt(now);
      try {
        localStorage.setItem(SEEN_KEY, String(now));
      } catch {
        /* storage is optional */
      }
    }
    setOpen((value) => !value);
  };

  const typeLabel = (alert) =>
    t(alert.type === 'PHONE_USE' ? 'settings.alerts.phone' : 'settings.alerts.drowsiness');

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label={t('topbar.notifications')}
        onClick={toggle}
        className="relative w-[44px] h-[44px] grid place-items-center rounded-md border border-default bg-surface text-primary"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute top-[11px] right-[12px] w-[7px] h-[7px] rounded-full bg-danger-solid" />
        )}
      </button>

      {open && (
        <div className={`${PANEL} end-0 w-[360px]`}>
          <p className="px-md py-sm text-body-strong text-primary border-b border-default">
            {t('topbar.notifications')}
          </p>
          {error ? (
            <p className="px-md py-sm text-body-sm text-danger">{error}</p>
          ) : !alerts ? (
            <p className="px-md py-sm text-body-sm text-secondary">{t('common.loading')}</p>
          ) : alerts.length === 0 ? (
            <p className="px-md py-sm text-body-sm text-secondary">{t('topbar.noAlerts')}</p>
          ) : (
            <ul>
              {alerts.slice(0, 6).map((alert) => {
                const isNew = new Date(alert.at).getTime() > shownSince;
                return (
                  <li key={alert.id} className="border-t border-default first:border-t-0">
                    <button
                      type="button"
                      onClick={() => { setOpen(false); navigate(`/trips/${alert.tripId}`); }}
                      className="w-full flex items-start gap-sm px-md py-sm text-start hover:bg-surface"
                    >
                      <span
                        className={`mt-[7px] w-[7px] h-[7px] rounded-full shrink-0 ${isNew ? 'bg-danger-solid' : 'bg-transparent'}`}
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-body-sm text-primary truncate">
                          {typeLabel(alert)} · {alert.driverName}
                        </span>
                        <span className="block text-caption text-secondary">{timeLabel(alert.at)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <button
            type="button"
            onClick={() => { setOpen(false); navigate('/alerts'); }}
            className="w-full px-md py-sm text-body-sm text-accent-text border-t border-default hover:bg-surface text-start"
          >
            {t('topbar.viewAll')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function TopBar({ title }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const picker = useRef(null);
  const now = new Date();
  const today = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const todayIso = now.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); // YYYY-MM-DD

  // Pick a day and its report opens in Reports > Custom.
  const openPicker = () => {
    const input = picker.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') input.showPicker();
    else input.click();
  };

  return (
    <header className="h-[72px] shrink-0 flex items-center gap-md px-xl border-b border-default">
      <h1 className="flex-1 text-h2 text-primary">{t(title)}</h1>
      <DriverSearch />
      <div className="relative">
        <button
          type="button"
          onClick={openPicker}
          className="flex items-center gap-xs h-[44px] px-md rounded-md border border-default bg-surface text-label text-primary"
        >
          <Calendar size={16} />{t('topbar.today')}, {today}
        </button>
        <input
          ref={picker}
          type="date"
          max={todayIso}
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            if (event.target.value) navigate(`/reports?date=${event.target.value}`);
          }}
          className="absolute start-0 top-full w-0 h-0 opacity-0 pointer-events-none"
        />
      </div>
      <ThemeSwitch />
      <Notifications />
    </header>
  );
}