import { create } from 'zustand';
import { nanoid } from 'nanoid';

export type Driver = { 
	id: string; 
	name: string; 
	phone: string; 
	defaultBusType?: string; 
	defaultCarType?: string;
	available?: boolean;
	status?: 'available' | 'on_trip' | 'off_duty';
	currentLocation?: string;
	rating?: number;
};
export type Pickup = { id: string; label: string; mapUrl: string };
export type Bus = { 
	id: string; 
	type: string; 
	seats: number; 
	driverId?: string | null; 
	number?: string;
	available?: boolean;
	status?: 'available' | 'in_use' | 'maintenance';
	location?: string;
};

export type Car = {
	id: string;
	type: string; // 'Sedan', 'SUV', 'Luxury', etc.
	seats: number;
	driverId?: string | null;
	number?: string;
	available?: boolean;
	status?: 'available' | 'in_use' | 'maintenance';
	location?: string;
	model?: string;
	year?: number;
};
export type Trip = { 
	id: string; 
	name: string; 
	date: string; 
	depart: string; 
	returnTime?: string; 
	pickupIds: string[]; 
	busIds: string[];
	status?: 'planned' | 'active' | 'completed' | 'cancelled';
	guestCount?: number;
};
export type Guest = { 
	id: string; 
	name: string; 
	phone: string; 
	lang: 'en' | 'hi' | 'gu'; 
	userType?: 'investor' | 'customer' | 'relative';
	assignedBusId?: string | null; 
	assignedCarId?: string | null;
	pickupId?: string | null; 
	qr?: string; 
	status?: 'new' | 'messaged' | 'boarded' | 'confirmed';
	bookingDate?: string;
	specialRequests?: string;
};
export type Template = { id: string; key: string; name: string; language: string; body: string; variables: string[] };
export type Notification = {
	id: string;
	driverId: string;
	message: string;
	type: 'trip_assignment' | 'schedule_change' | 'general';
	status: 'pending' | 'sent' | 'read';
	createdAt: string;
};
export type Booking = {
	id: string;
	guestId: string;
	tripId: string;
	busId?: string;
	carId?: string;
	pickupId: string;
	status: 'pending' | 'confirmed' | 'cancelled';
	createdAt: string;
	confirmedAt?: string;
};

type State = {
	drivers: Driver[];
	pickups: Pickup[];
	buses: Bus[];
	cars?: Car[];
	trips: Trip[];
	guests: Guest[];
	templates: Template[];
	notifications: Notification[];
	bookings: Booking[];

	addDriver: (d: Omit<Driver, 'id'>) => Driver;
	updateDriver: (id: string, updates: Partial<Driver>) => void;
	searchDrivers: (q: string) => Driver[];
	getAvailableDrivers: () => Driver[];
	
	addBus: (b: Omit<Bus, 'id'>) => Bus;
	updateBus: (id: string, updates: Partial<Bus>) => void;
	getAvailableBuses: () => Bus[];
	
	addCar?: (c: Omit<Car, 'id'>) => Car;
	updateCar?: (id: string, updates: Partial<Car>) => void;
	getAvailableCars?: () => Car[];

	addPickup: (p: Omit<Pickup, 'id'>) => Pickup;
	
	addTrip: (t: Omit<Trip, 'id'>) => Trip;
	updateTrip: (id: string, updates: Partial<Trip>) => void;
	
	addGuest: (g: Omit<Guest, 'id'>) => Guest;
	updateGuest: (id: string, updates: Partial<Guest>) => void;
	
	createBooking: (b: Omit<Booking, 'id' | 'createdAt'>) => Booking;
	confirmBooking: (bookingId: string) => void;
	cancelBooking: (bookingId: string) => void;
	
	addNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => Notification;
	markNotificationRead: (id: string) => void;
	getDriverNotifications: (driverId: string) => Notification[];
};

const initialDrivers: Driver[] = [
	{ id: 'd1', name: 'Rajesh Kumar', phone: '+971500000001', defaultBusType: '50 Seater', defaultCarType: 'Sedan', available: true, status: 'available', currentLocation: 'Dubai Marina', rating: 4.8 },
	{ id: 'd2', name: 'Aamir Sheikh', phone: '+971500000002', defaultBusType: '33 Seater', defaultCarType: 'SUV', available: true, status: 'available', currentLocation: 'Al Barsha', rating: 4.6 },
	{ id: 'd3', name: 'Fatima Noor', phone: '+971500000003', defaultBusType: '50 Seater', defaultCarType: 'Luxury', available: false, status: 'on_trip', currentLocation: 'Abu Dhabi', rating: 4.9 },
	{ id: 'd4', name: 'Ahmed Ali', phone: '+971500000004', defaultBusType: '33 Seater', defaultCarType: 'SUV', available: true, status: 'available', currentLocation: 'Sharjah', rating: 4.7 },
	{ id: 'd5', name: 'Sara Khan', phone: '+971500000005', defaultBusType: '50 Seater', defaultCarType: 'Sedan', available: true, status: 'available', currentLocation: 'Dubai Hills', rating: 4.5 },
];

const initialPickups: Pickup[] = [
	{ id: 'p1', label: 'Khaleej Centre', mapUrl: 'https://maps.app.goo.gl/K7QLjczEmMhSQ2Jw6' },
	{ id: 'p2', label: 'Al Soor', mapUrl: 'https://maps.app.goo.gl/b2TU8cFgHP47EjxB7' },
];

const initialBuses: Bus[] = [
	{ id: 'b1', type: '50 Seater', seats: 50, driverId: 'd1', number: '1', available: false, status: 'in_use', location: 'Dubai Marina' },
	{ id: 'b2', type: '50 Seater', seats: 50, driverId: null, number: '2', available: true, status: 'available', location: 'Al Barsha Depot' },
	{ id: 'b3', type: '33 Seater', seats: 33, driverId: 'd2', number: '3', available: true, status: 'available', location: 'Sharjah Depot' },
	{ id: 'b4', type: '50 Seater', seats: 50, driverId: null, number: '4', available: false, status: 'maintenance', location: 'Service Center' },
	{ id: 'b5', type: '33 Seater', seats: 33, driverId: null, number: '5', available: true, status: 'available', location: 'Dubai Hills Depot' },
];

// 15 Cars for investors, customers, and relatives
const initialCars: Car[] = [
	{ id: 'c1', type: 'Sedan', seats: 5, driverId: null, number: '12345', available: true, status: 'available', location: 'Dubai Marina', model: 'Toyota Camry', year: 2023 },
	{ id: 'c2', type: 'SUV', seats: 7, driverId: 'd1', number: '23456', available: false, status: 'in_use', location: 'Dubai Marina', model: 'Toyota Land Cruiser', year: 2022 },
	{ id: 'c3', type: 'Luxury', seats: 5, driverId: null, number: '34567', available: true, status: 'available', location: 'Downtown Dubai', model: 'Mercedes S-Class', year: 2023 },
	{ id: 'c4', type: 'Sedan', seats: 5, driverId: null, number: '45678', available: true, status: 'available', location: 'Al Barsha', model: 'Honda Accord', year: 2022 },
	{ id: 'c5', type: 'SUV', seats: 7, driverId: 'd2', number: '56789', available: false, status: 'in_use', location: 'Al Barsha', model: 'Nissan Patrol', year: 2023 },
	{ id: 'c6', type: 'Compact', seats: 5, driverId: null, number: '67890', available: true, status: 'available', location: 'Sharjah', model: 'Nissan Altima', year: 2022 },
	{ id: 'c7', type: 'Luxury', seats: 5, driverId: null, number: '78901', available: true, status: 'available', location: 'Dubai Hills', model: 'BMW 7 Series', year: 2023 },
	{ id: 'c8', type: 'SUV', seats: 7, driverId: null, number: '89012', available: true, status: 'available', location: 'JBR', model: 'Ford Explorer', year: 2022 },
	{ id: 'c9', type: 'Sedan', seats: 5, driverId: null, number: '90123', available: true, status: 'available', location: 'Business Bay', model: 'Hyundai Sonata', year: 2023 },
	{ id: 'c10', type: 'Compact', seats: 5, driverId: null, number: '01234', available: true, status: 'available', location: 'Deira', model: 'Kia Optima', year: 2022 },
	{ id: 'c11', type: 'Luxury', seats: 5, driverId: null, number: '11223', available: false, status: 'maintenance', location: 'Service Center', model: 'Audi A8', year: 2023 },
	{ id: 'c12', type: 'SUV', seats: 7, driverId: null, number: '22334', available: true, status: 'available', location: 'Jumeirah', model: 'Chevrolet Tahoe', year: 2022 },
	{ id: 'c13', type: 'Sedan', seats: 5, driverId: null, number: '33445', available: true, status: 'available', location: 'Mirdif', model: 'Volkswagen Passat', year: 2023 },
	{ id: 'c14', type: 'Compact', seats: 5, driverId: null, number: '44556', available: true, status: 'available', location: 'International City', model: 'Mazda 6', year: 2022 },
	{ id: 'c15', type: 'Luxury', seats: 5, driverId: null, number: '55667', available: true, status: 'available', location: 'Palm Jumeirah', model: 'Lexus LS', year: 2023 },
];

const initialTrip: Trip = {
	id: 't1',
	name: '29-Mar AM',
	date: '2024-03-29',
	depart: '06:00',
	returnTime: '18:00',
	pickupIds: initialPickups.map((p) => p.id),
	busIds: initialBuses.map((b) => b.id),
};

const initialGuests: Guest[] = Array.from({ length: 30 }).map((_, i) => ({
	id: `g${i + 1}`,
	name: `Guest ${i + 1}`,
	phone: `+9715${String(1000000 + i)}`,
	lang: (['en', 'hi', 'gu'] as const)[i % 3],
	userType: (['investor', 'customer', 'relative'] as const)[i % 3],
	assignedBusId: i % 3 === 0 ? 'b1' : i % 3 === 1 ? 'b2' : 'b3',
	assignedCarId: i % 3 === 0 ? 'c1' : i % 3 === 1 ? 'c2' : 'c3',
	pickupId: i % 2 === 0 ? 'p1' : 'p2',
	status: 'new',
}));

const initialTemplates: Template[] = [
	{
		id: 'tpl1',
		key: 'bus_trip_notice',
		name: 'bus_trip_notice',
		language: 'en',
		body: 'hi {{1}}! your bus {{2}} leaves at {{3}}.\npickup: {{4}}\nmap: {{5}}\nshow this QR: {{6}}',
		variables: ['name', 'bus', 'time', 'pickup', 'map', 'qr'],
	},
];

export const useMockStore = create<State>((set, get) => ({
	drivers: initialDrivers,
	pickups: initialPickups,
	buses: initialBuses,
	cars: initialCars,
	trips: [initialTrip],
	guests: initialGuests,
	templates: initialTemplates,
	notifications: [],
	bookings: [],

	addDriver: (d) => {
		const driver: Driver = { id: nanoid(8), ...d };
		set((s) => ({ drivers: [driver, ...s.drivers] }));
		return driver;
	},
	updateDriver: (id, updates) => {
		set((s) => ({ drivers: s.drivers.map(d => d.id === id ? { ...d, ...updates } : d) }));
	},
	searchDrivers: (q) => {
		const query = q.trim().toLowerCase();
		if (!query) return get().drivers.slice(0, 5);
		return get().drivers
			.filter((d) => d.name.toLowerCase().includes(query) || d.phone.includes(query))
			.slice(0, 10);
	},
	getAvailableDrivers: () => get().drivers.filter(d => d.available && d.status === 'available'),
	
	addBus: (b) => {
		const bus: Bus = { id: nanoid(8), ...b };
		set((s) => ({ buses: [bus, ...s.buses] }));
		return bus;
	},
	updateBus: (id, updates) => {
		set((s) => ({ buses: s.buses.map(b => b.id === id ? { ...b, ...updates } : b) }));
	},
	getAvailableBuses: () => get().buses.filter(b => b.available && b.status === 'available'),
	
	addCar: (c) => {
		const car: Car = { id: nanoid(8), ...c };
		set((s) => ({ cars: s.cars ? [car, ...s.cars] : [car] }));
		return car;
	},
	updateCar: (id, updates) => {
		set((s) => ({ cars: s.cars ? s.cars.map(c => c.id === id ? { ...c, ...updates } : c) : [] }));
	},
	getAvailableCars: () => get().cars?.filter(c => c.available && c.status === 'available') || [],

	addPickup: (p) => {
		const pickup: Pickup = { id: nanoid(8), ...p };
		set((s) => ({ pickups: [pickup, ...s.pickups] }));
		return pickup;
	},
	
	addTrip: (t) => {
		const trip: Trip = { id: nanoid(8), ...t };
		set((s) => ({ trips: [trip, ...s.trips] }));
		return trip;
	},
	updateTrip: (id, updates) => {
		set((s) => ({ trips: s.trips.map(t => t.id === id ? { ...t, ...updates } : t) }));
	},
	
	addGuest: (g) => {
		const guest: Guest = { id: nanoid(8), ...g };
		set((s) => ({ guests: [guest, ...s.guests] }));
		return guest;
	},
	updateGuest: (id, updates) => {
		set((s) => ({ guests: s.guests.map(g => g.id === id ? { ...g, ...updates } : g) }));
	},
	
	createBooking: (b) => {
		const booking: Booking = { id: nanoid(8), createdAt: new Date().toISOString(), ...b };
		set((s) => ({ bookings: [booking, ...s.bookings] }));
		return booking;
	},
	confirmBooking: (bookingId) => {
		set((s) => ({ 
			bookings: s.bookings.map(b => 
				b.id === bookingId ? { ...b, status: 'confirmed', confirmedAt: new Date().toISOString() } : b
			) 
		}));
	},
	cancelBooking: (bookingId) => {
		set((s) => ({ bookings: s.bookings.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b) }));
	},
	
	addNotification: (n) => {
		const notification: Notification = { id: nanoid(8), createdAt: new Date().toISOString(), ...n };
		set((s) => ({ notifications: [notification, ...s.notifications] }));
		return notification;
	},
	markNotificationRead: (id) => {
		set((s) => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, status: 'read' } : n) }));
	},
	getDriverNotifications: (driverId) => get().notifications.filter(n => n.driverId === driverId),
}));


