// Sample rows for the design previews at /trips/:id?demo=1 and /drivers/:id?demo=1,
// so both screens can be reviewed without a login. The real pages always read the API.

const cairoDay = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const at = (daysAgo, time) => `${cairoDay(daysAgo)}T${time}:00+02:00`;

export const demoTrips = [
  {
    id: 't1',
    driverId: 'd-01',
    status: 'COMPLETED',
    startTime: at(0, '08:12'),
    endTime: at(0, '09:04'),
    distanceKm: 34.2,
    riskScore: 82,
    riskLevel: 'HIGH',
    drowsinessEvents: 5,
    phoneUseEvents: 3,
  },
  {
    id: 't2',
    driverId: 'd-01',
    status: 'COMPLETED',
    startTime: at(1, '17:40'),
    endTime: at(1, '18:26'),
    distanceKm: 27.8,
    riskScore: 64,
    riskLevel: 'MEDIUM',
    drowsinessEvents: 2,
    phoneUseEvents: 1,
  },
  {
    id: 't3',
    driverId: 'd-01',
    status: 'COMPLETED',
    startTime: at(2, '07:05'),
    endTime: at(2, '07:51'),
    distanceKm: 30.1,
    riskScore: 38,
    riskLevel: 'LOW',
    drowsinessEvents: 1,
    phoneUseEvents: 0,
  },
];

export const demoEvents = {
  t1: [
    { type: 'EYE_CLOSURE', time: at(0, '08:31'), durationSeconds: 2.4, severity: 'HIGH' },
    { type: 'PHONE_USE', time: at(0, '08:36'), durationSeconds: 8, severity: 'HIGH' },
    { type: 'HEAD_NOD', time: at(0, '08:41'), durationSeconds: 1.6, severity: 'MEDIUM' },
    { type: 'YAWN', time: at(0, '08:47'), durationSeconds: 3.2, severity: 'LOW' },
    { type: 'EYE_CLOSURE', time: at(0, '08:52'), durationSeconds: 2.1, severity: 'HIGH' },
    { type: 'PHONE_USE', time: at(0, '08:58'), durationSeconds: 5, severity: 'MEDIUM' },
  ],
  t2: [
    { type: 'YAWN', time: at(1, '17:58'), durationSeconds: 2.8, severity: 'LOW' },
    { type: 'PHONE_USE', time: at(1, '18:11'), durationSeconds: 6, severity: 'MEDIUM' },
  ],
  t3: [{ type: 'YAWN', time: at(2, '07:33'), durationSeconds: 2.2, severity: 'LOW' }],
};
