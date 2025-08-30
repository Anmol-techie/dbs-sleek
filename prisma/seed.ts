import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed Drivers
  const drivers = await Promise.all([
    prisma.driver.upsert({
      where: { phone: '+971500000001' },
      update: {},
      create: {
        id: 'd1',
        name: 'Rajesh Kumar',
        phone: '+971500000001',
        defaultBusType: '50 Seater',
        defaultCarType: 'Sedan',
        available: true,
        status: 'available',
        currentLocation: 'Dubai Marina',
        rating: 4.8
      }
    }),
    prisma.driver.upsert({
      where: { phone: '+971500000002' },
      update: {},
      create: {
        id: 'd2',
        name: 'Aamir Sheikh',
        phone: '+971500000002',
        defaultBusType: '33 Seater',
        defaultCarType: 'SUV',
        available: true,
        status: 'available',
        currentLocation: 'Al Barsha',
        rating: 4.6
      }
    }),
    prisma.driver.upsert({
      where: { phone: '+971500000003' },
      update: {},
      create: {
        id: 'd3',
        name: 'Fatima Noor',
        phone: '+971500000003',
        defaultBusType: '50 Seater',
        defaultCarType: 'Luxury',
        available: false,
        status: 'on_trip',
        currentLocation: 'Abu Dhabi',
        rating: 4.9
      }
    }),
    prisma.driver.upsert({
      where: { phone: '+971500000004' },
      update: {},
      create: {
        id: 'd4',
        name: 'Ahmed Ali',
        phone: '+971500000004',
        defaultBusType: '33 Seater',
        defaultCarType: 'SUV',
        available: true,
        status: 'available',
        currentLocation: 'Sharjah',
        rating: 4.7
      }
    }),
    prisma.driver.upsert({
      where: { phone: '+971500000005' },
      update: {},
      create: {
        id: 'd5',
        name: 'Sara Khan',
        phone: '+971500000005',
        defaultBusType: '50 Seater',
        defaultCarType: 'Sedan',
        available: true,
        status: 'available',
        currentLocation: 'Dubai Hills',
        rating: 4.5
      }
    })
  ]);

  // Seed Pickups
  const pickups = await Promise.all([
    prisma.pickup.upsert({
      where: { id: 'p1' },
      update: {},
      create: {
        id: 'p1',
        label: 'Khaleej Centre',
        mapUrl: 'https://maps.app.goo.gl/K7QLjczEmMhSQ2Jw6'
      }
    }),
    prisma.pickup.upsert({
      where: { id: 'p2' },
      update: {},
      create: {
        id: 'p2',
        label: 'Al Soor',
        mapUrl: 'https://maps.app.goo.gl/b2TU8cFgHP47EjxB7'
      }
    })
  ]);

  // Seed Buses
  const buses = await Promise.all([
    prisma.bus.upsert({
      where: { id: 'b1' },
      update: {},
      create: {
        id: 'b1',
        type: '50 Seater',
        seats: 50,
        driverId: 'd1',
        number: '1',
        available: false,
        status: 'in_use',
        location: 'Dubai Marina'
      }
    }),
    prisma.bus.upsert({
      where: { id: 'b2' },
      update: {},
      create: {
        id: 'b2',
        type: '50 Seater',
        seats: 50,
        number: '2',
        available: true,
        status: 'available',
        location: 'Al Barsha Depot'
      }
    }),
    prisma.bus.upsert({
      where: { id: 'b3' },
      update: {},
      create: {
        id: 'b3',
        type: '33 Seater',
        seats: 33,
        driverId: 'd2',
        number: '3',
        available: true,
        status: 'available',
        location: 'Sharjah Depot'
      }
    }),
    prisma.bus.upsert({
      where: { id: 'b4' },
      update: {},
      create: {
        id: 'b4',
        type: '50 Seater',
        seats: 50,
        number: '4',
        available: false,
        status: 'maintenance',
        location: 'Service Center'
      }
    }),
    prisma.bus.upsert({
      where: { id: 'b5' },
      update: {},
      create: {
        id: 'b5',
        type: '33 Seater',
        seats: 33,
        number: '5',
        available: true,
        status: 'available',
        location: 'Dubai Hills Depot'
      }
    })
  ]);

  // Seed Cars
  const cars = [
    { id: 'c1', type: 'Rolls Royce Phantom', seats: 4, number: 'RR001', location: 'Dubai Marina', model: 'Phantom', year: 2023, driverId: 'd1' },
    { id: 'c2', type: 'Bentley Flying Spur', seats: 4, driverId: 'd2', number: 'BT001', available: false, status: 'in_use', location: 'Downtown Dubai', model: 'Flying Spur', year: 2023 },
    { id: 'c3', type: 'Mercedes S-Class', seats: 5, number: 'MB001', location: 'Al Barsha', model: 'S580', year: 2023 },
    { id: 'c4', type: 'BMW 7 Series', seats: 5, number: 'BM001', location: 'Dubai Hills', model: '750Li', year: 2023 },
    { id: 'c5', type: 'Audi A8', seats: 5, driverId: 'd3', number: 'AD001', available: false, status: 'maintenance', location: 'Service Center', model: 'A8L', year: 2022 },
    { id: 'c6', type: 'Lexus LS', seats: 5, number: 'LX001', location: 'Sharjah', model: 'LS500h', year: 2023 },
    { id: 'c7', type: 'Rolls Royce Ghost', seats: 4, number: 'RR002', location: 'Abu Dhabi', model: 'Ghost', year: 2023 },
    { id: 'c8', type: 'Bentley Continental GT', seats: 4, driverId: 'd4', number: 'BT002', available: false, status: 'in_use', location: 'Dubai Marina', model: 'Continental GT', year: 2023 }
  ];

  for (const car of cars) {
    await prisma.car.upsert({
      where: { id: car.id },
      update: {},
      create: {
        ...car,
        available: car.available ?? true,
        status: (car.status as any) ?? 'available'
      }
    });
  }

  // Create Trip
  const trip = await prisma.trip.upsert({
    where: { id: 't1' },
    update: {},
    create: {
      id: 't1',
      name: '29-Mar AM',
      date: new Date('2024-03-29T06:00:00Z'),
      depart: new Date('2024-03-29T06:00:00Z'),
      returnTime: new Date('2024-03-29T18:00:00Z'),
      status: 'planned'
    }
  });

  // Connect trip to buses and pickups
  await prisma.tripBus.deleteMany({ where: { tripId: 't1' } });
  await prisma.tripPickup.deleteMany({ where: { tripId: 't1' } });

  await Promise.all([
    prisma.tripBus.createMany({
      data: buses.map(bus => ({ tripId: 't1', busId: bus.id })),
      skipDuplicates: true
    }),
    prisma.tripPickup.createMany({
      data: pickups.map(pickup => ({ tripId: 't1', pickupId: pickup.id })),
      skipDuplicates: true
    })
  ]);

  // Seed Guests
  const guestData = Array.from({ length: 30 }).map((_, i) => ({
    id: `g${i + 1}`,
    name: `Guest ${i + 1}`,
    phone: `+9715${String(1000000 + i)}`,
    lang: (['en', 'hi', 'gu'] as const)[i % 3],
    userType: (['investor', 'customer', 'relative'] as const)[i % 3],
    assignedBusId: i % 3 === 0 ? 'b1' : i % 3 === 1 ? 'b2' : 'b3',
    assignedCarId: i % 3 === 0 ? 'c1' : i % 3 === 1 ? 'c2' : 'c3',
    pickupId: i % 2 === 0 ? 'p1' : 'p2',
    status: 'new' as const
  }));

  for (const guest of guestData) {
    await prisma.guest.upsert({
      where: { id: guest.id },
      update: {},
      create: guest
    });
  }

  // Seed Templates
  const templates = [
    {
      key: 'bus_trip_notice',
      name: 'Bus Trip Notice',
      language: 'en',
      body: 'hi {{name}}! your bus {{bus}} leaves at {{time}}.\npickup: {{pickup}}\nmap: {{map}}\nshow this QR: {{qr}}',
      variables: ['name', 'bus', 'time', 'pickup', 'map', 'qr'],
      category: 'booking',
      status: 'active',
      isActive: true
    },
    {
      key: 'driver_assignment',
      name: 'Driver Assignment',
      language: 'en',
      body: 'Hi {{driver_name}}! You have been assigned {{vehicle_type}} #{{vehicle_number}} for {{trip_name}} at {{departure_time}}. Pickup: {{pickup_location}}.',
      variables: ['driver_name', 'vehicle_type', 'vehicle_number', 'trip_name', 'departure_time', 'pickup_location'],
      category: 'assignment',
      status: 'active',
      isActive: true
    },
    {
      key: 'trip_reminder',
      name: 'Trip Reminder',
      language: 'en',
      body: 'Reminder: Your trip {{trip_name}} is in 30 minutes. Please be at {{pickup_location}} by {{departure_time}}.',
      variables: ['trip_name', 'pickup_location', 'departure_time'],
      category: 'reminder',
      status: 'active',
      isActive: true
    }
  ];

  for (const template of templates) {
    await prisma.template.upsert({
      where: { key: template.key },
      update: {},
      create: template
    });
  }

  console.log('Database has been seeded successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });