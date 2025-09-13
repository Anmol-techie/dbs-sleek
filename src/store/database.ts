import { create } from 'zustand';
import { apiClient } from '../api/client';
import type { 
  DriverStatus, 
  VehicleStatus, 
  TripStatus, 
  UserType, 
  GuestStatus, 
  Language, 
  NotificationType, 
  NotificationStatus, 
  BookingStatus 
} from '@prisma/client';

export type Driver = { 
	id: string; 
	name: string; 
	phone: string; 
	defaultBusType?: string; 
	defaultCarType?: string;
	available?: boolean;
	status?: DriverStatus;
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
	status?: VehicleStatus;
	location?: string;
};

export type Car = {
	id: string;
	type: string;
	seats: number;
	driverId?: string | null;
	number?: string;
	available?: boolean;
	status?: VehicleStatus;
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
	status?: TripStatus;
	guestCount?: number;
};

export type Guest = { 
	id: string; 
	name: string; 
	phone: string; 
	lang: Language; 
	userType?: UserType;
	assignedBusId?: string | null; 
	assignedCarId?: string | null;
	pickupId?: string | null; 
	qr?: string; 
	status?: GuestStatus;
	bookingDate?: string;
	specialRequests?: string;
};

export type Template = { id: string; key: string; name: string; language: string; body: string; variables: string[] };

export type Notification = {
	id: string;
	driverId: string;
	message: string;
	type: NotificationType;
	status: NotificationStatus;
	createdAt: string;
};

export type Booking = {
	id: string;
	guestId: string;
	tripId: string;
	busId?: string;
	pickupId: string;
	status: BookingStatus;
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

	// Loading states
	loading: boolean;
	
	// Actions
	loadData: () => Promise<void>;
	
	addDriver: (d: Omit<Driver, 'id'>) => Promise<Driver>;
	updateDriver: (id: string, updates: Partial<Driver>) => Promise<void>;
	deleteDriver: (id: string) => Promise<void>;
	searchDrivers: (q: string) => Promise<Driver[]>;
	getAvailableDrivers: () => Driver[];
	
	addBus: (b: Omit<Bus, 'id'>) => Promise<Bus>;
	updateBus: (id: string, updates: Partial<Bus>) => Promise<void>;
	deleteBus: (id: string) => Promise<void>;
	getAvailableBuses: () => Bus[];
	
	addCar?: (c: Omit<Car, 'id'>) => Promise<Car>;
	updateCar?: (id: string, updates: Partial<Car>) => Promise<void>;
	deleteCar?: (id: string) => Promise<void>;
	getAvailableCars?: () => Car[];
	
	addTrip: (t: Omit<Trip, 'id'>) => Promise<Trip>;
	updateTrip: (id: string, updates: Partial<Trip>) => Promise<void>;
	
	addGuest: (g: Omit<Guest, 'id'>) => Promise<Guest>;
	updateGuest: (id: string, updates: Partial<Guest>) => Promise<void>;
	
	createBooking: (b: Omit<Booking, 'id' | 'createdAt'>) => Promise<Booking>;
	confirmBooking: (bookingId: string) => Promise<void>;
	cancelBooking: (bookingId: string) => Promise<void>;
	
	addNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => Promise<Notification>;
	markNotificationRead: (id: string) => Promise<void>;
	getDriverNotifications: (driverId: string) => Notification[];
};

export const useStore = create<State>((set, get) => ({
	drivers: [],
	pickups: [],
	buses: [],
	cars: [],
	trips: [],
	guests: [],
	templates: [],
	notifications: [],
	bookings: [],
	loading: false,

	loadData: async () => {
		set({ loading: true });
		try {
			const [driversRes, pickupsRes, carsRes, tripsRes, guestsRes, notificationsRes, bookingsRes] = await Promise.all([
				apiClient.drivers.getAll(),
				apiClient.pickups.getAll(),
				apiClient.vehicles.getCars(),
				apiClient.trips.getAll(),
				apiClient.guests.getAll(),
				apiClient.notifications.getAll(),
				apiClient.bookings.getAll()
			]);

			// Check if all API calls were successful
			const responses = [driversRes, pickupsRes, carsRes, tripsRes, guestsRes, notificationsRes, bookingsRes];
			const failed = responses.find(r => !r.success);
			if (failed) {
				throw new Error(failed.error || 'Failed to load data');
			}

			const [drivers, pickups, cars, trips, guests, notifications, bookings] = responses.map(r => r.data!);

			// Transform trips to match the expected format
			const transformedTrips = trips.map(trip => ({
				...trip,
				pickupIds: trip.pickups?.map(p => p.pickup.id) || [],
				busIds: []
			}));

			set({
				drivers: drivers.map(d => ({
					...d,
					available: d.available,
					status: d.status
				})),
				pickups,
				buses: [],
				cars: cars?.map(c => ({
					...c,
					available: c.available,
					status: c.status
				})) || [],
				trips: transformedTrips,
				guests: guests.map(g => ({
					...g,
					status: g.status
				})),
				templates: [],
				notifications: notifications.map(n => ({
					...n,
					createdAt: typeof n.createdAt === 'string' ? n.createdAt : n.createdAt.toISOString()
				})),
				bookings: bookings.map(b => ({
					...b,
					createdAt: typeof b.createdAt === 'string' ? b.createdAt : b.createdAt.toISOString(),
					confirmedAt: b.confirmedAt ? (typeof b.confirmedAt === 'string' ? b.confirmedAt : b.confirmedAt.toISOString()) : undefined
				})),
				loading: false
			});
		} catch (error) {
			console.error('Failed to load data:', error);
			set({ loading: false });
		}
	},

	addDriver: async (d) => {
		const response = await apiClient.drivers.create({
			...d,
			status: d.status || 'available'
		});
		if (response.success && response.data) {
			const driver = response.data as Driver;
			set((s) => ({ drivers: [driver, ...s.drivers] }));
			return driver;
		} else {
			throw new Error(response.error || 'Failed to create driver');
		}
	},

	updateDriver: async (id, updates) => {
		const response = await apiClient.drivers.update(id, updates);
		if (response.success && response.data) {
			set((s) => ({ drivers: s.drivers.map(d => d.id === id ? { ...d, ...updates } : d) }));
		} else {
			throw new Error(response.error || 'Failed to update driver');
		}
	},

	searchDrivers: async (q) => {
		const query = q.trim().toLowerCase();
		if (!query) {
			return get().drivers.slice(0, 5);
		}
		
		const response = await apiClient.drivers.search(query);
		if (response.success && response.data) {
			return response.data as Driver[];
		}
		return [];
	},

	getAvailableDrivers: () => get().drivers.filter(d => d.available && d.status === 'available'),

	deleteDriver: async (id) => {
		const response = await apiClient.drivers.delete(id);
		if (!response.success) {
			throw new Error(response.error || 'Failed to delete driver');
		}
		set((s) => ({ drivers: s.drivers.filter(d => d.id !== id) }));
	},

	addBus: async (b) => {
		const response = await apiClient.vehicles.createBus({
			...b,
			status: b.status || 'available'
		});
		if (response.success && response.data) {
			const bus = response.data as Bus;
			set((s) => ({ buses: [bus, ...s.buses] }));
			return bus;
		}
		throw new Error(response.error || 'Failed to add bus');
	},

	updateBus: async (id, updates) => {
		const response = await apiClient.vehicles.updateBus(id, updates);
		if (!response.success) {
			throw new Error(response.error || 'Failed to update bus');
		}
		set((s) => ({ buses: s.buses.map(b => b.id === id ? { ...b, ...updates } : b) }));
	},

	getAvailableBuses: () => get().buses.filter(b => b.available && b.status === 'available'),

	deleteBus: async (id) => {
		const response = await apiClient.vehicles.deleteBus(id);
		if (!response.success) {
			throw new Error(response.error || 'Failed to delete bus');
		}
		set((s) => ({ buses: s.buses.filter(b => b.id !== id) }));
	},

	addCar: async (c) => {
		const response = await apiClient.vehicles.createCar({
			...c,
			status: c.status || 'available'
		});
		if (response.success && response.data) {
			const car = response.data as Car;
			set((s) => ({ cars: s.cars ? [car, ...s.cars] : [car] }));
			return car;
		}
		throw new Error(response.error || 'Failed to add car');
	},

	updateCar: async (id, updates) => {
		const response = await apiClient.vehicles.updateCar(id, updates);
		if (!response.success) {
			throw new Error(response.error || 'Failed to update car');
		}
		set((s) => ({ cars: s.cars ? s.cars.map(c => c.id === id ? { ...c, ...updates } : c) : [] }));
	},

	getAvailableCars: () => get().cars?.filter(c => c.available && c.status === 'available') || [],

	deleteCar: async (id) => {
		const response = await apiClient.vehicles.deleteCar(id);
		if (!response.success) {
			throw new Error(response.error || 'Failed to delete car');
		}
		set((s) => ({ cars: s.cars?.filter(c => c.id !== id) || [] }));
	},

	addTrip: async (t) => {
		const response = await apiClient.trips.create({
			name: t.name,
			date: t.date,
			depart: t.depart,
			returnTime: t.returnTime,
			status: t.status || 'planned',
			guestCount: t.guestCount || 0,
			busIds: t.busIds || [],
			pickupIds: t.pickupIds || []
		});
		
		if (response.success && response.data) {
			set((s) => ({ trips: [response.data, ...s.trips] }));
			return response.data;
		}
		throw new Error(response.error || 'Failed to add trip');
	},

	updateTrip: async (id, updates) => {
		const response = await apiClient.trips.update(id, updates);
		if (!response.success) {
			throw new Error(response.error || 'Failed to update trip');
		}
		set((s) => ({ trips: s.trips.map(t => t.id === id ? { ...t, ...updates } : t) }));
	},

	addGuest: async (g) => {
		const response = await apiClient.guests.create({
			...g,
			status: g.status || 'new'
		});
		if (response.success && response.data) {
			set((s) => ({ guests: [response.data, ...s.guests] }));
			return response.data;
		}
		throw new Error(response.error || 'Failed to add guest');
	},

	updateGuest: async (id, updates) => {
		const response = await apiClient.guests.update(id, updates);
		if (response.success) {
			set((s) => ({ guests: s.guests.map(g => g.id === id ? { ...g, ...updates } : g) }));
		} else {
			throw new Error(response.error || 'Failed to update guest');
		}
	},

	createBooking: async (b) => {
		const response = await apiClient.bookings.create(b);
		if (response.success && response.data) {
			const booking = response.data as Booking;
			set((s) => ({ bookings: [booking, ...s.bookings] }));
			return booking;
		}
		throw new Error(response.error || 'Failed to create booking');
	},

	confirmBooking: async (bookingId) => {
		const response = await apiClient.bookings.update(bookingId, {
			status: 'confirmed',
			confirmedAt: new Date().toISOString()
		});
		if (!response.success) {
			throw new Error(response.error || 'Failed to confirm booking');
		}
		set((s) => ({ 
			bookings: s.bookings.map(b => 
				b.id === bookingId 
					? { ...b, status: 'confirmed', confirmedAt: new Date().toISOString() } 
					: b
			) 
		}));
	},

	cancelBooking: async (bookingId) => {
		const response = await apiClient.bookings.update(bookingId, {
			status: 'cancelled'
		});
		if (!response.success) {
			throw new Error(response.error || 'Failed to cancel booking');
		}
		set((s) => ({ bookings: s.bookings.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b) }));
	},

	addNotification: async (n) => {
		const response = await apiClient.notifications.create(n);
		if (response.success && response.data) {
			const notification = response.data as Notification;
			set((s) => ({ notifications: [notification, ...s.notifications] }));
			return notification;
		}
		throw new Error(response.error || 'Failed to add notification');
	},

	markNotificationRead: async (id) => {
		const response = await apiClient.notifications.markAsRead(id);
		if (!response.success) {
			throw new Error(response.error || 'Failed to mark notification as read');
		}
		set((s) => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, status: 'read' } : n) }));
	},

	getDriverNotifications: (driverId) => get().notifications.filter(n => n.driverId === driverId),
}));