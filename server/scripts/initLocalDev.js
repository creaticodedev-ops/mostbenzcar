/**
 * Prepare server/.env and seed the local MOST BENZ CAR database.
 * Idempotent. Refuses any database that is not mostbenzcar*.
 *
 *   node scripts/initLocalDev.js --prepare-only
 *   node scripts/initLocalDev.js
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(serverDir, '.env');
const credentialsPath = path.join(serverDir, '.dev-credentials.local');
const prepareOnly = process.argv.includes('--prepare-only');

const DEV_NOTE = '[DEV TEST DATA] Fictional record. Not a confirmed commercial offering. Replace before production.';
const STAFF_PERMISSIONS = [
  'dashboard',
  'fleet',
  'bookings',
  'customers',
  'locations',
  'calendar',
  'contracts',
];

const strongSecret = (bytes = 48) => crypto.randomBytes(bytes).toString('hex');

const strongPassword = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(24);
  let out = '';
  for (let i = 0; i < 20; i += 1) out += alphabet[bytes[i] % alphabet.length];
  return out;
};

const unquote = (value) => {
  const raw = String(value ?? '').trim();
  if (
    (raw.startsWith('"') && raw.endsWith('"'))
    || (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    return raw.slice(1, -1);
  }
  return raw;
};

const readEnvFile = (file) => {
  if (!fs.existsSync(file)) return new Map();
  const map = new Map();
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    map.set(match[1], unquote(match[2]));
  }
  return map;
};

const quote = (value) => `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

const ensureEnv = () => {
  const current = readEnvFile(envPath);
  const pick = (key, fallback, { min = 0 } = {}) => {
    const existing = current.get(key);
    if (existing && existing.length >= min) return existing;
    return fallback;
  };

  const values = {
    MONGODB_URI: pick('MONGODB_URI', 'mongodb://127.0.0.1:27017/mostbenzcar_dev', { min: 8 }),
    JWT_SECRET: pick('JWT_SECRET', strongSecret(), { min: 32 }),
    CLIENT_URL: pick('CLIENT_URL', 'http://localhost:5173,http://127.0.0.1:5173'),
    PORT: pick('PORT', '3000'),
    NODE_ENV: 'development',
    AGENCY_NAME: 'MOST BENZ CAR',
    CURRENCY: 'MAD',
    MIN_RENTAL_DAYS: pick('MIN_RENTAL_DAYS', '1'),
    TRIAL_DAYS: pick('TRIAL_DAYS', '7'),
    PAYMENT_MODE: pick('PAYMENT_MODE', 'offline'),
    PAYMENT_CURRENCY: 'mad',
    WHATSAPP_BUSINESS_NUMBER: '',
    SMTP_HOST: '',
    SMTP_USER: '',
    SMTP_PASS: '',
    IMAGEKIT_PUBLIC_KEY: current.get('IMAGEKIT_PUBLIC_KEY') || '',
    IMAGEKIT_PRIVATE_KEY: current.get('IMAGEKIT_PRIVATE_KEY') || '',
    IMAGEKIT_URL_ENDPOINT: current.get('IMAGEKIT_URL_ENDPOINT') || '',
    STRIPE_SECRET_KEY: '',
    ADMIN_EMAIL: pick('ADMIN_EMAIL', 'owner@mostbenzcar.local'),
    ADMIN_PASSWORD: pick('ADMIN_PASSWORD', strongPassword(), { min: 12 }),
    ADMIN_NAME: pick('ADMIN_NAME', 'MOST BENZ CAR Admin'),
    SUPERADMIN_EMAIL: pick('SUPERADMIN_EMAIL', 'superadmin@mostbenzcar.local'),
    SUPERADMIN_PASSWORD: pick('SUPERADMIN_PASSWORD', strongPassword(), { min: 12 }),
    SUPERADMIN_NAME: pick('SUPERADMIN_NAME', 'MOST BENZ CAR Super Admin'),
    STAFF_EMAIL: pick('STAFF_EMAIL', 'staff@mostbenzcar.local'),
    STAFF_PASSWORD: pick('STAFF_PASSWORD', strongPassword(), { min: 12 }),
    STAFF_NAME: pick('STAFF_NAME', 'MOST BENZ CAR Staff'),
  };

  if (/hdncar|hdncarrental|americonfort/i.test(values.MONGODB_URI) || !/mostbenzcar/i.test(values.MONGODB_URI)) {
    throw new Error('server/.env MONGODB_URI must be an independent mostbenzcar database.');
  }

  const lines = [
    '# Local MOST BENZ CAR development. Gitignored. Do not commit.',
    '# Temporary passwords. Replace every password before production use.',
    `MONGODB_URI=${values.MONGODB_URI}`,
    `JWT_SECRET=${values.JWT_SECRET}`,
    `CLIENT_URL=${values.CLIENT_URL}`,
    `PORT=${values.PORT}`,
    `NODE_ENV=${values.NODE_ENV}`,
    `AGENCY_NAME=${quote(values.AGENCY_NAME)}`,
    `CURRENCY=${values.CURRENCY}`,
    `MIN_RENTAL_DAYS=${values.MIN_RENTAL_DAYS}`,
    `TRIAL_DAYS=${values.TRIAL_DAYS}`,
    `PAYMENT_MODE=${values.PAYMENT_MODE}`,
    `PAYMENT_CURRENCY=${values.PAYMENT_CURRENCY}`,
    'WHATSAPP_BUSINESS_NUMBER=',
    'SMTP_HOST=',
    'SMTP_PORT=587',
    'SMTP_SECURE=false',
    'SMTP_USER=',
    'SMTP_PASS=',
    `SMTP_FROM=${quote('MOST BENZ CAR <noreply@example.com>')}`,
    `IMAGEKIT_PUBLIC_KEY=${values.IMAGEKIT_PUBLIC_KEY}`,
    `IMAGEKIT_PRIVATE_KEY=${values.IMAGEKIT_PRIVATE_KEY}`,
    `IMAGEKIT_URL_ENDPOINT=${values.IMAGEKIT_URL_ENDPOINT}`,
    'STRIPE_SECRET_KEY=',
    `ADMIN_EMAIL=${values.ADMIN_EMAIL}`,
    `ADMIN_PASSWORD=${quote(values.ADMIN_PASSWORD)}`,
    `ADMIN_NAME=${quote(values.ADMIN_NAME)}`,
    `SUPERADMIN_EMAIL=${values.SUPERADMIN_EMAIL}`,
    `SUPERADMIN_PASSWORD=${quote(values.SUPERADMIN_PASSWORD)}`,
    `SUPERADMIN_NAME=${quote(values.SUPERADMIN_NAME)}`,
    `STAFF_EMAIL=${values.STAFF_EMAIL}`,
    `STAFF_PASSWORD=${quote(values.STAFF_PASSWORD)}`,
    `STAFF_NAME=${quote(values.STAFF_NAME)}`,
    '',
  ];
  fs.writeFileSync(envPath, lines.join('\n'), 'utf8');
  return values;
};

const writeCredentials = (values) => {
  const body = [
    'MOST BENZ CAR — local development credentials',
    `Generated: ${new Date().toISOString()}`,
    '',
    'These passwords are temporary. Replace them before any production use.',
    'This file is gitignored. Do not commit it or send it outside this machine.',
    '',
    'Public website: http://127.0.0.1:5173/',
    'Backend API: http://127.0.0.1:3000/',
    'Health: http://127.0.0.1:3000/health',
    'Administration / staff login: http://127.0.0.1:5173/owner',
    'Super Admin login: http://127.0.0.1:5173/superadmin/login',
    '',
    'Database: mostbenzcar_dev',
    'Agency: MOST BENZ CAR',
    '',
    'Super Admin',
    `  Email: ${values.SUPERADMIN_EMAIL}`,
    `  Password: ${values.SUPERADMIN_PASSWORD}`,
    '  Role: superadmin',
    '  Agency: platform (all agencies)',
    '  Permissions: platform administration, licenses, agency accounts',
    '',
    'Agency Owner / Administrator',
    `  Email: ${values.ADMIN_EMAIL}`,
    `  Password: ${values.ADMIN_PASSWORD}`,
    '  Role: owner',
    '  Agency: MOST BENZ CAR',
    '  Permissions: full agency access (empty permission list means every module)',
    '',
    'Staff',
    `  Email: ${values.STAFF_EMAIL}`,
    `  Password: ${values.STAFF_PASSWORD}`,
    '  Role: owner delegate (there is no separate staff role in the user schema)',
    '  Agency: MOST BENZ CAR, linked to the agency owner',
    `  Permissions: ${STAFF_PERMISSIONS.join(', ')}`,
    '  Denied on purpose: analytics, maintenance, accounting, reports, audit, templates, partners, chauffeurs',
    '',
    'External integrations left disabled: ImageKit, SMTP, WhatsApp, Stripe, Google Analytics.',
    'Restarting the seed does not rotate these passwords.',
    '',
  ].join('\n');
  fs.writeFileSync(credentialsPath, body, 'utf8');
};

const atHour = (daysFromNow, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const seed = async (values) => {
  const bcrypt = (await import('bcrypt')).default;
  const mongoose = (await import('mongoose')).default;
  const { connectMongo } = await import('../configs/db.js');
  const User = (await import('../models/User.js')).default;
  const AgencySettings = (await import('../models/AgencySettings.js')).default;
  const PickupLocation = (await import('../models/PickupLocation.js')).default;
  const Car = (await import('../models/Car.js')).default;
  const GuestCustomer = (await import('../models/GuestCustomer.js')).default;
  const Booking = (await import('../models/Booking.js')).default;
  const Invoice = (await import('../models/Invoice.js')).default;
  const Contract = (await import('../models/Contract.js')).default;
  const Payment = (await import('../models/Payment.js')).default;

  await connectMongo(values.MONGODB_URI);
  if (mongoose.connection.name !== 'mostbenzcar_dev') {
    throw new Error(`Refusing to seed database "${mongoose.connection.name}"`);
  }

  const upsertAccount = async (spec) => {
    const email = spec.email.trim().toLowerCase();
    let user = await User.findOne({ email });
    const password = await bcrypt.hash(spec.password, 10);
    if (!user) {
      user = await User.create({
        name: spec.name,
        email,
        password,
        role: spec.role,
        agencyName: spec.agencyName,
        agencyOwner: spec.agencyOwner || null,
        permissions: spec.permissions,
        accountStatus: 'active',
        licenseStatus: spec.licenseStatus,
        licensedAt: spec.licenseStatus === 'active' ? new Date() : null,
        notes: spec.notes,
      });
      console.log(`Created ${spec.role} ${email}`);
      return user;
    }

    user.name = spec.name;
    user.role = spec.role;
    user.agencyName = spec.agencyName;
    user.agencyOwner = spec.agencyOwner || null;
    user.permissions = spec.permissions;
    user.accountStatus = 'active';
    user.licenseStatus = spec.licenseStatus;
    if (spec.licenseStatus === 'active' && !user.licensedAt) user.licensedAt = new Date();
    user.notes = spec.notes;
    if (process.env.SEED_RESET_PASSWORDS === 'true') user.password = password;
    await user.save();
    console.log(`Updated ${spec.role} ${email} (password unchanged)`);
    return user;
  };

  const superAdmin = await upsertAccount({
    email: values.SUPERADMIN_EMAIL,
    password: values.SUPERADMIN_PASSWORD,
    name: values.SUPERADMIN_NAME,
    role: 'superadmin',
    agencyName: '',
    permissions: [],
    licenseStatus: 'active',
    notes: 'DEV ONLY. Temporary password. Replace before any production use.',
  });

  const owner = await upsertAccount({
    email: values.ADMIN_EMAIL,
    password: values.ADMIN_PASSWORD,
    name: values.ADMIN_NAME,
    role: 'owner',
    agencyName: 'MOST BENZ CAR',
    permissions: [],
    licenseStatus: 'active',
    notes: 'DEV ONLY. Agency owner. Temporary password. Replace before any production use.',
  });

  await upsertAccount({
    email: values.STAFF_EMAIL,
    password: values.STAFF_PASSWORD,
    name: values.STAFF_NAME,
    role: 'owner',
    agencyName: 'MOST BENZ CAR',
    agencyOwner: owner._id,
    permissions: STAFF_PERMISSIONS,
    licenseStatus: 'active',
    notes: 'DEV ONLY. Staff delegate of the MOST BENZ CAR owner. Temporary password. Replace before any production use.',
  });

  await AgencySettings.findOneAndUpdate(
    { owner: owner._id },
    {
      $set: {
        owner: owner._id,
        whatsappReservationNumber: '',
        whatsappConfirmationNumber: '',
        optionalServicesConfigured: true,
        bookingSettings: {
          minRentalDays: 1,
          maxRentalDays: 30,
          advanceBookingDays: 365,
          cancellationPolicyText: DEV_NOTE,
          cancellationFeeType: 'none',
          cancellationFeeValue: 0,
          securityDepositDefault: 0,
          extraDriverAllowed: false,
          extraDriverFeePerDay: 0,
          mileageMode: 'unlimited',
          pickupHoursStart: '08:00',
          pickupHoursEnd: '20:00',
          returnHoursStart: '08:00',
          returnHoursEnd: '20:00',
          pendingReservationExpiryHours: 48,
        },
        optionalServices: [
          {
            key: 'dev-gps',
            icon: 'plus',
            name: {
              en: 'DEV GPS',
              fr: 'GPS DEV',
              es: 'GPS DEV',
            },
            description: {
              en: DEV_NOTE,
              fr: DEV_NOTE,
              es: DEV_NOTE,
            },
            conditions: { en: DEV_NOTE, fr: DEV_NOTE, es: DEV_NOTE },
            pricingType: 'per_day',
            price: 40,
            deposit: null,
            maxQuantity: 1,
            active: true,
            available: true,
            requiresConfirmation: false,
          },
        ],
        companyProfile: {
          name: 'MOST BENZ CAR',
          addressLine1: 'Development fixture — address not confirmed',
          addressLine2: '',
          address: 'Development fixture — address not confirmed',
          phone: '',
          email: '',
          ice: '',
          if: '',
          rc: '',
          accentColor: '#E60216',
          paymentInstructions: 'DEV TEST — do not collect real payments with this configuration.',
          invoiceFooter: DEV_NOTE,
          logoUrl: '',
          stampUrl: '',
          signatureUrl: '',
          combinedStampSignatureUrl: '',
        },
      },
    },
    { upsert: true, new: true },
  );

  const locations = [
    { name: 'Casablanca Airport', city: 'Casablanca', address: `Mohammed V International Airport, Casablanca. ${DEV_NOTE}`, locationType: 'airport', deliveryFee: 0, isActive: true },
    { name: 'Marrakech Airport', city: 'Marrakech', address: `Marrakech Menara Airport. ${DEV_NOTE}`, locationType: 'airport', deliveryFee: 0, isActive: true },
    { name: 'Rabat City Center', city: 'Rabat', address: `Avenue Mohammed V, Rabat. ${DEV_NOTE}`, locationType: 'office', deliveryFee: 0, isActive: true },
    { name: 'Sale Office', city: 'Sale', address: `Boulevard Mohammed VI, Sale. ${DEV_NOTE}`, locationType: 'office', deliveryFee: 0, isActive: true },
  ];
  const savedLocations = [];
  for (const location of locations) {
    savedLocations.push(await PickupLocation.findOneAndUpdate(
      { name: location.name },
      { $set: location },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ));
  }
  const casablanca = savedLocations.find((item) => item.name === 'Casablanca Airport');
  const marrakech = savedLocations.find((item) => item.name === 'Marrakech Airport');

  const vehicleImage = '/brand/mercedes.webp';
  const vehicles = [
    {
      fleetId: 'MBC-DEV-C200',
      vin: 'WDBDEVTESTC200001',
      licensePlate: 'DEV-C200',
      brand: 'Mercedes-Benz',
      model: 'C 200',
      year: 2024,
      category: 'Sedan',
      seating_capacity: 5,
      fuel_type: 'Petrol',
      transmission: 'Automatic',
      pricePerDay: 900,
      securityDeposit: 0,
      locations: ['Casablanca', 'Marrakech'],
      location: 'Casablanca',
      branch: 'Casablanca',
      mileage: 12000,
      description: `Development test sedan. ${DEV_NOTE}`,
      features: ['DEV TEST'],
      status: 'available',
      isAvaliable: true,
    },
    {
      fleetId: 'MBC-DEV-E220',
      vin: 'WDBDEVTESTE220001',
      licensePlate: 'DEV-E220',
      brand: 'Mercedes-Benz',
      model: 'E 220',
      year: 2023,
      category: 'Luxury',
      seating_capacity: 5,
      fuel_type: 'Diesel',
      transmission: 'Automatic',
      pricePerDay: 1100,
      securityDeposit: 0,
      locations: ['Casablanca', 'Marrakech'],
      location: 'Casablanca',
      branch: 'Casablanca',
      mileage: 24000,
      description: `Development test luxury sedan. ${DEV_NOTE}`,
      features: ['DEV TEST'],
      status: 'available',
      isAvaliable: true,
    },
    {
      fleetId: 'MBC-DEV-V250',
      vin: 'WDBDEVTESTV250001',
      licensePlate: 'DEV-V250',
      brand: 'Mercedes-Benz',
      model: 'V 250',
      year: 2022,
      category: 'Van',
      seating_capacity: 7,
      fuel_type: 'Diesel',
      transmission: 'Automatic',
      pricePerDay: 1400,
      securityDeposit: 0,
      locations: ['Casablanca'],
      location: 'Casablanca',
      branch: 'Casablanca',
      mileage: 31000,
      description: `Development test van. ${DEV_NOTE}`,
      features: ['DEV TEST'],
      status: 'available',
      isAvaliable: true,
    },
    {
      fleetId: 'MBC-DEV-GLA',
      vin: 'WDBDEVTESTGLA0001',
      licensePlate: 'DEV-GLA',
      brand: 'Mercedes-Benz',
      model: 'GLA 200',
      year: 2021,
      category: 'SUV',
      seating_capacity: 5,
      fuel_type: 'Petrol',
      transmission: 'Automatic',
      pricePerDay: 800,
      securityDeposit: 0,
      locations: ['Rabat'],
      location: 'Rabat',
      branch: 'Rabat',
      mileage: 45000,
      description: `Development test SUV currently marked in maintenance. ${DEV_NOTE}`,
      features: ['DEV TEST'],
      status: 'maintenance',
      isAvaliable: false,
    },
  ];

  const savedCars = {};
  for (const vehicle of vehicles) {
    savedCars[vehicle.fleetId] = await Car.findOneAndUpdate(
      { owner: owner._id, fleetId: vehicle.fleetId },
      { $set: { ...vehicle, owner: owner._id, image: vehicleImage, images: [vehicleImage] } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  const guests = [
    {
      email: 'amira.dev@example.com',
      name: 'Amira Bennani',
      phone: '+212612300001',
      city: 'Casablanca',
      status: 'regular',
      notes: DEV_NOTE,
      referralCode: 'MBC-DEV01',
    },
    {
      email: 'youssef.dev@example.com',
      name: 'Youssef El Idrissi',
      phone: '+212612300002',
      city: 'Marrakech',
      status: 'new',
      notes: DEV_NOTE,
      referralCode: 'MBC-DEV02',
    },
  ];
  for (const guest of guests) {
    await GuestCustomer.findOneAndUpdate(
      { owner: owner._id, email: guest.email },
      {
        $set: {
          ...guest,
          owner: owner._id,
          totalReservations: 1,
          internalNotes: [{ text: DEV_NOTE, createdAt: new Date() }],
        },
      },
      { upsert: true },
    );
  }

  const eClass = savedCars['MBC-DEV-E220'];
  const van = savedCars['MBC-DEV-V250'];
  const confirmedPickup = atHour(45);
  const confirmedReturn = atHour(48);
  const pendingPickup = atHour(60);
  const pendingReturn = atHour(63);

  const bookingSpecs = [
    {
      reservationId: 'RES-DEV0001',
      car: eClass._id,
      owner: owner._id,
      pickupDate: confirmedPickup,
      returnDate: confirmedReturn,
      status: 'confirmed',
      price: 3300,
      customerName: 'Amira Bennani',
      customerEmail: 'amira.dev@example.com',
      crmKey: 'amira.dev@example.com',
      customerPhone: '+212612300001',
      pickupLocation: 'Casablanca Airport',
      returnLocation: 'Casablanca Airport',
      pickupLocationId: casablanca._id,
      returnLocationId: casablanca._id,
      notes: DEV_NOTE,
      channel: 'walk_in',
      createdBy: owner._id,
      paymentStatus: 'paid',
      paymentPreference: 'cash',
      paymentLedger: [{
        amount: 3300,
        method: 'cash',
        paidAt: new Date(),
        note: DEV_NOTE,
        recordedBy: owner._id,
        source: 'walk_in',
      }],
      priceBreakdown: {
        days: 3,
        pricePerDay: 1100,
        rentalPrice: 3300,
        total: 3300,
        subtotal: 3300,
      },
    },
    {
      reservationId: 'RES-DEV0002',
      car: van._id,
      owner: owner._id,
      pickupDate: pendingPickup,
      returnDate: pendingReturn,
      status: 'pending',
      price: 4200,
      customerName: 'Youssef El Idrissi',
      customerEmail: 'youssef.dev@example.com',
      crmKey: 'youssef.dev@example.com',
      customerPhone: '+212612300002',
      pickupLocation: 'Marrakech Airport',
      returnLocation: 'Marrakech Airport',
      pickupLocationId: marrakech._id,
      returnLocationId: marrakech._id,
      notes: DEV_NOTE,
      channel: 'online',
      paymentStatus: 'pending',
      paymentPreference: 'cash',
      priceBreakdown: {
        days: 3,
        pricePerDay: 1400,
        rentalPrice: 4200,
        total: 4200,
        subtotal: 4200,
      },
    },
  ];

  const savedBookings = {};
  for (const spec of bookingSpecs) {
    savedBookings[spec.reservationId] = await Booking.findOneAndUpdate(
      { reservationId: spec.reservationId },
      { $set: spec },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  const confirmed = savedBookings['RES-DEV0001'];
  await Payment.findOneAndUpdate(
    { booking: confirmed._id },
    {
      $set: {
        booking: confirmed._id,
        user: null,
        amount: 3300,
        currency: 'MAD',
        method: 'cash',
        status: 'paid',
        gateway: 'offline',
        reference: 'DEV-CASH-0001',
      },
    },
    { upsert: true },
  );

  await Invoice.findOneAndUpdate(
    { owner: owner._id, invoiceNumber: 'MBC-DEV-0001' },
    {
      $set: {
        owner: owner._id,
        booking: confirmed._id,
        source: 'booking',
        invoiceNumber: 'MBC-DEV-0001',
        invoiceDate: new Date(),
        currency: 'MAD',
        customerName: 'Amira Bennani',
        customerEmail: 'amira.dev@example.com',
        customerPhone: '+212612300001',
        vehicleBrand: 'Mercedes-Benz',
        vehicleModel: 'E 220',
        vehicleYear: '2023',
        vehiclePlate: 'DEV-E220',
        vehicleType: 'Luxury',
        items: [{
          description: 'DEV TEST rental — not a commercial invoice',
          details: DEV_NOTE,
          quantity: 3,
          unitPrice: 1100,
          discountAmount: 0,
          taxRate: 0,
        }],
        subtotal: 3300,
        discountAmount: 0,
        taxAmount: 0,
        totalAmount: 3300,
        paymentStatus: 'paid',
        paymentMethod: 'cash',
        paymentReference: 'DEV-CASH-0001',
        notes: DEV_NOTE,
        renderedHtml: `<p>${DEV_NOTE}</p>`,
        status: 'draft',
        generatedBy: owner._id,
        createdBy: owner._id,
      },
    },
    { upsert: true },
  );

  await Contract.findOneAndUpdate(
    { owner: owner._id, contractNumber: 'MBC-DEV-0001' },
    {
      $set: {
        owner: owner._id,
        booking: confirmed._id,
        contractNumber: 'MBC-DEV-0001',
        renderedHtml: `<article><h1>MOST BENZ CAR</h1><p>${DEV_NOTE}</p><p>Reservation RES-DEV0001</p></article>`,
        sourceData: { devTestData: true, note: DEV_NOTE },
        status: 'draft',
        generatedBy: owner._id,
        createdBy: owner._id,
      },
    },
    { upsert: true },
  );

  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log(`Seeded database ${mongoose.connection.name}`);
  console.log(`Collections: ${collections.map((item) => item.name).sort().join(', ')}`);
  console.log(`Super admin id ${superAdmin._id} is unused by agency data on purpose.`);
  console.log(`Credentials file: ${credentialsPath}`);
  await mongoose.disconnect();
};

const main = async () => {
  const values = ensureEnv();
  writeCredentials(values);
  if (prepareOnly) {
    console.log(`Prepared ${envPath}`);
    return;
  }
  dotenv.config({ path: envPath });
  await seed(values);
};

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
