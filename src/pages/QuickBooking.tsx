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
import LocationAutocomplete, { LocationData } from '../components/LocationAutocomplete';
import DubaiPhoneInput from '../components/DubaiPhoneInput';
import DubaiCarInput from '../components/DubaiCarInput';
import TripConfirmationSystem from '../components/TripConfirmationSystem';
import ContactPicker from '../components/ContactPicker';
import { sendWhatsAppMessage, sendSMSMessage, getMessageTemplates } from '../utils/messaging';
import { apiClient } from '../api/client';

const QuickBooking: React.FC = () => {
	const { 
		guests, trips, pickups, drivers, cars, 
		getAvailableDrivers, getAvailableCars,
		createBooking, addNotification, updateGuest, updateDriver, updateCar,
		addGuest, addTrip, addDriver, addCar, loadData
	} = useStore();
	
	const [selectedGuest, setSelectedGuest] = React.useState('');
	const [selectedTrip, setSelectedTrip] = React.useState('');
	const [selectedPickup, setSelectedPickup] = React.useState<LocationData | null>(null);
	const [destination, setDestination] = React.useState<LocationData | null>(null);
	const [assignedDriver, setAssignedDriver] = React.useState('');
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
		pickup: false,
		contacts: false
	});
	
	// Form states for modals
	const [newGuest, setNewGuest] = React.useState({
		name: '', phone: '', lang: 'en' as 'en' | 'hi' | 'gu'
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
	const availableCars = getAvailableCars();
	
	// Load all data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);
	
	const selectedGuestData = guests.find(g => g.id === selectedGuest);
	const selectedTripData = trips.find(t => t.id === selectedTrip);
	const selectedDriverData = drivers.find(d => d.id === assignedDriver);
	const selectedCarData = cars.find(c => c.id === assignedCar);

	// Auto-assign driver and vehicle when trip is selected
	React.useEffect(() => {
		if (selectedTrip && !assignedDriver && availableDrivers.length > 0) {
			// Smart assignment: prefer drivers with higher ratings and closer location
			const bestDriver = availableDrivers.sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
			setAssignedDriver(bestDriver.id);
			
			// Auto-assign compatible vehicle
			const compatibleCar = availableCars.find(car => 
				car.type === bestDriver.defaultCarType || !car.driverId
			);
			if (compatibleCar) {
				setAssignedCar(compatibleCar.id);
			}
		}
	}, [selectedTrip, availableDrivers, availableCars, assignedDriver]);

	// Auto-generate messages when all details are filled
	React.useEffect(() => {
		if (selectedGuestData && selectedTripData && selectedPickup && selectedDriverData && selectedCarData && destination) {
			// Generate guest message
			const guestMsg = `Hi ${selectedGuestData.name}! 🚌

Your trip "${selectedTripData.name}" is confirmed!

📅 Date: ${selectedTripData.date}
🕕 Departure: ${selectedTripData.depart}
🚏 Pickup: ${selectedPickup.name}
🎯 Destination: ${destination.name}
🚗 Car: #${selectedCarData.number} (${selectedCarData.type})
👨‍✈️ Driver: ${selectedDriverData.name}

Please be ready 15 minutes before departure time. Show this message to board the bus.

Thank you! 🙏`;

			// Generate driver message
			const driverMsg = `New Assignment! 🚌

Trip: ${selectedTripData.name}
Date: ${selectedTripData.date}
Departure: ${selectedTripData.depart}

👤 Passenger: ${selectedGuestData.name} (${selectedGuestData.phone})
🚏 Pickup: ${selectedPickup.name}
🎯 Destination: ${destination.name}
🚗 Vehicle: Car #${selectedCarData.number}

Please arrive at pickup location 30 minutes early.

Safe travels! 🛣️`;

			setGuestMessage(guestMsg);
			setDriverMessage(driverMsg);
		}
	}, [selectedGuestData, selectedTripData, selectedPickup, selectedDriverData, selectedCarData, destination]);

	const handleCompleteBooking = () => {
		if (!selectedGuest || !selectedTrip || !selectedPickup || !destination || !assignedDriver || !assignedCar) {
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
				number: selectedCarData?.number || '',
				type: selectedCarData?.type || ''
			},
			pickup: {
				label: selectedPickup?.name || ''
			},
			destination
		};

		setTripConfirmationData(tripData);
		setShowConfirmation(true);
	};

	const handleConfirmTrip = async () => {
		if (!selectedGuest || !selectedTrip || !selectedPickup || !destination || !assignedDriver || !assignedCar) {
			return;
		}

		try {
			// First, create or find pickup
			const pickupResponse = await apiClient.pickups.create({
				label: selectedPickup.name,
				mapUrl: `https://maps.google.com/?q=${selectedPickup.lat},${selectedPickup.lng}`
			});

			if (!pickupResponse.success || !pickupResponse.data) {
				console.error('Failed to create pickup');
				return;
			}

			const pickupId = pickupResponse.data.id;

			// Create booking with proper pickup ID
			createBooking({
				guestId: selectedGuest,
				tripId: selectedTrip,
				carId: assignedCar,
				pickupId: pickupId,
				status: 'confirmed'
			});

			// Update guest with assignment
			updateGuest(selectedGuest, {
				assignedCarId: assignedCar,
				pickupId: pickupId,
				status: 'confirmed'
			});
		} catch (error) {
			console.error('Error in handleConfirmTrip:', error);
			return;
		}

		// Update driver status
		updateDriver(assignedDriver, {
			status: 'on_trip',
			available: false
		});

		// Update car status
		updateCar(assignedCar, {
			status: 'in_use',
			available: false,
			driverId: assignedDriver
		});

		// Send notifications
		addNotification({
			driverId: assignedDriver,
			message: `New trip assignment: ${selectedGuestData?.name} on ${selectedTripData?.name}`,
			type: 'trip_assignment',
			status: 'pending'
		});

		// Store messages in database
		if (guestMessage && selectedGuest) {
			try {
				await apiClient.messages.create({
					guestId: selectedGuest,
					content: guestMessage,
					sentById: 'system' // You might want to use actual user ID
				});
				console.log('Guest message stored successfully');
			} catch (error) {
				console.error('Failed to store guest message:', error);
			}
		}

		if (driverMessage && assignedDriver) {
			try {
				// Store driver message properly linked to the driver
				await apiClient.messages.create({
					driverId: assignedDriver,
					content: driverMessage,
					sentById: 'system'
				});
				console.log('Driver message stored successfully');
			} catch (error) {
				console.error('Failed to store driver message:', error);
			}
		}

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

	const handleAddGuest = () => {
		if (!newGuest.name || !newGuest.phone) return;
		const guest = addGuest({
			name: newGuest.name,
			phone: newGuest.phone,
			lang: newGuest.lang,
			status: 'new'
		});
		setSelectedGuest(guest.id);
		setNewGuest({ name: '', phone: '', lang: 'en' });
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
		addBus({
			type: newVehicle.type,
			seats: newVehicle.seats,
			number: newVehicle.number,
			available: true,
			status: 'available',
			location: newVehicle.location
		});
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
											onClick={() => sendWhatsAppMessage(selectedGuestData?.phone || '', guestMessage, selectedGuest, undefined)}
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
											onClick={() => sendSMSMessage(selectedGuestData?.phone || '', guestMessage, selectedGuest, undefined)}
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
											onClick={() => sendWhatsAppMessage(selectedDriverData?.phone || '', driverMessage, undefined, assignedDriver)}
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
											onClick={() => sendSMSMessage(selectedDriverData?.phone || '', driverMessage, undefined, assignedDriver)}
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
									>
										{guests.map((guest) => (
											<MenuItem key={guest.id} value={guest.id}>
												{guest.name} - {guest.phone} ({guest.lang})
											</MenuItem>
										))}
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
											>
												{trips.map((trip) => (
													<MenuItem key={trip.id} value={trip.id}>
														{trip.name} - {trip.date} at {trip.depart}
													</MenuItem>
												))}
											</TextField>
										</Box>
									</>
								)}

								{selectedTrip && (
									<>
										{/* Step 3: Select Pickup */}
										<Box>
											<Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
												3. Pickup Point
											</Typography>
											<LocationAutocomplete
												label="Pickup Location"
												value={selectedPickup}
												onChange={setSelectedPickup}
												placeholder="Search for pickup location..."
											/>
										</Box>

										{/* Step 4: Destination */}
										<Box>
											<Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
												4. Destination
											</Typography>
											<LocationAutocomplete
												label="Destination"
												value={destination}
												onChange={setDestination}
												placeholder="Search for destination..."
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
										{assignedDriver && assignedCar ? (
											<Stack spacing={2}>
												<Alert severity="success">
													✅ Driver and vehicle automatically assigned based on availability and compatibility!
												</Alert>
												<Paper sx={{ p: 2, bgcolor: '#f0f9ff', border: '1px solid #0ea5e9' }}>
													<Stack spacing={2}>
														<Stack spacing={1}>
															<Stack direction="row" alignItems="center" justifyContent="space-between">
																<Typography><strong>Driver:</strong> {selectedDriverData?.name} (Rating: ⭐ {selectedDriverData?.rating})</Typography>
																<Button 
																	size="small" 
																	variant="outlined" 
																	onClick={() => {
																		const availableAlternatives = availableDrivers.filter(d => d.id !== assignedDriver);
																		if (availableAlternatives.length > 0) {
																			const nextDriver = availableAlternatives[0];
																			setAssignedDriver(nextDriver.id);
																		}
																	}}
																	disabled={availableDrivers.filter(d => d.id !== assignedDriver).length === 0}
																	sx={{ minWidth: 'auto', px: 1 }}
																>
																	🔄 Change
																</Button>
															</Stack>
															<Stack direction="row" alignItems="center" justifyContent="space-between">
																<Typography><strong>Vehicle:</strong> Car #{selectedCarData?.number} - {selectedCarData?.type}</Typography>
																<Button 
																	size="small" 
																	variant="outlined" 
																	onClick={() => {
																		const availableAlternatives = availableCars.filter(c => c.id !== assignedCar);
																		if (availableAlternatives.length > 0) {
																			const nextCar = availableAlternatives[0];
																			setAssignedCar(nextCar.id);
																		}
																	}}
																	disabled={availableCars.filter(c => c.id !== assignedCar).length === 0}
																	sx={{ minWidth: 'auto', px: 1 }}
																>
																	🔄 Change
																</Button>
															</Stack>
															<Typography><strong>Driver Location:</strong> {selectedDriverData?.currentLocation}</Typography>
														</Stack>
														{(availableDrivers.length > 1 || availableCars.length > 1) && (
															<Alert severity="info" sx={{ fontSize: '0.85rem' }}>
																💡 Click "Change" to cycle through available alternatives
															</Alert>
														)}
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
					{selectedPickup && destination && (
						<Card sx={{ mt: 3 }}>
							<CardContent>
								<Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
									🗺️ Route Visualization
								</Typography>
								<Box sx={{ 
									height: 350,
									border: '2px dashed #e5e7eb',
									borderRadius: 2,
									display: 'flex',
									flexDirection: 'column',
									alignItems: 'center',
									justifyContent: 'center',
									backgroundColor: '#f8fafc',
									p: 3
								}}>
									<PlaceIcon sx={{ fontSize: 48, color: '#6366f1', mb: 2 }} />
									<Typography variant="h6" color="#374151" sx={{ mb: 1, textAlign: 'center' }}>
										📍 Google Places API Integration
									</Typography>
									<Typography variant="body2" color="#6b7280" sx={{ textAlign: 'center', mb: 2 }}>
										Route: {selectedPickup.name} → {destination.name}
									</Typography>
									<Chip 
										label="Google Places API Ready" 
										color="primary" 
										size="small"
										sx={{ fontWeight: 600 }}
									/>
								</Box>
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

							{selectedPickup && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary">Pickup</Typography>
									<Typography variant="body1" sx={{ fontWeight: 600 }}>
										{selectedPickup.name}
									</Typography>
								</Box>
							)}

							{destination && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary">Destination</Typography>
									<Typography variant="body1" sx={{ fontWeight: 600 }}>
										{destination.name}
									</Typography>
								</Box>
							)}

							<Divider sx={{ my: 2 }} />

							{/* Map Section */}
							{(selectedPickup || destination) && (
								<Box sx={{ mb: 2 }}>
									<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
										Route Preview
									</Typography>
									<Box sx={{ 
										height: 200,
										border: '2px dashed #d1d5db',
										borderRadius: 2,
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										justifyContent: 'center',
										backgroundColor: '#f9fafb',
										p: 2
									}}>
										<LocationOnIcon sx={{ fontSize: 32, color: '#059669', mb: 1 }} />
										<Typography variant="body2" color="#374151" sx={{ fontWeight: 600, mb: 1 }}>
											Google Places Ready
										</Typography>
										{selectedPickup && destination && (
											<Typography variant="caption" color="#6b7280" sx={{ textAlign: 'center' }}>
												{selectedPickup.name} → {destination.name}
											</Typography>
										)}
									</Box>
								</Box>
							)}

							<Button 
								variant="contained" 
								fullWidth 
								size="large"
								startIcon={<SendIcon />}
								onClick={handleCompleteBooking}
								disabled={!selectedGuest || !selectedTrip || !selectedPickup || !destination || !assignedDriver || !assignedCar}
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
							label="Bus Number"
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
								<MenuItem value="50 Seater">50 Seater</MenuItem>
								<MenuItem value="33 Seater">33 Seater</MenuItem>
								<MenuItem value="25 Seater">25 Seater</MenuItem>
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
							placeholder="e.g. Al Barsha Depot"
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
								<Box sx={{ 
									height: 180,
									border: '2px dashed #d1d5db',
									borderRadius: 2,
									display: 'flex',
									flexDirection: 'column',
									alignItems: 'center',
									justifyContent: 'center',
									backgroundColor: '#f0f9ff',
									p: 2
								}}>
									<PlaceIcon sx={{ fontSize: 28, color: '#0284c7', mb: 1 }} />
									<Typography variant="body2" color="#374151" sx={{ fontWeight: 600, mb: 1 }}>
										Location Preview
									</Typography>
									{newPickup.label && (
										<Typography variant="caption" color="#6b7280" sx={{ textAlign: 'center' }}>
											{newPickup.label}
										</Typography>
									)}
									<Chip 
										label="Google Places API" 
										size="small" 
										color="info"
										sx={{ mt: 1, fontSize: '0.7rem' }}
									/>
								</Box>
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
							// Add to pickups array (would normally call store function)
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