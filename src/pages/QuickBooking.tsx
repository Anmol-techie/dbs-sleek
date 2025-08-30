import React from 'react';
import { 
	Box, Button, Card, CardContent, Stack, TextField, Typography, 
	MenuItem, Alert, Chip, Grid, Paper, Divider, Dialog, DialogTitle, 
	DialogContent, DialogActions, IconButton
} from '@mui/material';
import { useStore } from '../store/database';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import SmsIcon from '@mui/icons-material/Sms';
import PersonIcon from '@mui/icons-material/Person';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import SendIcon from '@mui/icons-material/Send';
import AddIcon from '@mui/icons-material/Add';
import EventIcon from '@mui/icons-material/Event';
import PlaceIcon from '@mui/icons-material/Place';
import CloseIcon from '@mui/icons-material/Close';
import RealGoogleMap from '../components/RealGoogleMap';
import DubaiPhoneInput from '../components/DubaiPhoneInput';
import DubaiCarInput from '../components/DubaiCarInput';
import TripConfirmationSystem from '../components/TripConfirmationSystem';
import ContactPicker from '../components/ContactPicker';
import LocationAutocomplete, { LocationData } from '../components/LocationAutocomplete';
import { sendWhatsAppMessage, sendSMSMessage, getMessageTemplates } from '../utils/messaging';

const QuickBooking: React.FC = () => {
	const { 
		guests, trips, pickups, drivers, buses, cars,
		getAvailableDrivers, getAvailableBuses, getAvailableCars,
		createBooking, addNotification, updateGuest, updateDriver, updateBus, updateCar,
		addGuest, addTrip, addDriver, addBus, addCar, addPickup, loadData, loading
	} = useStore();

	// Load data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);

	// Debug: Log when guests are loaded
	React.useEffect(() => {
		console.log('Guests loaded:', guests.length, 'guests');
		if (guests.length > 0) {
			console.log('Sample guest:', guests[0]);
		}
	}, [guests]);
	
	const [selectedGuest, setSelectedGuest] = React.useState('');
	const [selectedTrip, setSelectedTrip] = React.useState('');
	const [selectedPickup, setSelectedPickup] = React.useState<LocationData | null>(null);
	const [destination, setDestination] = React.useState<LocationData | null>(null);
	const [assignedDriver, setAssignedDriver] = React.useState('');
	const [assignedBus, setAssignedBus] = React.useState('');
	const [assignedCar, setAssignedCar] = React.useState('');
	const [guestMessage, setGuestMessage] = React.useState('');
	const [driverMessage, setDriverMessage] = React.useState('');
	const [bookingComplete, setBookingComplete] = React.useState(false);
	const [showConfirmation, setShowConfirmation] = React.useState(false);
	const [tripConfirmationData, setTripConfirmationData] = React.useState<any>(null);
	
	// Modal states
	const [modals, setModals] = React.useState({
		guest: false,
		trip: false,
		driver: false,
		vehicle: false,
		contacts: false
	});
	
	// Form states for modals
	const [newGuest, setNewGuest] = React.useState({
		name: '', phone: '', lang: 'en' as 'en' | 'hi' | 'gu', userType: 'customer' as 'investor' | 'customer' | 'relative'
	});
	const [newTrip, setNewTrip] = React.useState({
		name: '', date: '', depart: '', returnTime: ''
	});
	const [newDriver, setNewDriver] = React.useState({
		name: '', phone: '', defaultBusType: '50 Seater', currentLocation: ''
	});
	const [newVehicle, setNewVehicle] = React.useState({
		type: '50 Seater', seats: 50, number: '', location: ''
	});
	const [newPickup, setNewPickup] = React.useState({
		label: '', mapUrl: ''
	});
	
	const availableDrivers = getAvailableDrivers();
	const availableBuses = getAvailableBuses();
	const availableCars = getAvailableCars ? getAvailableCars() : [];
	
	const selectedGuestData = guests.find(g => g.id === selectedGuest);
	const selectedTripData = trips.find(t => t.id === selectedTrip);
	const selectedPickupData = selectedPickup;
	const selectedDriverData = drivers.find(d => d.id === assignedDriver);
	const selectedBusData = buses.find(b => b.id === assignedBus);
	const selectedCarData = (cars || []).find(c => c.id === assignedCar);

	// Auto-assign driver and vehicle when trip is selected
	React.useEffect(() => {
		if (selectedTrip && !assignedDriver && availableDrivers.length > 0) {
			// Smart assignment: prefer drivers with higher ratings and closer location
			const bestDriver = availableDrivers.sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
			setAssignedDriver(bestDriver.id);
			
			// Auto-assign compatible car, fallback to bus
			const compatibleCar = availableCars.find(car => 
				car.type === bestDriver.defaultCarType || !car.driverId
			);
			if (compatibleCar) {
				setAssignedCar(compatibleCar.id);
			} else {
				const compatibleBus = availableBuses.find(bus => 
					bus.type === bestDriver.defaultBusType || !bus.driverId
				);
				if (compatibleBus) {
					setAssignedBus(compatibleBus.id);
				}
			}
		}
	}, [selectedTrip, availableDrivers, availableBuses, availableCars, assignedDriver]);

	// Auto-generate messages when all details are filled
	React.useEffect(() => {
		if (selectedGuestData && selectedTripData && selectedPickupData && selectedDriverData && selectedBusData && destination) {
			// Generate guest message
			const guestMsg = `Hi ${selectedGuestData.name}! 🚌

Your trip "${selectedTripData.name}" is confirmed!

📅 Date: ${selectedTripData.date}
🕕 Departure: ${selectedTripData.depart}
🚏 Pickup: ${selectedPickupData?.address || selectedPickupData?.name || 'Not specified'}
🎯 Destination: ${destination?.address || destination?.name || 'Not specified'}
🚌 Bus: #${selectedBusData.number} (${selectedBusData.type})
👨‍✈️ Driver: ${selectedDriverData.name}

Please be ready 15 minutes before departure time. Show this message to board the bus.

Thank you! 🙏`;

			// Generate driver message
			const driverMsg = `New Assignment! 🚌

Trip: ${selectedTripData.name}
Date: ${selectedTripData.date}
Departure: ${selectedTripData.depart}

👤 Passenger: ${selectedGuestData.name} (${selectedGuestData.phone})
🚏 Pickup: ${selectedPickupData?.address || selectedPickupData?.name || 'Not specified'}
🎯 Destination: ${destination?.address || destination?.name || 'Not specified'}
🚌 Vehicle: Bus #${selectedBusData.number}

Please arrive at pickup location 30 minutes early.

Safe travels! 🛣️`;

			setGuestMessage(guestMsg);
			setDriverMessage(driverMsg);
		}
	}, [selectedGuestData, selectedTripData, selectedPickupData, selectedDriverData, selectedBusData, destination]);

	// Auto-generate messages when car is assigned
	React.useEffect(() => {
		if (selectedGuestData && selectedTripData && selectedPickupData && selectedDriverData && selectedCarData && destination) {
			const guestMsg = `Hi ${selectedGuestData.name}! 🚗

		Your trip "${selectedTripData.name}" is confirmed!

		📅 Date: ${selectedTripData.date}
		🕕 Departure: ${selectedTripData.depart}
		🚏 Pickup: ${selectedPickupData?.address || selectedPickupData?.name || 'Not specified'}
		🎯 Destination: ${destination?.address || destination?.name || 'Not specified'}
		🚗 Vehicle: ${selectedCarData.number} (${selectedCarData.type})
		👨‍✈️ Driver: ${selectedDriverData.name}

		Please be ready 15 minutes before departure time. Show this message to board the vehicle.

		Thank you! 🙏`;

			const driverMsg = `New Assignment! 🚗

		Trip: ${selectedTripData.name}
		Date: ${selectedTripData.date}
		Departure: ${selectedTripData.depart}

		👤 Passenger: ${selectedGuestData.name} (${selectedGuestData.phone})
		🚏 Pickup: ${selectedPickupData?.address || selectedPickupData?.name || 'Not specified'}
		🎯 Destination: ${destination?.address || destination?.name || 'Not specified'}
		🚗 Vehicle: ${selectedCarData.number} (${selectedCarData.type})

		Please arrive at pickup location 30 minutes early.

		Safe travels! 🛣️`;

			setGuestMessage(guestMsg);
			setDriverMessage(driverMsg);
		}
	}, [selectedGuestData, selectedTripData, selectedPickupData, selectedDriverData, selectedCarData, destination]);

	const handleCompleteBooking = () => {
		if (!selectedGuest || !selectedTrip || !selectedPickup || !destination || !assignedDriver || (!assignedCar && !assignedBus)) {
			return;
		}

		// Prepare trip confirmation data
		const tripData = {
			id: `trip-${Date.now()}`,
			name: selectedTripData?.name || '',
			date: selectedTripData?.date || '',
			depart: selectedTripData?.depart || '',
			returnTime: selectedTripData?.returnTime,
			guest: {
				name: selectedGuestData?.name || '',
				phone: selectedGuestData?.phone || ''
			},
			driver: {
				name: selectedDriverData?.name || '',
				phone: selectedDriverData?.phone || ''
			},
			vehicle: {
				number: (selectedCarData?.number || selectedBusData?.number || ''),
				type: (selectedCarData?.type || selectedBusData?.type || '')
			},
			pickup: {
				label: selectedPickupData?.name || selectedPickupData?.address || 'Unknown pickup'
			},
			destination: destination?.name || destination?.address || 'Unknown destination'
		};

		setTripConfirmationData(tripData);
		setShowConfirmation(true);
	};

	const handleConfirmTrip = async () => {
		if (!selectedGuest || !selectedTrip || !selectedPickup || !destination || !assignedDriver || (!assignedCar && !assignedBus)) {
			return;
		}

		// Create pickup location if it doesn't exist
		let pickupId: string;
		const existingPickup = pickups.find(p => 
			p.label.toLowerCase() === selectedPickup.name.toLowerCase() ||
			p.label.toLowerCase() === selectedPickup.address.toLowerCase()
		);
		
		if (existingPickup) {
			pickupId = existingPickup.id;
		} else {
			const newPickup = await addPickup({
				label: selectedPickup.name || selectedPickup.address,
				mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedPickup.address)}`
			});
			pickupId = newPickup.id;
		}

		// Create booking
		createBooking({
			guestId: selectedGuest,
			tripId: selectedTrip,
			busId: assignedBus || undefined,
			carId: assignedCar || undefined,
			pickupId: pickupId,
			status: 'confirmed'
		});

		// Update guest with assignment
		updateGuest(selectedGuest, {
			assignedBusId: assignedBus || undefined,
			assignedCarId: assignedCar || undefined,
			pickupId: pickupId,
			status: 'confirmed'
		});

		// Update driver status
		updateDriver(assignedDriver, {
			status: 'on_trip',
			available: false
		});

		// Update vehicle status
		if (assignedCar && updateCar) {
			updateCar(assignedCar, {
				status: 'in_use',
				available: false,
				driverId: assignedDriver
			});
		} else if (assignedBus) {
			updateBus(assignedBus, {
				status: 'in_use',
				available: false,
				driverId: assignedDriver
			});
		}

		// Send notifications
		addNotification({
			driverId: assignedDriver,
			message: `New trip assignment: ${selectedGuestData?.name} on ${selectedTripData?.name}`,
			type: 'trip_assignment',
			status: 'pending'
		});

		setShowConfirmation(false);
		setBookingComplete(true);
	};

	const handleRejectTrip = () => {
		// Reset the booking
		resetBooking();
		setShowConfirmation(false);
	};

	const resetBooking = () => {
		setSelectedGuest('');
		setSelectedTrip('');
		setSelectedPickup(null);
		setDestination(null);
		setAssignedDriver('');
		setAssignedBus('');
		setAssignedCar('');
		setGuestMessage('');
		setDriverMessage('');
		setBookingComplete(false);
	};

	// Modal handlers
	const openModal = (type: keyof typeof modals) => {
		setModals(prev => ({ ...prev, [type]: true }));
	};

	const closeModal = (type: keyof typeof modals) => {
		setModals(prev => ({ ...prev, [type]: false }));
	};

	const handleAddGuest = async () => {
		if (!newGuest.name || !newGuest.phone) return;
		const guest = await addGuest({
			name: newGuest.name,
			phone: newGuest.phone,
			lang: newGuest.lang,
			status: 'new'
		});
		if (guest) setSelectedGuest(guest.id);
		setNewGuest({ name: '', phone: '', lang: 'en', userType: 'customer' });
		closeModal('guest');
	};

	const handleSelectContact = (contact: { name: string; phone: string }) => {
		setNewGuest(prev => ({
			...prev,
			name: contact.name,
			phone: contact.phone
		}));
		closeModal('contacts');
	};

	const handleAddTrip = () => {
		if (!newTrip.name || !newTrip.date || !newTrip.depart) return;
		const trip = addTrip({
			name: newTrip.name,
			date: newTrip.date,
			depart: newTrip.depart,
			returnTime: newTrip.returnTime,
			pickupIds: [],
			busIds: []
		});
		setSelectedTrip(trip.id);
		setNewTrip({ name: '', date: '', depart: '', returnTime: '' });
		closeModal('trip');
	};

	const handleAddDriver = () => {
		if (!newDriver.name || !newDriver.phone) return;
		addDriver({
			name: newDriver.name,
			phone: newDriver.phone,
			defaultBusType: newDriver.defaultBusType,
			available: true,
			status: 'available',
			currentLocation: newDriver.currentLocation,
			rating: 4.0
		});
		setNewDriver({ name: '', phone: '', defaultBusType: '50 Seater', currentLocation: '' });
		closeModal('driver');
	};

	const handleAddVehicle = () => {
		if (!newVehicle.number) return;
		// Create both a car and a fallback bus for flexibility
		if (addCar) {
			addCar({
				type: 'Sedan',
				seats: 5,
				number: newVehicle.number,
				available: true,
				status: 'available',
				location: newVehicle.location
			});
		} else {
			addBus({
				type: newVehicle.type,
				seats: newVehicle.seats,
				number: newVehicle.number,
				available: true,
				status: 'available',
				location: newVehicle.location
			});
		}
		setNewVehicle({ type: '50 Seater', seats: 50, number: '', location: '' });
		closeModal('vehicle');
	};


	if (bookingComplete) {
		return (
			<Stack spacing={4}>
				<Box sx={{ 
					background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
					borderRadius: 3,
					p: 4,
					color: 'white',
					textAlign: 'center'
				}}>
					<Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
						🎉 Booking Complete!
					</Typography>
					<Typography variant="h6" sx={{ opacity: 0.9 }}>
						Trip assigned successfully. Messages are ready to send!
					</Typography>
				</Box>

				<Grid container spacing={3}>
					<Grid item xs={12} md={6}>
						<Card sx={{ height: '100%' }}>
							<CardContent>
								<Stack spacing={2}>
									<Stack direction="row" spacing={2} alignItems="center">
										<PersonIcon color="primary" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>
											Guest Message
										</Typography>
									</Stack>
									<Paper sx={{ p: 2, bgcolor: '#f9fafb', borderRadius: 2 }}>
										<Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
											{guestMessage}
										</Typography>
									</Paper>
									<Stack direction="row" spacing={2}>
										<Button 
											variant="contained" 
											startIcon={<WhatsAppIcon />}
											fullWidth
											onClick={() => sendWhatsAppMessage(selectedGuestData?.phone || '', guestMessage)}
											sx={{ 
												background: '#25D366',
												'&:hover': { background: '#22C55E' }
											}}
										>
											Send WhatsApp
										</Button>
										<Button 
											variant="outlined" 
											startIcon={<SmsIcon />}
											fullWidth
											onClick={() => sendSMSMessage(selectedGuestData?.phone || '', guestMessage)}
										>
											Send SMS
										</Button>
									</Stack>
								</Stack>
							</CardContent>
						</Card>
					</Grid>

					<Grid item xs={12} md={6}>
						<Card sx={{ height: '100%' }}>
							<CardContent>
								<Stack spacing={2}>
									<Stack direction="row" spacing={2} alignItems="center">
										<DirectionsCarIcon color="primary" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>
											Driver Message
										</Typography>
									</Stack>
									<Paper sx={{ p: 2, bgcolor: '#f9fafb', borderRadius: 2 }}>
										<Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
											{driverMessage}
										</Typography>
									</Paper>
									<Stack direction="row" spacing={2}>
										<Button 
											variant="contained" 
											startIcon={<WhatsAppIcon />}
											fullWidth
											onClick={() => sendWhatsAppMessage(selectedDriverData?.phone || '', driverMessage)}
											sx={{ 
												background: '#25D366',
												'&:hover': { background: '#22C55E' }
											}}
										>
											Send WhatsApp
										</Button>
										<Button 
											variant="outlined" 
											startIcon={<SmsIcon />}
											fullWidth
											onClick={() => sendSMSMessage(selectedDriverData?.phone || '', driverMessage)}
										>
											Send SMS
										</Button>
									</Stack>
								</Stack>
							</CardContent>
						</Card>
					</Grid>
				</Grid>

				<Stack direction="row" spacing={2} justifyContent="center">
					<Button variant="outlined" onClick={resetBooking} size="large">
						Create Another Booking
					</Button>
					<Button variant="contained" onClick={() => window.print()} size="large">
						Print Confirmation
					</Button>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack spacing={4}>
			<Box sx={{ 
				background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
				borderRadius: 3,
				p: 4,
				color: 'white'
			}}>
				<Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
					⚡ Quick Car Booking
				</Typography>
				<Typography variant="h6" sx={{ opacity: 0.9 }}>
					Easy 5-step flow: Guest → Booking → Pickup → Destination → Auto-assign Car & Driver
				</Typography>
			</Box>

			<Grid container spacing={3}>
				<Grid item xs={12} md={8}>
					<Card>
						<CardContent sx={{ p: 4 }}>
							<Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
								📋 Booking Details
							</Typography>
							
							<Stack spacing={3}>
								{/* Step 1: Select Guest */}
								<Box>
									<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
										<Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
											1. Select Guest
										</Typography>
										<Button
											size="small"
											variant="outlined"
											startIcon={<AddIcon />}
											onClick={() => openModal('guest')}
											sx={{ ml: 'auto' }}
										>
											Add New Guest
										</Button>
									</Stack>
									<TextField
										select
										fullWidth
										label="Choose Guest"
										value={selectedGuest}
										onChange={(e) => setSelectedGuest(e.target.value)}
										disabled={loading}
										helperText={loading ? "Loading guests..." : `${guests.length} guests available`}
									>
										{guests.length === 0 ? (
											<MenuItem disabled>
												{loading ? "Loading guests..." : "No guests available"}
											</MenuItem>
										) : (
											guests.map((guest) => (
												<MenuItem key={guest.id} value={guest.id}>
													{guest.name} - {guest.phone} ({guest.lang})
												</MenuItem>
											))
										)}
									</TextField>
								</Box>

								{selectedGuest && (
									<>
										{/* Step 2: Select Trip */}
										<Box>
											<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
												<Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
													2. Select Trip
												</Typography>
												<Button
													size="small"
													variant="outlined"
													startIcon={<AddIcon />}
													onClick={() => openModal('trip')}
													sx={{ ml: 'auto' }}
												>
													Add New Trip
												</Button>
											</Stack>
											<TextField
												select
												fullWidth
												label="Choose Trip"
												value={selectedTrip}
												onChange={(e) => setSelectedTrip(e.target.value)}
												disabled={loading}
												helperText={loading ? "Loading trips..." : `${trips.length} trips available`}
											>
												{trips.length === 0 ? (
													<MenuItem disabled>
														{loading ? "Loading trips..." : "No trips available"}
													</MenuItem>
												) : (
													trips.map((trip) => (
														<MenuItem key={trip.id} value={trip.id}>
															{trip.name} - {new Date(trip.date).toLocaleDateString()} at {new Date(trip.depart).toLocaleTimeString()}
														</MenuItem>
													))
												)}
											</TextField>
										</Box>
									</>
								)}

								{selectedTrip && (
									<>
										{/* Step 3: Select Pickup */}
										<Box>
											<Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
												3. Pickup Location
											</Typography>
											<LocationAutocomplete
												label="Pickup Location"
												placeholder="Search for pickup location... (e.g. Dubai Marina)"
												value={selectedPickup}
												onChange={setSelectedPickup}
												helperText="Start typing to see address suggestions"
											/>
										</Box>
									</>
								)}

								{selectedPickup && (
									<>
										{/* Step 4: Destination */}
										<Box>
											<Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
												4. Drop Location
											</Typography>
											<LocationAutocomplete
												label="Drop Location / Destination"
												placeholder="Search for destination... (e.g. Dubai Mall)"
												value={destination}
												onChange={setDestination}
												helperText="Start typing to see address suggestions"
											/>
										</Box>
									</>
								)}

								{selectedPickup && destination && (
									<Box>
										<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
											<Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
												5. Auto-Assigned Resources
											</Typography>
											<Stack direction="row" spacing={1} sx={{ ml: 'auto' }}>
												<Button
													size="small"
													variant="outlined"
													startIcon={<AddIcon />}
													onClick={() => openModal('driver')}
												>
													Add Driver
												</Button>
												<Button
													size="small"
													variant="outlined"
													startIcon={<AddIcon />}
													onClick={() => openModal('vehicle')}
												>
													Add Vehicle
												</Button>
											</Stack>
										</Stack>
										{assignedDriver && (assignedBus || assignedCar) ? (
											<Stack spacing={2}>
												<Alert severity="success">
													✅ Driver and vehicle automatically assigned based on availability and compatibility!
												</Alert>
												<Paper sx={{ p: 2, bgcolor: '#f0f9ff', border: '1px solid #0ea5e9' }}>
													<Stack spacing={1}>
														<Typography><strong>Driver:</strong> {selectedDriverData?.name} (Rating: ⭐ {selectedDriverData?.rating})</Typography>
														<Typography><strong>Vehicle:</strong> {selectedCarData ? `${selectedCarData.number} - ${selectedCarData.type}` : selectedBusData ? `Bus #${selectedBusData.number} - ${selectedBusData.type}` : ''}</Typography>
														<Typography><strong>Driver Location:</strong> {selectedDriverData?.currentLocation}</Typography>
													</Stack>
												</Paper>
											</Stack>
										) : (
											<Stack spacing={2}>
												<Alert severity="warning">
													No available drivers or vehicles found for this trip!
												</Alert>
												<Alert severity="info">
													💡 Use the "Add Driver" or "Add Vehicle" buttons above to create new resources quickly!
												</Alert>
											</Stack>
										)}
									</Box>
								)}
							</Stack>
						</CardContent>
					</Card>

					{/* Full-width Map Section */}
					{selectedPickupData && destination && (
						<Card sx={{ mt: 3 }}>
							<CardContent>
								<Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
									🗺️ Route Visualization
								</Typography>
								<RealGoogleMap 
									pickup={{
										name: selectedPickupData.name,
										address: selectedPickupData.address
									}}
									destination={destination}
									height={260}
								/>
							</CardContent>
						</Card>
					)}
				</Grid>

				<Grid item xs={12} md={4}>
					<Card sx={{ 
						background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
						border: '1px solid #e5e7eb',
						position: 'sticky',
						top: 20
					}}>
						<CardContent>
							<Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
								📊 Summary
							</Typography>
							
							{selectedGuestData && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary">Guest</Typography>
									<Typography variant="body1" sx={{ fontWeight: 600 }}>
										{selectedGuestData.name}
									</Typography>
									<Typography variant="body2" color="text.secondary">
										{selectedGuestData.phone}
									</Typography>
								</Box>
							)}

							{selectedTripData && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary">Trip</Typography>
									<Typography variant="body1" sx={{ fontWeight: 600 }}>
										{selectedTripData.name}
									</Typography>
									<Typography variant="body2" color="text.secondary">
										{selectedTripData.date} at {selectedTripData.depart}
									</Typography>
								</Box>
							)}

							{selectedPickupData && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary">Pickup</Typography>
									<Typography variant="body1" sx={{ fontWeight: 600 }}>
										{selectedPickupData.name}
									</Typography>
								</Box>
							)}

							{destination && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary">Destination</Typography>
									<Typography variant="body1" sx={{ fontWeight: 600 }}>
										{destination?.name || destination?.address || 'Unknown destination'}
									</Typography>
								</Box>
							)}

							<Divider sx={{ my: 2 }} />

							{/* Map Section */}
							{(selectedPickupData || destination) && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
										Route Preview
									</Typography>
									<RealGoogleMap 
										pickup={selectedPickupData ? {
											name: selectedPickupData.name,
											address: selectedPickupData.address
										} : undefined}
										destination={destination || undefined}
										height={160}
									/>
								</Box>
							)}

							<Button 
								variant="contained" 
								fullWidth 
								size="large"
								startIcon={<SendIcon />}
								onClick={handleCompleteBooking}
								disabled={!selectedGuest || !selectedTrip || !selectedPickup || !destination || !assignedDriver || (!assignedCar && !assignedBus)}
								sx={{
									py: 1.5,
									background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
									'&:hover': {
										background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
									}
								}}
							>
								Complete Booking & Generate Messages
							</Button>
						</CardContent>
					</Card>
				</Grid>
			</Grid>

			{/* Add Guest Modal */}
			<Dialog open={modals.guest} onClose={() => closeModal('guest')} maxWidth="sm" fullWidth>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<PersonIcon />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Add New Guest
						</Typography>
					</Stack>
					<IconButton onClick={() => closeModal('guest')} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Stack spacing={2} sx={{ mt: 1 }}>
						{/* Quick Contact Access for Mobile Users */}
						<Alert severity="info" sx={{ display: { xs: 'flex', md: 'none' } }}>
							<Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%', justifyContent: 'space-between' }}>
								<Typography variant="body2">
									📱 Quick add from your phone contacts
								</Typography>
								<Button
									variant="contained"
									size="small"
									onClick={() => openModal('contacts')}
									sx={{ 
										background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
										minWidth: 'auto',
										px: 2
									}}
								>
									📞 Contacts
								</Button>
							</Stack>
						</Alert>
						
						<TextField
							fullWidth
							label="Guest Name"
							value={newGuest.name}
							onChange={(e) => setNewGuest(prev => ({ ...prev, name: e.target.value }))}
							placeholder="Enter guest name"
						/>
						<DubaiPhoneInput
							fullWidth
							value={newGuest.phone}
							onChange={(phone) => setNewGuest(prev => ({ ...prev, phone }))}
						/>
						<Stack direction="row" spacing={2}>
							<TextField
								select
								fullWidth
								label="Language"
								value={newGuest.lang}
								onChange={(e) => setNewGuest(prev => ({ ...prev, lang: e.target.value as any }))}
							>
								<MenuItem value="en">English</MenuItem>
								<MenuItem value="hi">Hindi</MenuItem>
								<MenuItem value="gu">Gujarati</MenuItem>
							</TextField>
							<TextField
								select
								fullWidth
								label="User Type"
								value={newGuest.userType}
								onChange={(e) => setNewGuest(prev => ({ ...prev, userType: e.target.value as any }))}
							>
								<MenuItem value="investor">👔 Investor</MenuItem>
								<MenuItem value="customer">👤 Customer</MenuItem>
								<MenuItem value="relative">👨‍👩‍👧‍👦 Relative</MenuItem>
							</TextField>
						</Stack>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => closeModal('guest')}>Cancel</Button>
					<Button 
						variant="contained" 
						onClick={handleAddGuest}
						disabled={!newGuest.name || !newGuest.phone}
					>
						Add Guest
					</Button>
				</DialogActions>
			</Dialog>

			{/* Add Trip Modal */}
			<Dialog open={modals.trip} onClose={() => closeModal('trip')} maxWidth="sm" fullWidth>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<EventIcon />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Add New Trip
						</Typography>
					</Stack>
					<IconButton onClick={() => closeModal('trip')} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Stack spacing={2} sx={{ mt: 1 }}>
						<TextField
							fullWidth
							label="Trip Name"
							value={newTrip.name}
							onChange={(e) => setNewTrip(prev => ({ ...prev, name: e.target.value }))}
							placeholder="e.g. Morning Trip"
						/>
						<TextField
							fullWidth
							type="date"
							label="Date"
							value={newTrip.date}
							onChange={(e) => setNewTrip(prev => ({ ...prev, date: e.target.value }))}
							InputLabelProps={{ shrink: true }}
						/>
						<Stack direction="row" spacing={2}>
							<TextField
								fullWidth
								type="time"
								label="Departure Time"
								value={newTrip.depart}
								onChange={(e) => setNewTrip(prev => ({ ...prev, depart: e.target.value }))}
								InputLabelProps={{ shrink: true }}
							/>
							<TextField
								fullWidth
								type="time"
								label="Return Time (Optional)"
								value={newTrip.returnTime}
								onChange={(e) => setNewTrip(prev => ({ ...prev, returnTime: e.target.value }))}
								InputLabelProps={{ shrink: true }}
							/>
						</Stack>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => closeModal('trip')}>Cancel</Button>
					<Button 
						variant="contained" 
						onClick={handleAddTrip}
						disabled={!newTrip.name || !newTrip.date || !newTrip.depart}
					>
						Add Trip
					</Button>
				</DialogActions>
			</Dialog>

			{/* Add Driver Modal */}
			<Dialog open={modals.driver} onClose={() => closeModal('driver')} maxWidth="sm" fullWidth>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<PersonIcon />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Add New Driver
						</Typography>
					</Stack>
					<IconButton onClick={() => closeModal('driver')} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Stack spacing={2} sx={{ mt: 1 }}>
						<TextField
							fullWidth
							label="Driver Name"
							value={newDriver.name}
							onChange={(e) => setNewDriver(prev => ({ ...prev, name: e.target.value }))}
							placeholder="Enter driver name"
						/>
						<DubaiPhoneInput
							fullWidth
							value={newDriver.phone}
							onChange={(phone) => setNewDriver(prev => ({ ...prev, phone }))}
						/>
						<TextField
							select
							fullWidth
							label="Default Bus Type"
							value={newDriver.defaultBusType}
							onChange={(e) => setNewDriver(prev => ({ ...prev, defaultBusType: e.target.value }))}
						>
							<MenuItem value="50 Seater">50 Seater</MenuItem>
							<MenuItem value="33 Seater">33 Seater</MenuItem>
							<MenuItem value="25 Seater">25 Seater</MenuItem>
						</TextField>
						<TextField
							fullWidth
							label="Current Location"
							value={newDriver.currentLocation}
							onChange={(e) => setNewDriver(prev => ({ ...prev, currentLocation: e.target.value }))}
							placeholder="e.g. Dubai Marina"
						/>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => closeModal('driver')}>Cancel</Button>
					<Button 
						variant="contained" 
						onClick={handleAddDriver}
						disabled={!newDriver.name || !newDriver.phone}
					>
						Add Driver
					</Button>
				</DialogActions>
			</Dialog>

			{/* Add Vehicle Modal */}
			<Dialog open={modals.vehicle} onClose={() => closeModal('vehicle')} maxWidth="sm" fullWidth>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<DirectionsCarIcon />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Add New Vehicle
						</Typography>
					</Stack>
					<IconButton onClick={() => closeModal('vehicle')} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Stack spacing={2} sx={{ mt: 1 }}>
						<DubaiCarInput
							fullWidth
							value={newVehicle.number}
							onChange={(number) => setNewVehicle(prev => ({ ...prev, number }))}
							label="Car Number"
							placeholder="12345"
						/>
						<Stack direction="row" spacing={2}>
							<TextField
								select
								fullWidth
								label="Vehicle Type"
								value={newVehicle.type}
								onChange={(e) => setNewVehicle(prev => ({ ...prev, type: e.target.value }))}
							>
								<MenuItem value="Sedan">Sedan</MenuItem>
								<MenuItem value="SUV">SUV</MenuItem>
								<MenuItem value="Luxury">Luxury</MenuItem>
							</TextField>
							<TextField
								fullWidth
								type="number"
								label="Seats"
								value={newVehicle.seats}
								onChange={(e) => setNewVehicle(prev => ({ ...prev, seats: Number(e.target.value) }))}
							/>
						</Stack>
						<TextField
							fullWidth
							label="Current Location"
							value={newVehicle.location}
							onChange={(e) => setNewVehicle(prev => ({ ...prev, location: e.target.value }))}
							placeholder="e.g. Dubai Marina"
						/>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => closeModal('vehicle')}>Cancel</Button>
					<Button 
						variant="contained" 
						onClick={handleAddVehicle}
						disabled={!newVehicle.number}
					>
						Add Vehicle
					</Button>
				</DialogActions>
			</Dialog>

			{/* Add Pickup Modal */}
			<Dialog open={modals.pickup} onClose={() => closeModal('pickup')} maxWidth="sm" fullWidth>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<PlaceIcon />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Add New Pickup Point
						</Typography>
					</Stack>
					<IconButton onClick={() => closeModal('pickup')} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Stack spacing={2} sx={{ mt: 1 }}>
						<TextField
							fullWidth
							label="Pickup Location Name"
							value={newPickup.label}
							onChange={(e) => setNewPickup(prev => ({ ...prev, label: e.target.value }))}
							placeholder="e.g. Dubai Mall Main Entrance"
						/>
						<TextField
							fullWidth
							label="Map URL (Optional)"
							value={newPickup.mapUrl}
							onChange={(e) => setNewPickup(prev => ({ ...prev, mapUrl: e.target.value }))}
							placeholder="https://maps.app.goo.gl/..."
						/>
						
						{/* Preview map for the pickup location */}
						{newPickup.label && (
							<Box>
								<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
									Location Preview
								</Typography>
								<RealGoogleMap 
									pickup={{
										name: newPickup.label,
										address: newPickup.label
									}}
									height={180}
								/>
							</Box>
						)}
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => closeModal('pickup')}>Cancel</Button>
					<Button 
						variant="contained" 
						onClick={() => {
							if (!newPickup.label) return;
							const added = addPickup({ label: newPickup.label, mapUrl: newPickup.mapUrl });
							setSelectedPickup(added.id);
							closeModal('pickup');
							setNewPickup({ label: '', mapUrl: '' });
						}}
						disabled={!newPickup.label}
					>
						Add Pickup Point
					</Button>
				</DialogActions>
			</Dialog>

			{/* Trip Confirmation System */}
			<TripConfirmationSystem
				open={showConfirmation}
				tripData={tripConfirmationData}
				onClose={() => setShowConfirmation(false)}
				onConfirm={handleConfirmTrip}
				onReject={handleRejectTrip}
			/>

			{/* Contact Picker */}
			<ContactPicker
				open={modals.contacts}
				onClose={() => closeModal('contacts')}
				onSelectContact={handleSelectContact}
			/>

		</Stack>
	);
};

export default QuickBooking;