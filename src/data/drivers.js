// Constants for A2 Drivers. The live rows come from GET /drivers?search=&view=
// (services/api.js); this file only holds the fixed options and the design sample
// rows used by the /drivers?demo=1 preview.

// The three tabs map 1:1 to the backend's view values (verified live: all 12 rows,
// high_risk 1 row, on_road 3 rows). Any other value falls back to all on the server.
export const views = [
  { value: 'all', label: 'All drivers' },
  { value: 'high', label: 'High risk' },
  { value: 'road', label: 'On the road' },
];

export const viewParams = { all: 'all', high: 'high_risk', road: 'on_road' };

// shift is MORNING / EVENING / NIGHT on the backend.
export const shifts = [
  { value: 'MORNING', label: 'Morning' },
  { value: 'EVENING', label: 'Evening' },
  { value: 'NIGHT', label: 'Night' },
];

// Design sample rows, shown only at /drivers?demo=1 so the screen can be reviewed
// without a login. The real page always reads the API.
// Timestamps are relative to today so the labels read "Today" / "Yesterday" like the Figma screen.
const cairoDay = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const at = (daysAgo, time) => `${cairoDay(daysAgo)}T${time}:00+02:00`;

export const demoDrivers = [
  { id: 'd-01', name: 'Omar Khaled',  lastTripTime: at(0, '08:42'), trips30d: 41, alerts30d: 19, riskScore: 82, riskLevel: 'HIGH',   onTheRoad: true,  inviteStatus: 'ACTIVE' },
  { id: 'd-02', name: 'Youssef Ali',  lastTripTime: at(0, '07:15'), trips30d: 37, alerts30d: 14, riskScore: 74, riskLevel: 'HIGH',   onTheRoad: true,  inviteStatus: 'ACTIVE' },
  { id: 'd-03', name: 'Sara Mahmoud', lastTripTime: at(1, '18:02'), trips30d: 29, alerts30d: 9,  riskScore: 61, riskLevel: 'MEDIUM', onTheRoad: false, inviteStatus: 'ACTIVE' },
  { id: 'd-04', name: 'Karim Nabil',  lastTripTime: at(1, '17:40'), trips30d: 33, alerts30d: 8,  riskScore: 58, riskLevel: 'MEDIUM', onTheRoad: false, inviteStatus: 'ACTIVE' },
  { id: 'd-05', name: 'Ahmed Hassan', lastTripTime: at(0, '08:42'), trips30d: 26, alerts30d: 4,  riskScore: 31, riskLevel: 'LOW',    onTheRoad: true,  inviteStatus: 'ACTIVE' },
  { id: 'd-06', name: 'Nour El-Din',  lastTripTime: at(1, '09:10'), trips30d: 24, alerts30d: 3,  riskScore: 27, riskLevel: 'LOW',    onTheRoad: false, inviteStatus: 'ACTIVE' },
  { id: 'd-07', name: 'Laila Samir',  lastTripTime: at(1, '08:05'), trips30d: 22, alerts30d: 1,  riskScore: 18, riskLevel: 'LOW',    onTheRoad: false, inviteStatus: 'ACTIVE' },
  { id: 'd-08', name: 'Hany Fawzy',   lastTripTime: at(2, '19:30'), trips30d: 19, alerts30d: 1,  riskScore: 15, riskLevel: 'LOW',    onTheRoad: false, inviteStatus: 'ACTIVE' },
  { id: 'd-09', name: 'Mariam Fathy', lastTripTime: null,                        trips30d: null, alerts30d: null, riskScore: null, riskLevel: null, onTheRoad: false, inviteStatus: 'PENDING' },
];
