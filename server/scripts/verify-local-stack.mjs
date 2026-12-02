/**
 * Local API checks for the MOST BENZ CAR development database.
 * Does not print passwords. Does not send email, WhatsApp, or card payments.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildMongoUri } from '../configs/db.js';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(serverDir, '.env');
const api = process.env.API_ORIGIN || 'http://127.0.0.1:3000';

const readEnv = () => {
  const map = new Map();
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"'))
      || (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    map.set(match[1], value);
  }
  return map;
};

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

let guardThrew = false;
try {
  buildMongoUri('mongodb://127.0.0.1:27017/car-rental');
} catch {
  guardThrew = true;
}
assert(guardThrew, 'Database guard did not refuse car-rental');

let remoteThrew = false;
try {
  buildMongoUri('mongodb+srv://user:pass@hdncarrental.example.net/mostbenzcar_dev');
} catch {
  remoteThrew = true;
}
assert(remoteThrew, 'Database guard did not refuse a legacy remote URI');

const env = readEnv();
assert(env.get('MONGODB_URI')?.includes('mostbenzcar_dev'), 'MONGODB_URI is not mostbenzcar_dev');

const health = await fetch(`${api}/health`);
const healthBody = await health.json();
assert(health.ok && healthBody.database === 'connected', `Health failed: ${health.status}`);

const carsRes = await fetch(`${api}/api/user/cars`);
const carsBody = await carsRes.json();
assert(carsRes.ok && carsBody.success && Array.isArray(carsBody.cars) && carsBody.cars.length > 0, 'GET /api/user/cars failed');

const locRes = await fetch(`${api}/api/pickup-locations`);
const locBody = await locRes.json();
assert(locRes.ok && locBody.success && locBody.locations?.length >= 2, 'GET /api/pickup-locations failed');
const airports = locBody.locations.filter((item) => item.locationType === 'airport');
assert(airports.length >= 2, 'Airport pickup locations were not seeded');

const login = async (email, password) => {
  const response = await fetch(`${api}/api/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await response.json();
  return { status: response.status, body };
};

const ownerLogin = await login(env.get('ADMIN_EMAIL'), env.get('ADMIN_PASSWORD'));
assert(ownerLogin.status === 200 && ownerLogin.body.token, `Owner login failed (${ownerLogin.status})`);

const staffLogin = await login(env.get('STAFF_EMAIL'), env.get('STAFF_PASSWORD'));
assert(staffLogin.status === 200 && staffLogin.body.token, `Staff login failed (${staffLogin.status})`);

const superOnOwner = await login(env.get('SUPERADMIN_EMAIL'), env.get('SUPERADMIN_PASSWORD'));
assert(superOnOwner.status === 403 && superOnOwner.body.code === 'USE_SUPERADMIN_LOGIN', 'Super admin was not redirected away from owner login');

const superRes = await fetch(`${api}/api/super-admin/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: env.get('SUPERADMIN_EMAIL'),
    password: env.get('SUPERADMIN_PASSWORD'),
  }),
});
const superBody = await superRes.json();
assert(superRes.ok && superBody.token, `Super admin login failed (${superRes.status})`);

const authGet = async (token, urlPath) => {
  const response = await fetch(`${api}${urlPath}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
};

const staffCars = await authGet(staffLogin.body.token, '/api/owner/cars');
assert(staffCars.status === 200 && staffCars.body.success, `Staff fleet request failed (${staffCars.status})`);

const staffAnalytics = await authGet(staffLogin.body.token, '/api/owner/analytics');
assert(staffAnalytics.status === 403, `Staff analytics should be forbidden, got ${staffAnalytics.status}`);

const staffBookings = await authGet(staffLogin.body.token, '/api/bookings/owner');
assert(staffBookings.status === 200, `Staff bookings failed (${staffBookings.status})`);
const seededVisible = JSON.stringify(staffBookings.body).includes('RES-DEV0001');
assert(seededVisible, 'Staff account cannot see the seeded agency reservation');

const ownerDashboard = await authGet(ownerLogin.body.token, '/api/owner/dashboard');
assert(ownerDashboard.status === 200 && ownerDashboard.body.success !== false, `Owner dashboard failed (${ownerDashboard.status})`);

const invoices = await authGet(ownerLogin.body.token, '/api/invoices');
assert(invoices.status === 200, `Invoices failed (${invoices.status} ${invoices.body.message || ''})`);

const contracts = await authGet(ownerLogin.body.token, '/api/contracts');
assert(contracts.status === 200, `Contracts failed (${contracts.status} ${contracts.body.message || ''})`);

const car = carsBody.cars.find((item) => item.model === 'C 200') || carsBody.cars[0];
const pickup = locBody.locations.find((item) => item.city === 'Casablanca' && item.locationType === 'airport');
const start = new Date();
start.setDate(start.getDate() + 12);
start.setHours(10, 0, 0, 0);
const end = new Date(start);
end.setDate(end.getDate() + 3);
const stamp = (date) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T10:00`;
};

const bookingRes = await fetch(`${api}/api/bookings/create`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    car: car._id,
    pickupDate: stamp(start),
    returnDate: stamp(end),
    fullName: 'Local Dev Tester',
    email: 'dev.booking@example.com',
    phone: '+212612345678',
    pickupLocationId: pickup._id,
    returnLocationId: pickup._id,
    paymentPreference: 'cash',
    notes: '[DEV TEST DATA] Automated local booking. Do not contact this address.',
  }),
});
const bookingBody = await bookingRes.json();
assert(bookingRes.status === 201 && bookingBody.reservationId, `Booking failed (${bookingRes.status}) ${bookingBody.message || ''}`);

const after = await authGet(ownerLogin.body.token, '/api/bookings/owner');
assert(JSON.stringify(after.body).includes(bookingBody.reservationId), 'New reservation is missing from the owner dashboard');

console.log('verify-local-stack: ok');
console.log(`database=mostbenzcar_dev cars=${carsBody.cars.length} locations=${locBody.locations.length} reservation=${bookingBody.reservationId}`);
