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
 
	defaultCarType?: string;
	available?: boolean;
	status?: DriverStatus;
	currentLocation?: string;
	rating?: number;
};

export type Pickup = { id: string; label: string; mapUrl: string };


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
	status?: TripStatus;
	guestCount?: number;
};

export type Guest = { 
	id: string; 
	name: string; 
	phone: string; 
	lang: Language; 
	userType?: UserType;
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
	pickupId: string;
	status: BookingStatus;
	createdAt: string;
	confirmedAt?: string;
};

type State = {
	drivers: Driver[];
	pickups: Pickup[];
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
	searchDrivers: (q: string) => Promise<Driver[]>;
	getAvailableDrivers: () => Driver[];
	
	addCar?: (c: Omit<Car, 'id'>) => Promise<Car>;
	updateCar?: (id: string, updates: Partial<Car>) => Promise<void>;
	deleteCar?: (id: string) => Promise<void>;
	getAvailableCars?: () => Car[];
	
	addPickup: (p: Omit<Pickup, 'id'>) => Promise<Pickup>;
	
	addTrip: (t: Omit<Trip, 'id'>) => Promise<Trip>;
	updateTrip: (id: string, updates: Partial<Trip>) => Promise<void>;
	
	addGuest: (g: Omit<Guest, 'id'>) => Promise<Guest>;
	updateGuest: (id: string, updates: Partial<Guest>) => Promise<void>;
	deleteGuest: (id: string) => Promise<void>;
	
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
			const [driversRes, pickupsRes, busesRes, carsRes, tripsRes, guestsRes, notificationsRes, bookingsRes] = await Promise.all([
				apiClient.drivers.getAll(),
				apiClient.pickups.getAll(),
				apiClient.vehicles.getBuses(),
				apiClient.vehicles.getCars(),
				apiClient.trips.getAll(),
				apiClient.guests.getAll(),
				apiClient.notifications.getAll(),
				apiClient.bookings.getAll()
			]);

			// Gracefully handle any failed calls without aborting all
			const getSafe = <T,>(res: any, fallback: T): T => (res && res.success && Array.isArray(res.data) ? res.data as T : fallback);
			const drivers = getSafe(driversRes, [] as Driver[]);
			const pickups = getSafe(pickupsRes, [] as Pickup[]);
			const buses = getSafe(busesRes, [] as Bus[]);
			const cars = getSafe(carsRes, [] as Car[]);
			const trips = getSafe(tripsRes, [] as any[]);
			const guests = getSafe(guestsRes, [] as Guest[]);
			const notifications = getSafe(notificationsRes, [] as any[]);
			const bookings = getSafe(bookingsRes, [] as any[]);

			// Transform trips to match the expected format
			const transformedTrips: Trip[] = trips.map((trip: any) => ({
				...trip,
				pickupIds: (trip.pickups || []).map((p: any) => p?.pickup?.id || p?.id).filter(Boolean),
				busIds: (trip.buses || []).map((b: any) => b?.bus?.id || b?.id).filter(Boolean)
			}));

			set({
				drivers: drivers.map((d: any) => ({
					...d,
					available: d.available,
					status: d.status
				})),
				pickups,
				buses: buses.map((b: any) => ({
					...b,
					available: b.available,
					status: b.status
				})),
				cars: (cars || []).map((c: any) => ({
					...c,
					available: c.available,
					status: c.status
				})),
				trips: transformedTrips,
				guests: (guests || []).map((g: any) => ({
					...g,
					status: g.status
				})),
				templates: [],
				notifications: (notifications || []).map((n: any) => ({
					...n,
					createdAt: typeof n.createdAt === 'string' ? n.createdAt : n.createdAt?.toISOString?.() || new Date().toISOString()
				})),
				bookings: (bookings || []).map((b: any) => ({
					...b,
					createdAt: typeof b.createdAt === 'string' ? b.createdAt : b.createdAt?.toISOString?.() || new Date().toISOString(),
					confirmedAt: typeof b.confirmedAt === 'string' ? b.confirmedAt : b.confirmedAt?.toISOString?.()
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
			return response.data;
		}
		return [];
	},

	getAvailableDrivers: () => get().drivers.filter(d => d.available && d.status === 'available'),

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
		throw new Error('Failed to create car');
	},

	updateCar: async (id, updates) => {
		const response = await apiClient.vehicles.updateCar(id, updates);
		if (response.success) {
			set((s) => ({ cars: s.cars ? s.cars.map(c => c.id === id ? { ...c, ...updates } : c) : [] }));
		} else {
			throw new Error('Failed to update car');
		}
	},

	getAvailableCars: () => get().cars?.filter(c => c.available && c.status === 'available') || [],

	deleteCar: async (id) => {
		const response = await apiClient.vehicles.deleteCar(id);
		if (response.success) {
			set((s) => ({ cars: s.cars?.filter(c => c.id !== id) || [] }));
		} else {
			throw new Error('Failed to delete car');
		}
	},

	addPickup: async (p) => {
		const response = await apiClient.pickups.create(p);
		if (response.success && response.data) {
			const pickup = response.data as Pickup;
			set((s) => ({ pickups: [pickup, ...s.pickups] }));
			return pickup;
		}
		throw new Error('Failed to create pickup');
	},

	addTrip: async (t) => {
		// Backend expects ISO DateTime for date/depart/returnTime. Build robustly from strings.
		const toISODate = (dateStr?: string) => {
			if (!dateStr) return undefined;
			try {
				return new Date(dateStr).toISOString();
			} catch {
				return undefined;
			}
		};
		const combineDateTimeToISO = (dateOnly?: string, timeHHmm?: string) => {
			if (!dateOnly) return undefined;
			// If already a full datetime string, just normalize to ISO
			if (dateOnly.includes('T')) {
				try { return new Date(dateOnly).toISOString(); } catch { /* noop */ }
			}
			const time = (timeHHmm || '00:00').slice(0,5);
			try {
				return new Date(`${dateOnly}T${time}:00`).toISOString();
			} catch {
				return undefined;
			}
		};

		const isoDate = dateIncludesTime(t.date) ? toISODate(t.date) : combineDateTimeToISO(t.date, '00:00');
		const isoDepart = dateIncludesTime(t.depart) ? toISODate(t.depart) : combineDateTimeToISO((t.date as string), (t.depart as string));
		const isoReturn = t.returnTime ? (dateIncludesTime(t.returnTime) ? toISODate(t.returnTime) : combineDateTimeToISO((t.date as string), (t.returnTime as string))) : undefined;

		function dateIncludesTime(value?: string) {
			return !!value && value.includes('T');
		}

		const response = await apiClient.trips.create({
			name: t.name,
			date: isoDate,
			depart: isoDepart,
			returnTime: isoReturn,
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
		await prisma.trip.update({
			where: { id },
			data: {
				name: updates.name,
				date: updates.date,
				depart: updates.depart,
				returnTime: updates.returnTime,
				status: updates.status,
				guestCount: updates.guestCount
			}
		});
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

	deleteGuest: async (id) => {
		const response = await apiClient.guests.delete(id);
		if (response.success) {
			set((s) => ({ guests: s.guests.filter(g => g.id !== id) }));
		} else {
			throw new Error('Failed to delete guest');
		}
	},

	createBooking: async (b) => {
		const booking = await prisma.booking.create({
			data: b
		});
		const bookingWithDates = {
			...booking,
			createdAt: booking.createdAt.toISOString(),
			confirmedAt: booking.confirmedAt?.toISOString()
		};
		set((s) => ({ bookings: [bookingWithDates, ...s.bookings] }));
		return bookingWithDates;
	},

	confirmBooking: async (bookingId) => {
		await prisma.booking.update({
			where: { id: bookingId },
			data: { 
				status: 'confirmed',
				confirmedAt: new Date()
			}
		});
		set((s) => ({ 
			bookings: s.bookings.map(b => 
				b.id === bookingId 
					? { ...b, status: 'confirmed', confirmedAt: new Date().toISOString() } 
					: b
			) 
		}));
	},

	cancelBooking: async (bookingId) => {
		await prisma.booking.update({
			where: { id: bookingId },
			data: { status: 'cancelled' }
		});
		set((s) => ({ bookings: s.bookings.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b) }));
	},

	addNotification: async (n) => {
		const notification = await prisma.notification.create({
			data: n
		});
		const notificationWithDate = {
			...notification,
			createdAt: notification.createdAt.toISOString()
		};
		set((s) => ({ notifications: [notificationWithDate, ...s.notifications] }));
		return notificationWithDate;
	},

	markNotificationRead: async (id) => {
		await prisma.notification.update({
			where: { id },
			data: { status: 'read' }
		});
		set((s) => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, status: 'read' } : n) }));
	},

	getDriverNotifications: (driverId) => get().notifications.filter(n => n.driverId === driverId),
}));