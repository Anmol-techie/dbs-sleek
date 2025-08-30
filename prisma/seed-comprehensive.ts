import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive Dubai transportation database seed...');
  
  // Clear existing data in proper order (respect foreign key constraints)
  console.log('🧹 Cleaning existing data...');
  await prisma.messageLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.tripPickup.deleteMany({});
  await prisma.tripBus.deleteMany({});
  await prisma.tripCar.deleteMany({});
  await prisma.template.deleteMany({});
  await prisma.guest.deleteMany({});
  await prisma.trip.deleteMany({});
  await prisma.pickup.deleteMany({});
  await prisma.bus.deleteMany({});
  await prisma.car.deleteMany({});
  await prisma.driver.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('👥 Creating system users...');
  
  // Create system users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@dubaitransport.ae',
      password: '$2b$10$hashedpassword', // In real app, use bcrypt
      name: 'Ahmed Al-Mansouri',
      role: 'admin',
      active: true,
    },
  });

  const operatorUser = await prisma.user.create({
    data: {
      email: 'operator@dubaitransport.ae',
      password: '$2b$10$hashedpassword',
      name: 'Fatima Hassan',
      role: 'operator',
      active: true,
    },
  });

  const supervisorUser = await prisma.user.create({
    data: {
      email: 'supervisor@dubaitransport.ae',
      password: '$2b$10$hashedpassword',
      name: 'Mohammed Al-Zahra',
      role: 'operator',
      active: true,
    },
  });

  console.log('🚗 Creating drivers...');

  // Create realistic Dubai drivers
  const driversData = [
    { name: 'Ahmed Hassan Al-Mahmoud', phone: '+971501234567', location: 'Dubai Marina', rating: 4.9, busType: '50 Seater', carType: 'SUV' },
    { name: 'Mohammed Ali Al-Rashid', phone: '+971502345678', location: 'Downtown Dubai', rating: 4.7, busType: '33 Seater', carType: 'Sedan' },
    { name: 'Omar Khalid Al-Zahra', phone: '+971503456789', location: 'Business Bay', rating: 4.8, busType: '25 Seater', carType: 'Luxury' },
    { name: 'Rashid Abdullah Al-Maktoum', phone: '+971504567890', location: 'Dubai Hills', rating: 4.6, busType: '50 Seater', carType: 'SUV' },
    { name: 'Hassan Mohammed Al-Thani', phone: '+971505678901', location: 'Al Barsha', rating: 4.5, busType: '33 Seater', carType: 'Sedan' },
    { name: 'Saeed Ali Al-Mansouri', phone: '+971506789012', location: 'Jumeirah', rating: 4.8, busType: '25 Seater', carType: 'Luxury' },
    { name: 'Khalid Omar Al-Nahyan', phone: '+971507890123', location: 'DIFC', rating: 4.4, busType: '50 Seater', carType: 'SUV' },
    { name: 'Abdullah Rashid Al-Qassimi', phone: '+971508901234', location: 'Dubai South', rating: 4.7, busType: '33 Seater', carType: 'Sedan' }
  ];

  const drivers = [];
  for (let i = 0; i < driversData.length; i++) {
    const driver = await prisma.driver.create({
      data: {
        name: driversData[i].name,
        phone: driversData[i].phone,
        defaultBusType: driversData[i].busType,
        defaultCarType: driversData[i].carType,
        available: i < 6, // First 6 available, last 2 on trips
        status: i < 6 ? 'available' : 'on_trip',
        currentLocation: driversData[i].location,
        rating: driversData[i].rating,
      },
    });
    drivers.push(driver);
  }

  console.log('🚌 Creating buses...');

  // Create realistic Dubai buses
  const busesData = [
    { type: '50 Seater', seats: 50, number: 'DXB-001', location: 'Dubai Marina Depot', driverId: drivers[0].id, status: 'available' },
    { type: '50 Seater', seats: 50, number: 'DXB-002', location: 'Downtown Depot', driverId: drivers[1].id, status: 'available' },
    { type: '33 Seater', seats: 33, number: 'DXB-003', location: 'Business Bay Depot', status: 'available' },
    { type: '33 Seater', seats: 33, number: 'DXB-004', location: 'Dubai Hills Depot', driverId: drivers[2].id, status: 'in_use' },
    { type: '25 Seater', seats: 25, number: 'DXB-005', location: 'Al Barsha Depot', status: 'available' },
    { type: '25 Seater', seats: 25, number: 'DXB-006', location: 'Jumeirah Depot', driverId: drivers[3].id, status: 'available' },
    { type: '50 Seater', seats: 50, number: 'DXB-007', location: 'DIFC Depot', status: 'maintenance' },
    { type: '33 Seater', seats: 33, number: 'DXB-008', location: 'Dubai South Depot', driverId: drivers[4].id, status: 'available' },
    { type: '50 Seater', seats: 50, number: 'DXB-009', location: 'Marina Depot', status: 'available' },
    { type: '25 Seater', seats: 25, number: 'DXB-010', location: 'Downtown Depot', status: 'available' },
  ];

  const buses = [];
  for (const busData of busesData) {
    const bus = await prisma.bus.create({
      data: {
        type: busData.type,
        seats: busData.seats,
        number: busData.number,
        available: busData.status === 'available',
        status: busData.status as any,
        location: busData.location,
        driverId: busData.driverId || null,
      },
    });
    buses.push(bus);
  }

  console.log('🚗 Creating luxury cars...');

  // Create realistic Dubai luxury cars
  const carsData = [
    { type: 'SUV', seats: 7, number: 'D-001', model: 'Toyota Prado', year: 2023, location: 'Dubai Marina', driverId: drivers[0].id, status: 'available' },
    { type: 'Sedan', seats: 5, number: 'D-002', model: 'Toyota Camry', year: 2023, location: 'Downtown Dubai', status: 'available' },
    { type: 'Luxury', seats: 4, number: 'D-003', model: 'Mercedes S-Class', year: 2023, location: 'Business Bay', driverId: drivers[1].id, status: 'in_use' },
    { type: 'SUV', seats: 8, number: 'D-004', model: 'Chevrolet Tahoe', year: 2022, location: 'Dubai Hills', status: 'available' },
    { type: 'Luxury', seats: 4, number: 'D-005', model: 'BMW 7 Series', year: 2023, location: 'Al Barsha', driverId: drivers[2].id, status: 'available' },
    { type: 'SUV', seats: 7, number: 'D-006', model: 'Land Rover Discovery', year: 2023, location: 'Jumeirah', status: 'available' },
    { type: 'Luxury', seats: 4, number: 'D-007', model: 'Audi A8', year: 2023, location: 'DIFC', status: 'maintenance' },
    { type: 'Sedan', seats: 5, number: 'D-008', model: 'Honda Accord', year: 2022, location: 'Dubai South', driverId: drivers[3].id, status: 'available' },
    { type: 'SUV', seats: 8, number: 'D-009', model: 'Ford Expedition', year: 2023, location: 'Marina', status: 'available' },
    { type: 'Luxury', seats: 4, number: 'D-010', model: 'Lexus LS', year: 2023, location: 'Downtown', status: 'available' },
  ];

  const cars = [];
  for (const carData of carsData) {
    const car = await prisma.car.create({
      data: {
        type: carData.type,
        seats: carData.seats,
        number: carData.number,
        model: carData.model,
        year: carData.year,
        available: carData.status === 'available',
        status: carData.status as any,
        location: carData.location,
        driverId: carData.driverId || null,
      },
    });
    cars.push(car);
  }

  console.log('📍 Creating pickup locations...');

  // Create realistic Dubai pickup locations
  const pickupsData = [
    { label: 'Dubai Mall Main Entrance', mapUrl: 'https://maps.app.goo.gl/DubaiMallMainEntrance' },
    { label: 'Mall of the Emirates', mapUrl: 'https://maps.app.goo.gl/MallOfTheEmirates' },
    { label: 'Dubai Marina Walk', mapUrl: 'https://maps.app.goo.gl/DubaiMarinaWalk' },
    { label: 'Business Bay Metro Station', mapUrl: 'https://maps.app.goo.gl/BusinessBayMetro' },
    { label: 'Burj Khalifa Area', mapUrl: 'https://maps.app.goo.gl/BurjKhalifaArea' },
    { label: 'Dubai International Airport T3', mapUrl: 'https://maps.app.goo.gl/DXBTerminal3' },
    { label: 'Al Fahidi Metro Station', mapUrl: 'https://maps.app.goo.gl/AlFahidiMetro' },
    { label: 'Jumeirah Beach Hotel', mapUrl: 'https://maps.app.goo.gl/JumeirahBeachHotel' },
    { label: 'City Centre Deira', mapUrl: 'https://maps.app.goo.gl/CityCentreDeira' },
    { label: 'Ibn Battuta Mall', mapUrl: 'https://maps.app.goo.gl/IbnBattutaMall' },
    { label: 'Dubai Hills Mall', mapUrl: 'https://maps.app.goo.gl/DubaiHillsMall' },
    { label: 'Gold Souk', mapUrl: 'https://maps.app.goo.gl/GoldSouk' },
    { label: 'Atlantis The Palm', mapUrl: 'https://maps.app.goo.gl/AtlantisThePalm' },
    { label: 'Dubai Frame', mapUrl: 'https://maps.app.goo.gl/DubaiFrame' },
    { label: 'Global Village', mapUrl: 'https://maps.app.goo.gl/GlobalVillage' },
  ];

  const pickups = [];
  for (const pickupData of pickupsData) {
    const pickup = await prisma.pickup.create({
      data: {
        label: pickupData.label,
        mapUrl: pickupData.mapUrl,
      },
    });
    pickups.push(pickup);
  }

  console.log('🗓️ Creating trips...');

  // Create realistic Dubai trips
  const tripsData = [
    {
      name: 'Morning City Tour',
      date: new Date('2024-12-01T09:00:00Z'),
      depart: new Date('2024-12-01T09:00:00Z'),
      returnTime: new Date('2024-12-01T18:00:00Z'),
      destination: 'Dubai Creek, Gold Souk, Spice Souk',
      route: 'Dubai Marina → Downtown → Creek → Marina',
      maxCapacity: 50,
      createdById: adminUser.id,
    },
    {
      name: 'Desert Safari Adventure',
      date: new Date('2024-12-02T15:00:00Z'),
      depart: new Date('2024-12-02T15:00:00Z'),
      returnTime: new Date('2024-12-02T22:00:00Z'),
      destination: 'Al Lahbab Desert',
      route: 'Dubai Marina → Desert → Marina',
      maxCapacity: 33,
      createdById: operatorUser.id,
    },
    {
      name: 'Shopping Mall Tour',
      date: new Date('2024-12-03T10:00:00Z'),
      depart: new Date('2024-12-03T10:00:00Z'),
      returnTime: new Date('2024-12-03T16:00:00Z'),
      destination: 'Dubai Mall, Mall of Emirates, City Walk',
      route: 'Marina → Dubai Mall → MOE → City Walk → Marina',
      maxCapacity: 25,
      createdById: adminUser.id,
    },
    {
      name: 'Business District Transfer',
      date: new Date('2024-12-04T08:00:00Z'),
      depart: new Date('2024-12-04T08:00:00Z'),
      returnTime: new Date('2024-12-04T17:00:00Z'),
      destination: 'DIFC, Business Bay, Downtown',
      route: 'Hotels → DIFC → Business Bay → Downtown',
      maxCapacity: 50,
      createdById: supervisorUser.id,
    },
    {
      name: 'Airport Transfer Service',
      date: new Date('2024-12-05T06:00:00Z'),
      depart: new Date('2024-12-05T06:00:00Z'),
      returnTime: new Date('2024-12-05T23:00:00Z'),
      destination: 'Dubai International Airport',
      route: 'Various Pickups → DXB Terminal 3',
      maxCapacity: 33,
      createdById: operatorUser.id,
    },
  ];

  const trips = [];
  for (const tripData of tripsData) {
    const trip = await prisma.trip.create({
      data: {
        name: tripData.name,
        date: tripData.date,
        depart: tripData.depart,
        returnTime: tripData.returnTime,
        status: 'planned',
        destination: tripData.destination,
        route: tripData.route,
        maxCapacity: tripData.maxCapacity,
        createdById: tripData.createdById,
      },
    });
    trips.push(trip);
  }

  console.log('🔗 Creating trip-vehicle and trip-pickup relationships...');

  // Create trip-bus relationships
  await prisma.tripBus.createMany({
    data: [
      { tripId: trips[0].id, busId: buses[0].id },
      { tripId: trips[0].id, busId: buses[1].id },
      { tripId: trips[1].id, busId: buses[2].id },
      { tripId: trips[2].id, busId: buses[4].id },
      { tripId: trips[3].id, busId: buses[0].id },
      { tripId: trips[3].id, busId: buses[7].id },
      { tripId: trips[4].id, busId: buses[3].id },
    ],
  });

  // Create trip-car relationships
  await prisma.tripCar.createMany({
    data: [
      { tripId: trips[0].id, carId: cars[0].id },
      { tripId: trips[1].id, carId: cars[2].id },
      { tripId: trips[2].id, carId: cars[4].id },
      { tripId: trips[3].id, carId: cars[6].id },
      { tripId: trips[4].id, carId: cars[1].id },
      { tripId: trips[4].id, carId: cars[3].id },
    ],
  });

  // Create trip-pickup relationships
  await prisma.tripPickup.createMany({
    data: [
      // Morning City Tour pickups
      { tripId: trips[0].id, pickupId: pickups[0].id }, // Dubai Mall
      { tripId: trips[0].id, pickupId: pickups[2].id }, // Dubai Marina Walk
      { tripId: trips[0].id, pickupId: pickups[7].id }, // Jumeirah Beach Hotel
      
      // Desert Safari pickups
      { tripId: trips[1].id, pickupId: pickups[1].id }, // Mall of Emirates
      { tripId: trips[1].id, pickupId: pickups[2].id }, // Dubai Marina Walk
      
      // Shopping Mall Tour pickups
      { tripId: trips[2].id, pickupId: pickups[3].id }, // Business Bay Metro
      { tripId: trips[2].id, pickupId: pickups[10].id }, // Dubai Hills Mall
      
      // Business District Transfer pickups
      { tripId: trips[3].id, pickupId: pickups[4].id }, // Burj Khalifa Area
      { tripId: trips[3].id, pickupId: pickups[7].id }, // Jumeirah Beach Hotel
      
      // Airport Transfer pickups
      { tripId: trips[4].id, pickupId: pickups[5].id }, // DXB Terminal 3
      { tripId: trips[4].id, pickupId: pickups[0].id }, // Dubai Mall
      { tripId: trips[4].id, pickupId: pickups[2].id }, // Dubai Marina Walk
    ],
  });

  console.log('👥 Creating guests...');

  // Create realistic guests with diverse profiles
  const guestsData = [
    { name: 'Sarah Johnson', phone: '+971551234567', lang: 'en', userType: 'customer', emergencyContact: '+971559876543' },
    { name: 'Raj Patel', phone: '+971552345678', lang: 'en', userType: 'investor', emergencyContact: '+971558765432' },
    { name: 'Fatima Al-Zahra', phone: '+971553456789', lang: 'en', userType: 'relative', emergencyContact: '+971557654321' },
    { name: 'Amit Kumar', phone: '+971554567890', lang: 'hi', userType: 'customer' },
    { name: 'Priya Shah', phone: '+971555678901', lang: 'gu', userType: 'customer' },
    { name: 'Mohammed Hassan', phone: '+971556789012', lang: 'en', userType: 'investor', emergencyContact: '+971556543210' },
    { name: 'Elena Rodriguez', phone: '+971557890123', lang: 'en', userType: 'customer' },
    { name: 'Chen Wei', phone: '+971558901234', lang: 'en', userType: 'relative', emergencyContact: '+971555432109' },
    { name: 'Ahmed Al-Rashid', phone: '+971559012345', lang: 'en', userType: 'investor' },
    { name: 'Olga Petrov', phone: '+971550123456', lang: 'en', userType: 'customer', emergencyContact: '+971554321098' },
    { name: 'Ravi Sharma', phone: '+971551234568', lang: 'hi', userType: 'customer' },
    { name: 'Aisha Patel', phone: '+971552345679', lang: 'gu', userType: 'relative' },
    { name: 'James Wilson', phone: '+971553456780', lang: 'en', userType: 'investor', emergencyContact: '+971553210987' },
    { name: 'Yuki Tanaka', phone: '+971554567891', lang: 'en', userType: 'customer' },
    { name: 'Maria Santos', phone: '+971555678902', lang: 'en', userType: 'relative', emergencyContact: '+971552109876' },
    { name: 'Hassan Mohammed', phone: '+971556789013', lang: 'en', userType: 'investor' },
    { name: 'Sophie Martin', phone: '+971557890124', lang: 'en', userType: 'customer', emergencyContact: '+971551098765' },
    { name: 'Vikram Singh', phone: '+971558901235', lang: 'hi', userType: 'customer' },
    { name: 'Nisha Gupta', phone: '+971559012346', lang: 'gu', userType: 'relative' },
    { name: 'Robert Brown', phone: '+971550123457', lang: 'en', userType: 'investor', emergencyContact: '+971550987654' },
  ];

  const guests = [];
  for (const guestData of guestsData) {
    const guest = await prisma.guest.create({
      data: {
        name: guestData.name,
        phone: guestData.phone,
        lang: guestData.lang as any,
        userType: guestData.userType as any,
        emergencyContact: guestData.emergencyContact,
        status: 'new',
      },
    });
    guests.push(guest);
  }

  console.log('📝 Creating message templates...');

  // Create comprehensive message templates
  const templates = await prisma.template.createMany({
    data: [
      {
        key: 'trip_confirmation_en',
        name: 'Trip Confirmation (English)',
        language: 'en',
        body: 'Hi {{name}}! Your trip "{{tripName}}" is confirmed for {{date}} at {{time}}. Pickup: {{pickup}}. Destination: {{destination}}. Vehicle: {{vehicle}}. Driver: {{driver}}. Show this message to board. Thank you!',
        variables: ['name', 'tripName', 'date', 'time', 'pickup', 'destination', 'vehicle', 'driver'],
      },
      {
        key: 'trip_confirmation_hi',
        name: 'Trip Confirmation (Hindi)',
        language: 'hi',
        body: 'नमस्ते {{name}}! आपकी यात्रा "{{tripName}}" {{date}} को {{time}} बजे की पुष्टि हो गई है। पिकअप: {{pickup}}। गंतव्य: {{destination}}। वाहन: {{vehicle}}। ड्राइवर: {{driver}}। बोर्डिंग के लिए यह संदेश दिखाएं। धन्यवाद!',
        variables: ['name', 'tripName', 'date', 'time', 'pickup', 'destination', 'vehicle', 'driver'],
      },
      {
        key: 'trip_confirmation_gu',
        name: 'Trip Confirmation (Gujarati)',
        language: 'gu',
        body: 'નમસ્તે {{name}}! તમારી પ્રવાસ "{{tripName}}" {{date}} ના {{time}} વાગ્યે પુષ્ટિ થઈ છે। પિકઅપ: {{pickup}}। ગંતવ્ય: {{destination}}। વાહન: {{vehicle}}। ડ્રાઈવર: {{driver}}। બોર્ડિંગ માટે આ સંદેશ બતાવો. આભાર!',
        variables: ['name', 'tripName', 'date', 'time', 'pickup', 'destination', 'vehicle', 'driver'],
      },
      {
        key: 'driver_assignment',
        name: 'Driver Assignment Notification',
        language: 'en',
        body: 'New trip assignment! Trip: {{tripName}} on {{date}} at {{time}}. Passenger: {{passengerName}} ({{phone}}). Pickup: {{pickup}}. Destination: {{destination}}. Vehicle: {{vehicle}}. Please arrive 30 minutes early.',
        variables: ['tripName', 'date', 'time', 'passengerName', 'phone', 'pickup', 'destination', 'vehicle'],
      },
      {
        key: 'trip_reminder',
        name: 'Trip Reminder',
        language: 'en',
        body: 'Reminder: Your trip "{{tripName}}" is tomorrow at {{time}}. Pickup: {{pickup}}. Please be ready 15 minutes early. Contact us if you need any changes.',
        variables: ['tripName', 'time', 'pickup'],
      },
    ],
  });

  console.log('📋 Creating sample bookings...');

  // Create some sample bookings
  const bookings = await prisma.booking.createMany({
    data: [
      {
        guestId: guests[0].id,
        tripId: trips[0].id,
        busId: buses[0].id,
        pickupId: pickups[0].id,
        status: 'confirmed',
        confirmedAt: new Date(),
      },
      {
        guestId: guests[1].id,
        tripId: trips[0].id,
        carId: cars[0].id,
        pickupId: pickups[2].id,
        status: 'confirmed',
        confirmedAt: new Date(),
      },
      {
        guestId: guests[2].id,
        tripId: trips[1].id,
        busId: buses[2].id,
        pickupId: pickups[1].id,
        status: 'pending',
      },
      {
        guestId: guests[3].id,
        tripId: trips[2].id,
        carId: cars[4].id,
        pickupId: pickups[3].id,
        status: 'confirmed',
        confirmedAt: new Date(),
      },
      {
        guestId: guests[4].id,
        tripId: trips[3].id,
        busId: buses[0].id,
        pickupId: pickups[4].id,
        status: 'pending',
      },
    ],
  });

  console.log('🔔 Creating notifications...');

  // Create sample notifications for drivers
  await prisma.notification.createMany({
    data: [
      {
        driverId: drivers[0].id,
        message: 'New trip assignment: Morning City Tour on Dec 1st at 9:00 AM',
        type: 'trip_assignment',
        status: 'pending',
      },
      {
        driverId: drivers[1].id,
        message: 'Vehicle maintenance scheduled for Bus DXB-002 tomorrow',
        type: 'general',
        status: 'pending',
      },
      {
        driverId: drivers[2].id,
        message: 'Schedule change: Desert Safari moved to 4:00 PM',
        type: 'schedule_change',
        status: 'sent',
      },
      {
        driverId: drivers[3].id,
        message: 'New passenger added to Business District Transfer',
        type: 'trip_assignment',
        status: 'read',
      },
    ],
  });

  console.log('✅ Database seeding completed successfully!');
  console.log('');
  console.log('📊 Created:');
  console.log(`   👥 ${driversData.length} Drivers`);
  console.log(`   🚌 ${busesData.length} Buses`);
  console.log(`   🚗 ${carsData.length} Cars`);
  console.log(`   📍 ${pickupsData.length} Pickup Locations`);
  console.log(`   🗓️ ${tripsData.length} Trips`);
  console.log(`   👤 ${guestsData.length} Guests`);
  console.log(`   📝 5 Message Templates`);
  console.log(`   📋 5 Sample Bookings`);
  console.log(`   🔔 4 Notifications`);
  console.log(`   🔐 3 System Users`);
  console.log('');
  console.log('🌍 All data represents realistic Dubai transportation scenarios');
  console.log('🎯 Ready for comprehensive testing!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });