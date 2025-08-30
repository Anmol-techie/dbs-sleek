import express from 'express';
import cors from 'cors';
import path from 'path';
import { prisma } from '../lib/prisma.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(process.cwd(), 'dist')));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Guests endpoints
app.get('/api/guests', async (req, res) => {
  try {
    const guests = await prisma.guest.findMany({
      include: {
        assignedBus: true,
        assignedCar: true,
        pickup: true,
        bookings: {
          include: {
            trip: true,
            bus: true,
            car: true,
            pickup: true
          }
        }
      }
    });
    res.json(guests);
  } catch (error) {
    console.error('Error fetching guests:', error);
    res.status(500).json({ error: 'Failed to fetch guests' });
  }
});

app.post('/api/guests', async (req, res) => {
  try {
    const { name, phone, lang, userType, emergencyContact } = req.body;
    const guest = await prisma.guest.create({
      data: {
        name,
        phone,
        lang,
        userType,
        emergencyContact
      }
    });
    res.json(guest);
  } catch (error) {
    console.error('Error creating guest:', error);
    res.status(500).json({ error: 'Failed to create guest' });
  }
});

app.put('/api/guests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const guest = await prisma.guest.update({
      where: { id },
      data: req.body
    });
    res.json(guest);
  } catch (error) {
    console.error('Error updating guest:', error);
    res.status(500).json({ error: 'Failed to update guest' });
  }
});

app.delete('/api/guests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const guest = await prisma.guest.delete({
      where: { id }
    });
    res.json({ success: true, data: guest });
  } catch (error) {
    console.error('Error deleting guest:', error);
    res.status(500).json({ success: false, error: 'Failed to delete guest' });
  }
});

// Trips endpoints
app.get('/api/trips', async (req, res) => {
  try {
    const trips = await prisma.trip.findMany({
      include: {
        buses: {
          include: {
            bus: true
          }
        },
        cars: {
          include: {
            car: true
          }
        },
        pickups: {
          include: {
            pickup: true
          }
        },
        bookings: {
          include: {
            guest: true
          }
        },
        createdBy: true
      }
    });
    res.json(trips);
  } catch (error) {
    console.error('Error fetching trips:', error);
    res.status(500).json({ error: 'Failed to fetch trips' });
  }
});

app.post('/api/trips', async (req, res) => {
  try {
    const { name, date, depart, returnTime, destination, route, maxCapacity } = req.body;
    const trip = await prisma.trip.create({
      data: {
        name,
        date: new Date(date),
        depart: new Date(depart),
        returnTime: returnTime ? new Date(returnTime) : null,
        destination,
        route,
        maxCapacity
      }
    });
    res.json(trip);
  } catch (error) {
    console.error('Error creating trip:', error);
    res.status(500).json({ error: 'Failed to create trip' });
  }
});

// Drivers endpoints
app.get('/api/drivers', async (req, res) => {
  try {
    const { available } = req.query;
    const where = available === 'true' ? { available: true } : {};
    
    const drivers = await prisma.driver.findMany({
      where,
      include: {
        buses: true,
        cars: true,
        notifications: {
          where: { status: 'pending' },
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    res.json(drivers);
  } catch (error) {
    console.error('Error fetching drivers:', error);
    res.status(500).json({ error: 'Failed to fetch drivers' });
  }
});

app.get('/api/drivers/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      return res.json([]);
    }
    
    const drivers = await prisma.driver.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { phone: { contains: q } }
        ]
      },
      take: 10,
      include: {
        buses: true,
        cars: true
      }
    });
    res.json(drivers);
  } catch (error) {
    console.error('Error searching drivers:', error);
    res.status(500).json({ error: 'Failed to search drivers' });
  }
});

app.post('/api/drivers', async (req, res) => {
  try {
    const { name, phone, defaultBusType, defaultCarType, currentLocation } = req.body;
    const driver = await prisma.driver.create({
      data: {
        name,
        phone,
        defaultBusType,
        defaultCarType,
        currentLocation,
        rating: 4.0 // Default rating
      }
    });
    res.json(driver);
  } catch (error) {
    console.error('Error creating driver:', error);
    res.status(500).json({ error: 'Failed to create driver' });
  }
});

app.put('/api/drivers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await prisma.driver.update({
      where: { id },
      data: req.body
    });
    res.json(driver);
  } catch (error) {
    console.error('Error updating driver:', error);
    res.status(500).json({ error: 'Failed to update driver' });
  }
});

// Buses endpoints
app.get('/api/vehicles/buses', async (req, res) => {
  try {
    const { available } = req.query;
    const where = available === 'true' ? { available: true } : {};
    
    const buses = await prisma.bus.findMany({
      where,
      include: {
        driver: true,
        guests: true,
        trips: {
          include: {
            trip: true
          }
        }
      }
    });
    res.json(buses);
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({ error: 'Failed to fetch buses' });
  }
});

app.post('/api/vehicles/buses', async (req, res) => {
  try {
    const { type, seats, number, location } = req.body;
    const bus = await prisma.bus.create({
      data: {
        type,
        seats,
        number,
        location
      }
    });
    res.json(bus);
  } catch (error) {
    console.error('Error creating bus:', error);
    res.status(500).json({ error: 'Failed to create bus' });
  }
});

app.put('/api/vehicles/buses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const bus = await prisma.bus.update({
      where: { id },
      data: req.body
    });
    res.json(bus);
  } catch (error) {
    console.error('Error updating bus:', error);
    res.status(500).json({ error: 'Failed to update bus' });
  }
});

// Cars endpoints
app.get('/api/vehicles/cars', async (req, res) => {
  try {
    const { available } = req.query;
    const where = available === 'true' ? { available: true } : {};
    
    const cars = await prisma.car.findMany({
      where,
      include: {
        driver: true,
        guests: true,
        trips: {
          include: {
            trip: true
          }
        }
      }
    });
    res.json(cars);
  } catch (error) {
    console.error('Error fetching cars:', error);
    res.status(500).json({ error: 'Failed to fetch cars' });
  }
});

app.post('/api/vehicles/cars', async (req, res) => {
  try {
    const { type, seats, number, location, model, year } = req.body;
    const car = await prisma.car.create({
      data: {
        type,
        seats,
        number,
        location,
        model,
        year
      }
    });
    res.json(car);
  } catch (error) {
    console.error('Error creating car:', error);
    res.status(500).json({ error: 'Failed to create car' });
  }
});

app.put('/api/vehicles/cars/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    // Handle empty driverId - convert empty string to null
    if (updateData.driverId === '') {
      updateData.driverId = null;
    }
    
    const car = await prisma.car.update({
      where: { id },
      data: updateData
    });
    res.json(car);
  } catch (error) {
    console.error('Error updating car:', error);
    res.status(500).json({ error: 'Failed to update car' });
  }
});

app.delete('/api/vehicles/cars/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const car = await prisma.car.delete({
      where: { id }
    });
    res.json({ success: true, data: car });
  } catch (error) {
    console.error('Error deleting car:', error);
    res.status(500).json({ success: false, error: 'Failed to delete car' });
  }
});

// Pickups endpoints
app.get('/api/pickups', async (req, res) => {
  try {
    const pickups = await prisma.pickup.findMany({
      include: {
        guests: true,
        bookings: true,
        tripPickups: {
          include: {
            trip: true
          }
        }
      }
    });
    res.json(pickups);
  } catch (error) {
    console.error('Error fetching pickups:', error);
    res.status(500).json({ error: 'Failed to fetch pickups' });
  }
});

app.post('/api/pickups', async (req, res) => {
  try {
    const { label, mapUrl } = req.body;
    const pickup = await prisma.pickup.create({
      data: {
        label,
        mapUrl
      }
    });
    res.json(pickup);
  } catch (error) {
    console.error('Error creating pickup:', error);
    res.status(500).json({ error: 'Failed to create pickup' });
  }
});

// Bookings endpoints
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        guest: true,
        trip: true,
        bus: true,
        car: true,
        pickup: true,
        processedBy: true
      }
    });
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { guestId, tripId, busId, carId, pickupId, status } = req.body;
    const booking = await prisma.booking.create({
      data: {
        guestId,
        tripId,
        busId,
        carId,
        pickupId,
        status
      },
      include: {
        guest: true,
        trip: true,
        bus: true,
        car: true,
        pickup: true
      }
    });
    res.json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Notifications endpoints
app.get('/api/notifications', async (req, res) => {
  try {
    const { driverId } = req.query;
    const where = driverId ? { driverId: driverId as string } : {};
    
    const notifications = await prisma.notification.findMany({
      where,
      include: {
        driver: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

app.post('/api/notifications', async (req, res) => {
  try {
    const { driverId, message, type } = req.body;
    const notification = await prisma.notification.create({
      data: {
        driverId,
        message,
        type
      }
    });
    res.json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ error: 'Failed to create notification' });
  }
});

app.put('/api/notifications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.update({
      where: { id },
      data: req.body
    });
    res.json(notification);
  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Templates endpoints
app.get('/api/templates', async (req, res) => {
  try {
    const { q, active } = req.query;
    let whereClause: any = {};
    
    if (q) {
      whereClause.OR = [
        { name: { contains: q as string, mode: 'insensitive' } },
        { key: { contains: q as string, mode: 'insensitive' } },
        { category: { contains: q as string, mode: 'insensitive' } }
      ];
    }
    
    if (active !== undefined) {
      whereClause.isActive = active === 'true';
    }
    
    const templates = await prisma.template.findMany({
      where: whereClause,
      orderBy: { updatedAt: 'desc' }
    });
    res.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

app.post('/api/templates', async (req, res) => {
  try {
    const { key, name, language, body, variables, category, status, isActive } = req.body;
    const template = await prisma.template.create({
      data: {
        key,
        name,
        language,
        body,
        variables,
        category: category || 'general',
        status: status || 'active',
        isActive: isActive !== false
      }
    });
    res.json(template);
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

app.put('/api/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const template = await prisma.template.update({
      where: { id },
      data: {
        ...req.body,
        lastUsed: req.body.lastUsed || new Date()
      }
    });
    res.json(template);
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

app.delete('/api/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.template.delete({
      where: { id }
    });
    res.json({ ok: true });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

// Trips endpoints
app.get('/api/trips', async (req, res) => {
  try {
    const trips = await prisma.trip.findMany({
      include: {
        buses: { include: { bus: true } },
        cars: { include: { car: true } },
        pickups: { include: { pickup: true } },
        bookings: { include: { guest: true } },
        createdBy: true
      },
      orderBy: { date: 'desc' }
    });
    res.json(trips);
  } catch (error) {
    console.error('Error fetching trips:', error);
    res.status(500).json({ error: 'Failed to fetch trips' });
  }
});

app.post('/api/trips', async (req, res) => {
  try {
    const { name, date, depart, returnTime, destination, route, maxCapacity, busIds, carIds, pickupIds } = req.body;
    
    const trip = await prisma.trip.create({
      data: {
        name,
        date: new Date(date),
        depart: new Date(depart),
        returnTime: returnTime ? new Date(returnTime) : null,
        destination,
        route,
        maxCapacity,
        buses: busIds ? {
          create: busIds.map((busId: string) => ({ busId }))
        } : undefined,
        cars: carIds ? {
          create: carIds.map((carId: string) => ({ carId }))
        } : undefined,
        pickups: pickupIds ? {
          create: pickupIds.map((pickupId: string) => ({ pickupId }))
        } : undefined
      },
      include: {
        buses: { include: { bus: true } },
        cars: { include: { car: true } },
        pickups: { include: { pickup: true } }
      }
    });
    
    res.json(trip);
  } catch (error) {
    console.error('Error creating trip:', error);
    res.status(500).json({ error: 'Failed to create trip' });
  }
});

app.put('/api/trips/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { busIds, carIds, pickupIds, ...tripData } = req.body;
    
    // Update trip and relations
    const trip = await prisma.trip.update({
      where: { id },
      data: {
        ...tripData,
        date: tripData.date ? new Date(tripData.date) : undefined,
        depart: tripData.depart ? new Date(tripData.depart) : undefined,
        returnTime: tripData.returnTime ? new Date(tripData.returnTime) : undefined
      },
      include: {
        buses: { include: { bus: true } },
        cars: { include: { car: true } },
        pickups: { include: { pickup: true } }
      }
    });
    
    res.json(trip);
  } catch (error) {
    console.error('Error updating trip:', error);
    res.status(500).json({ error: 'Failed to update trip' });
  }
});

app.delete('/api/trips/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.trip.delete({
      where: { id }
    });
    res.json({ ok: true });
  } catch (error) {
    console.error('Error deleting trip:', error);
    res.status(500).json({ error: 'Failed to delete trip' });
  }
});

// Pickups endpoints
app.get('/api/pickups', async (req, res) => {
  try {
    const pickups = await prisma.pickup.findMany({
      include: {
        guests: true,
        bookings: { include: { guest: true, trip: true } },
        tripPickups: { include: { trip: true } }
      },
      orderBy: { label: 'asc' }
    });
    res.json(pickups);
  } catch (error) {
    console.error('Error fetching pickups:', error);
    res.status(500).json({ error: 'Failed to fetch pickups' });
  }
});

app.post('/api/pickups', async (req, res) => {
  try {
    const { label, mapUrl } = req.body;
    const pickup = await prisma.pickup.create({
      data: { label, mapUrl }
    });
    res.json(pickup);
  } catch (error) {
    console.error('Error creating pickup:', error);
    res.status(500).json({ error: 'Failed to create pickup' });
  }
});

app.put('/api/pickups/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pickup = await prisma.pickup.update({
      where: { id },
      data: req.body
    });
    res.json(pickup);
  } catch (error) {
    console.error('Error updating pickup:', error);
    res.status(500).json({ error: 'Failed to update pickup' });
  }
});

app.delete('/api/pickups/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.pickup.delete({
      where: { id }
    });
    res.json({ ok: true });
  } catch (error) {
    console.error('Error deleting pickup:', error);
    res.status(500).json({ error: 'Failed to delete pickup' });
  }
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Catch-all handler for SPA in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
  console.log(`📊 Database connected via Prisma`);
});

export default app;