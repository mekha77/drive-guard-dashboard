import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getMe, clearSession } from '../services/api';
import { LayoutGrid, Users, Bell, ChartColumn, SlidersHorizontal, ChevronDown, LogOut } from 'lucide-react';
import Brand from './Brand';
import Avatar from './Avatar';
import { useLanguage } from '../i18n/LanguageContext';


// Figma: Sidebar 248 wide. Only Overview opens a page; the others are placeholders.
const items = [
  { key: 'overview', label: 'Overview', Icon: LayoutGrid, to: '/overview' },
  { key: 'drivers', label: 'Drivers', Icon: Users, to: '/drivers' },
  { key: 'alerts', label: 'Alerts', Icon: Bell, to: '/alerts' },
  { key: 'reports', label: 'Reports', Icon: ChartColumn, to: '/reports' },
  {
    key: 'settings',
    label: 'Settings',
    Icon: SlidersHorizontal,
    to: '/settings/alerts',
    chevron: true,
    children: [
      { key: 'nav.settings.alerts', to: '/settings/alerts' },
      { key: 'nav.settings.notifications', to: '/settings/notifications' },
      { key: 'nav.settings.appearance', to: '/settings/appearance' },
    ],
  },
];

export default function Sidebar({ active }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [admin, setAdmin] = useState(null);

useEffect(() => {
  getMe()
    .then(setAdmin)
    .catch((err) => console.error('Failed to load admin:', err));
}, []);

  const base = 'relative flex items-center gap-sm h-[44px] px-md rounded-md text-label text-left w-full';
  return (
    <aside className="w-[248px] shrink-0 sticky top-0 h-screen flex flex-col gap-lg py-lg px-md border-r border-default bg-canvas">
      <div className="px-sm"><Brand /></div>
      <nav className="flex-1 flex flex-col gap-xs">
        {items.map(({ key, label, Icon, to, chevron, children }) => {
          const isActive = key === active;
          return (
            <div key={key}>
              <NavLink
                to={to}
                className={`${base} ${
                  isActive
                    ? 'bg-raised text-primary before:absolute before:left-0 rtl:before:left-auto rtl:before:right-0 before:top-[10px] before:bottom-[10px] before:w-[3px] before:rounded-full before:bg-accent'
                    : 'text-secondary hover:bg-raised hover:text-primary'
                }`}
              >
                <Icon size={18} />{t(`nav.${key}`)}
                {chevron && (
                  <ChevronDown
                    size={16}
                    className={`ms-auto transition-transform ${isActive ? 'rotate-180' : ''}`}
                  />
                )}
              </NavLink>
              {children && isActive && (
                <div className="flex flex-col gap-2xs mt-2xs">
                  {children.map((child) => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      className={({ isActive: childActive }) =>
                        `flex items-center h-[36px] ps-[44px] pe-md rounded-md text-body-sm ${
                          childActive ? 'text-primary' : 'text-secondary hover:text-primary'
                        }`
                      }
                    >
                      {t(child.key)}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="flex items-center gap-sm px-sm">
<Avatar name={admin?.name || 'Admin'} />
        <div className="flex-1 min-w-0 leading-tight">
<p className="text-label text-primary">
  {admin?.name || 'Loading...'}
</p>

<p dir="ltr" className="text-caption text-secondary truncate">
  {admin?.role === 'ADMIN' ? 'Fleet manager' : admin?.role || ''}
  {admin?.companyName ? ` · ${admin.companyName}` : ''}
</p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearSession();
            navigate('/login', { replace: true });
          }}
          aria-label={t('nav.signOut')}
          className="text-secondary hover:text-primary"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
