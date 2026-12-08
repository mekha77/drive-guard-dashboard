// Sample data for A3 Alerts – History. Same numbers as the Figma screen:
// 47 alerts in the week 14 - 20 Oct, 60 drivers, 9 rows on the first page.
//
// The backend has no alerts endpoint yet, so the page reads the constants below
// through getAlertHistory(). When the endpoint lands, that function is the only
// place to change, for example:
//   return apiRequest('/alerts?from=2026-10-14&to=2026-10-20&driverIds=...&types=...&severities=...')

// The mock is drawn for the week that ends on Tuesday 20 Oct, so every date on
// the page is measured from this day and the sample stays in the design's week.
export const DEMO_TODAY = '2026-10-20T09:00:00+03:00';

export const ALERT_TYPES = [
  { value: 'DROWSINESS', label: 'Drowsiness' },
  { value: 'PHONE_USE', label: 'Phone use' },
];

export const SEVERITIES = [
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
];

export const DATE_RANGES = [
  { value: 'TODAY', label: 'Today' },
  { value: 'WEEK', label: 'Last 7 days' },
  { value: 'MONTH', label: 'Last 30 days' },
];

// 60 drivers on the fleet. The first seven are the ones with alerts this week.
const driverNames = [
  'Omar Khaled', 'Youssef Ali', 'Sara Mahmoud', 'Karim Nabil', 'Ahmed Hassan', 'Laila Samir', 'Nour El-Din',
  'Mahmoud Adel', 'Mostafa Ibrahim', 'Hassan Farouk', 'Dina Fathy', 'Amr Saleh', 'Hoda Kamal', 'Tarek Mansour',
  'Rania Youssef', 'Sherif Gamal', 'Nada Ezz', 'Walid Shokry', 'Aya Ramadan', 'Hany Magdy', 'Salma Nabil',
  'Islam Fouad', 'Menna Tarek', 'Khaled Zaki', 'Rasha Amin', 'Ahmed Sobhy', 'Nourhan Adel', 'Yasser Helmy',
  'Fatma Samy', 'Marwan Alaa', 'Yasmin Hatem', 'Emad Ragab', 'Doaa Sherif', 'Basel Hany', 'Heba Mostafa',
  'Osama Nabil', 'Mariam Fouad', 'Ziad Amin', 'Rana Khaled', 'Mohamed Ashraf', 'Nada Hany', 'Amr Khairy',
  'Shaimaa Adel', 'Galal Hassan', 'Aya Tarek', 'Sameh Roshdy', 'Nesma Kamal', 'Fady Younan', 'Nour Said',
  'Mina Wagih', 'Rami Ezzat', 'Salma Fikry', 'Ashraf Kamel', 'Dalia Sobhy', 'Hazem Fathy', 'Nour Hassan',
  'Ehab Mounir', 'Yara Adel', 'Seif Eldin', 'Amira Nabil',
];

export const drivers = driverNames.map((name, i) => ({
  id: `drv-${String(i + 1).padStart(3, '0')}`,
  name,
}));

// Newest first. The first nine rows are the ones drawn on the Figma screen.
export const alerts = [
  { id: 'alt-01', at: '2026-10-20T08:57:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-1042' },
  { id: 'alt-02', at: '2026-10-20T08:51:00+03:00', driverId: 'drv-003', type: 'PHONE_USE', severity: 'MEDIUM', tripId: 'TRP-1039' },
  { id: 'alt-03', at: '2026-10-20T07:40:00+03:00', driverId: 'drv-002', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-1035' },
  { id: 'alt-04', at: '2026-10-19T18:22:00+03:00', driverId: 'drv-004', type: 'PHONE_USE', severity: 'MEDIUM', tripId: 'TRP-1028' },
  { id: 'alt-05', at: '2026-10-19T17:58:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-1026' },
  { id: 'alt-06', at: '2026-10-19T07:31:00+03:00', driverId: 'drv-005', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-1019' },
  { id: 'alt-07', at: '2026-10-18T19:05:00+03:00', driverId: 'drv-006', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-1014' },
  { id: 'alt-08', at: '2026-10-18T07:12:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'HIGH', tripId: 'TRP-1008' },
  { id: 'alt-09', at: '2026-10-17T16:48:00+03:00', driverId: 'drv-007', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-1003' },

  { id: 'alt-10', at: '2026-10-17T16:20:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'MEDIUM', tripId: 'TRP-1002' },
  { id: 'alt-11', at: '2026-10-17T15:55:00+03:00', driverId: 'drv-003', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-1001' },
  { id: 'alt-12', at: '2026-10-17T09:30:00+03:00', driverId: 'drv-002', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0997' },
  { id: 'alt-13', at: '2026-10-17T08:10:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-0994' },
  { id: 'alt-14', at: '2026-10-17T07:22:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'MEDIUM', tripId: 'TRP-0992' },
  { id: 'alt-15', at: '2026-10-17T06:45:00+03:00', driverId: 'drv-004', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-0990' },

  { id: 'alt-16', at: '2026-10-16T19:40:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'HIGH', tripId: 'TRP-0986' },
  { id: 'alt-17', at: '2026-10-16T18:50:00+03:00', driverId: 'drv-002', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-0984' },
  { id: 'alt-18', at: '2026-10-16T18:05:00+03:00', driverId: 'drv-003', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-0981' },
  { id: 'alt-19', at: '2026-10-16T17:20:00+03:00', driverId: 'drv-003', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0979' },
  { id: 'alt-20', at: '2026-10-16T09:15:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0972' },
  { id: 'alt-21', at: '2026-10-16T08:40:00+03:00', driverId: 'drv-002', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0970' },
  { id: 'alt-22', at: '2026-10-16T08:02:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-0968' },
  { id: 'alt-23', at: '2026-10-16T07:35:00+03:00', driverId: 'drv-003', type: 'PHONE_USE', severity: 'MEDIUM', tripId: 'TRP-0966' },
  { id: 'alt-24', at: '2026-10-16T06:55:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0964' },
  { id: 'alt-25', at: '2026-10-16T06:20:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0962' },

  { id: 'alt-26', at: '2026-10-15T19:05:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-0958' },
  { id: 'alt-27', at: '2026-10-15T18:30:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0956' },
  { id: 'alt-28', at: '2026-10-15T18:10:00+03:00', driverId: 'drv-003', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0955' },
  { id: 'alt-29', at: '2026-10-15T17:45:00+03:00', driverId: 'drv-002', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0953' },
  { id: 'alt-30', at: '2026-10-15T09:40:00+03:00', driverId: 'drv-003', type: 'PHONE_USE', severity: 'HIGH', tripId: 'TRP-0947' },
  { id: 'alt-31', at: '2026-10-15T08:55:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-0944' },
  { id: 'alt-32', at: '2026-10-15T08:20:00+03:00', driverId: 'drv-003', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-0942' },
  { id: 'alt-33', at: '2026-10-15T07:10:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0939' },
  { id: 'alt-34', at: '2026-10-15T07:05:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0938' },
  { id: 'alt-35', at: '2026-10-15T06:35:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0936' },
  { id: 'alt-36', at: '2026-10-15T06:10:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'HIGH', tripId: 'TRP-0935' },

  { id: 'alt-37', at: '2026-10-14T19:20:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'MEDIUM', tripId: 'TRP-0931' },
  { id: 'alt-38', at: '2026-10-14T18:10:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0929' },
  { id: 'alt-39', at: '2026-10-14T17:35:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0927' },
  { id: 'alt-40', at: '2026-10-14T17:05:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'MEDIUM', tripId: 'TRP-0926' },
  { id: 'alt-41', at: '2026-10-14T09:20:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'HIGH', tripId: 'TRP-0921' },
  { id: 'alt-42', at: '2026-10-14T08:45:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'HIGH', tripId: 'TRP-0919' },
  { id: 'alt-43', at: '2026-10-14T08:10:00+03:00', driverId: 'drv-001', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0917' },
  { id: 'alt-44', at: '2026-10-14T07:50:00+03:00', driverId: 'drv-003', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0916' },
  { id: 'alt-45', at: '2026-10-14T07:15:00+03:00', driverId: 'drv-002', type: 'PHONE_USE', severity: 'LOW', tripId: 'TRP-0914' },
  { id: 'alt-46', at: '2026-10-14T06:50:00+03:00', driverId: 'drv-001', type: 'DROWSINESS', severity: 'HIGH', tripId: 'TRP-0913' },
  { id: 'alt-47', at: '2026-10-14T06:30:00+03:00', driverId: 'drv-002', type: 'DROWSINESS', severity: 'LOW', tripId: 'TRP-0912' },
];

// The one read the page does. Swap the body for an api call when the endpoint exists.
export function getAlertHistory() {
  return { alerts, drivers, today: DEMO_TODAY };
}
