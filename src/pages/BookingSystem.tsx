import React from 'react';
import { 
	Box, Button, Card, CardContent, Stack, TextField, Typography, 
	MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
	Stepper, Step, StepLabel, Divider, Chip, List, ListItem, ListItemText, ListItemSecondaryAction, Grid
} from '@mui/material';
import { useMockStore } from '../store/mock';

const BookingSystem: React.FC = () => {
	const { 
		guests, trips, drivers, buses, pickups, 
		getAvailableDrivers, getAvailableBuses, 
		createBooking, addNotification 
	} = useMockStore();
	
	const [activeStep, setActiveStep] = React.useState(0);
	const [selectedGuest, setSelectedGuest] = React.useState('');
	const [selectedTrip, setSelectedTrip] = React.useState('');
	const [selectedPickup, setSelectedPickup] = React.useState('');
	const [selectedDriver, setSelectedDriver] = React.useState('');
	const [selectedBus, setSelectedBus] = React.useState('');
	const [bookingDialogOpen, setBookingDialogOpen] = React.useState(false);
	
	const steps = ['Select Guest', 'Choose Trip', 'Pickup Point', 'Assign Driver & Vehicle', 'Confirm Booking'];
	
	const availableDrivers = getAvailableDrivers();
	const availableBuses = getAvailableBuses();
	
	const selectedGuestData = guests.find(g => g.id === selectedGuest);
	const selectedTripData = trips.find(t => t.id === selectedTrip);
	const selectedPickupData = pickups.find(p => p.id === selectedPickup);
	const selectedDriverData = drivers.find(d => d.id === selectedDriver);
	const selectedBusData = buses.find(b => b.id === selectedBus);

	const handleNext = () => {
		setActiveStep(prev => prev + 1);
	};

	const handleBack = () => {
		setActiveStep(prev => prev - 1);
	};

	const handleConfirmBooking = () => {
		if (!selectedGuest || !selectedTrip || !selectedPickup || !selectedDriver || !selectedBus) return;
		
		// Create booking
		const booking = createBooking({
			guestId: selectedGuest,
			tripId: selectedTrip,
			busId: selectedBus,
			pickupId: selectedPickup,
			status: 'confirmed'
		});

		// Send notification to driver
		addNotification({
			driverId: selectedDriver,
			message: `New booking assigned: ${selectedGuestData?.name} on ${selectedTripData?.name}`,
			type: 'trip_assignment',
			status: 'pending'
		});

		setBookingDialogOpen(false);
		resetForm();
	};

	const resetForm = () => {
		setActiveStep(0);
		setSelectedGuest('');
		setSelectedTrip('');
		setSelectedPickup('');
		setSelectedDriver('');
		setSelectedBus('');
	};

	const renderStepContent = (step: number) => {
		switch (step) {
			case 0:
				return (
					<Box>
						<Typography variant="h6" sx={{ mb: 2 }}>Select Guest</Typography>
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
				);
			case 1:
				return (
					<Box>
						<Typography variant="h6" sx={{ mb: 2 }}>Choose Trip</Typography>
						<TextField
							select
							fullWidth
							label="Select Trip"
							value={selectedTrip}
							onChange={(e) => setSelectedTrip(e.target.value)}
						>
							{trips.map((trip) => (
								<MenuItem key={trip.id} value={trip.id}>
									{trip.name} - {trip.date} at {trip.depart}
								</MenuItem>
							))}
						</TextField>
						{selectedTripData && (
							<Card sx={{ mt: 2 }}>
								<CardContent>
									<Typography variant="subtitle2">Trip Details</Typography>
									<Typography>Date: {selectedTripData.date}</Typography>
									<Typography>Departure: {selectedTripData.depart}</Typography>
									{selectedTripData.returnTime && <Typography>Return: {selectedTripData.returnTime}</Typography>}
								</CardContent>
							</Card>
						)}
					</Box>
				);
			case 2:
				return (
					<Box>
						<Typography variant="h6" sx={{ mb: 2 }}>Select Pickup Point</Typography>
						<TextField
							select
							fullWidth
							label="Pickup Location"
							value={selectedPickup}
							onChange={(e) => setSelectedPickup(e.target.value)}
						>
							{pickups.map((pickup) => (
								<MenuItem key={pickup.id} value={pickup.id}>
									{pickup.label}
								</MenuItem>
							))}
						</TextField>
					</Box>
				);
			case 3:
				return (
					<Box>
						<Typography variant="h6" sx={{ mb: 2 }}>Assign Driver & Vehicle</Typography>
						<Stack spacing={2}>
							<TextField
								select
								fullWidth
								label="Available Drivers"
								value={selectedDriver}
								onChange={(e) => setSelectedDriver(e.target.value)}
							>
								{availableDrivers.map((driver) => (
									<MenuItem key={driver.id} value={driver.id}>
										{driver.name} - {driver.currentLocation} (Rating: {driver.rating})
									</MenuItem>
								))}
							</TextField>
							<TextField
								select
								fullWidth
								label="Available Vehicles"
								value={selectedBus}
								onChange={(e) => setSelectedBus(e.target.value)}
							>
								{availableBuses.map((bus) => (
									<MenuItem key={bus.id} value={bus.id}>
										Bus #{bus.number} - {bus.type} ({bus.seats} seats) - {bus.location}
									</MenuItem>
								))}
							</TextField>
						</Stack>
					</Box>
				);
			case 4:
				return (
					<Box>
						<Typography variant="h6" sx={{ mb: 2 }}>Confirm Booking</Typography>
						<Card>
							<CardContent>
								<Typography variant="subtitle1" sx={{ mb: 1 }}>Booking Summary</Typography>
								<Stack spacing={1}>
									<Typography><strong>Guest:</strong> {selectedGuestData?.name} ({selectedGuestData?.phone})</Typography>
									<Typography><strong>Trip:</strong> {selectedTripData?.name} on {selectedTripData?.date}</Typography>
									<Typography><strong>Pickup:</strong> {selectedPickupData?.label}</Typography>
									<Typography><strong>Driver:</strong> {selectedDriverData?.name}</Typography>
									<Typography><strong>Vehicle:</strong> Bus #{selectedBusData?.number} ({selectedBusData?.type})</Typography>
								</Stack>
							</CardContent>
						</Card>
					</Box>
				);
			default:
				return null;
		}
	};

	return (
		<Stack spacing={4}>
			<Box sx={{ 
				background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
				borderRadius: 3,
				p: 4,
				color: 'white',
				position: 'relative',
				overflow: 'hidden'
			}}>
				<Box sx={{
					position: 'absolute',
					top: -50,
					right: -50,
					width: 200,
					height: 200,
					borderRadius: '50%',
					background: 'rgba(255, 255, 255, 0.1)',
				}} />
				<Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
					<Stack>
						<Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
							🎫 Booking System
						</Typography>
						<Typography variant="h6" sx={{ opacity: 0.9 }}>
							Create and manage trip bookings seamlessly
						</Typography>
					</Stack>
					<Button 
						variant="contained" 
						size="large"
						onClick={() => setBookingDialogOpen(true)}
						sx={{
							background: 'rgba(255, 255, 255, 0.2)',
							backdropFilter: 'blur(10px)',
							color: 'white',
							fontWeight: 600,
							py: 1.5,
							px: 3,
							'&:hover': {
								background: 'rgba(255, 255, 255, 0.3)',
							}
						}}
					>
						+ New Booking
					</Button>
				</Stack>
			</Box>

			<Card sx={{ 
				background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
				border: '1px solid #e5e7eb'
			}}>
				<CardContent>
					<Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
						📊 Resource Overview
					</Typography>
					<Grid container spacing={2}>
						<Grid item xs={12} sm={6} md={3}>
							<Card sx={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center">
										<Typography variant="h4" sx={{ fontWeight: 700 }}>
											{availableDrivers.length}
										</Typography>
										<Stack>
											<Typography variant="body2" sx={{ opacity: 0.9 }}>
												Drivers Available
											</Typography>
											<Typography variant="caption" sx={{ opacity: 0.7 }}>
												Ready for assignment
											</Typography>
										</Stack>
									</Stack>
								</CardContent>
							</Card>
						</Grid>
						<Grid item xs={12} sm={6} md={3}>
							<Card sx={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: 'white' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center">
										<Typography variant="h4" sx={{ fontWeight: 700 }}>
											{availableBuses.length}
										</Typography>
										<Stack>
											<Typography variant="body2" sx={{ opacity: 0.9 }}>
												Vehicles Available
											</Typography>
											<Typography variant="caption" sx={{ opacity: 0.7 }}>
												Fleet ready
											</Typography>
										</Stack>
									</Stack>
								</CardContent>
							</Card>
						</Grid>
						<Grid item xs={12} sm={6} md={3}>
							<Card sx={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', color: 'white' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center">
										<Typography variant="h4" sx={{ fontWeight: 700 }}>
											{guests.length}
										</Typography>
										<Stack>
											<Typography variant="body2" sx={{ opacity: 0.9 }}>
												Total Guests
											</Typography>
											<Typography variant="caption" sx={{ opacity: 0.7 }}>
												Registered
											</Typography>
										</Stack>
									</Stack>
								</CardContent>
							</Card>
						</Grid>
						<Grid item xs={12} sm={6} md={3}>
							<Card sx={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center">
										<Typography variant="h4" sx={{ fontWeight: 700 }}>
											{trips.length}
										</Typography>
										<Stack>
											<Typography variant="body2" sx={{ opacity: 0.9 }}>
												Active Trips
											</Typography>
											<Typography variant="caption" sx={{ opacity: 0.7 }}>
												Scheduled
											</Typography>
										</Stack>
									</Stack>
								</CardContent>
							</Card>
						</Grid>
					</Grid>
				</CardContent>
			</Card>

			<Dialog 
				open={bookingDialogOpen} 
				onClose={() => setBookingDialogOpen(false)}
				maxWidth="lg"
				fullWidth
				PaperProps={{
					sx: {
						borderRadius: 3,
						background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
					}
				}}
			>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					py: 3
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<Typography variant="h5" sx={{ fontWeight: 700 }}>
							🎫 Create New Booking
						</Typography>
						<Chip 
							label={`Step ${activeStep + 1} of ${steps.length}`}
							sx={{ 
								backgroundColor: 'rgba(255, 255, 255, 0.2)',
								color: 'white',
								fontWeight: 600
							}}
						/>
					</Stack>
				</DialogTitle>
				<DialogContent sx={{ p: 4 }}>
					<Box sx={{ width: '100%' }}>
						<Stepper 
							activeStep={activeStep} 
							alternativeLabel
							sx={{
								mb: 4,
								'& .MuiStepLabel-root .Mui-completed': {
									color: '#10b981',
								},
								'& .MuiStepLabel-root .Mui-active': {
									color: '#667eea',
								},
								'& .MuiStepLabel-label': {
									fontWeight: 600,
								}
							}}
						>
							{steps.map((label, index) => (
								<Step key={label}>
									<StepLabel
										sx={{
											'& .MuiStepLabel-label': {
												color: activeStep >= index ? '#1f2937' : '#9ca3af',
											}
										}}
									>
										{label}
									</StepLabel>
								</Step>
							))}
						</Stepper>
						<Card sx={{ 
							minHeight: 300,
							background: 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)',
							border: '1px solid #e5e7eb'
						}}>
							<CardContent sx={{ p: 4 }}>
								{renderStepContent(activeStep)}
							</CardContent>
						</Card>
					</Box>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setBookingDialogOpen(false)}>Cancel</Button>
					<Button 
						disabled={activeStep === 0} 
						onClick={handleBack}
					>
						Back
					</Button>
					{activeStep === steps.length - 1 ? (
						<Button 
							variant="contained" 
							onClick={handleConfirmBooking}
							disabled={!selectedGuest || !selectedTrip || !selectedPickup || !selectedDriver || !selectedBus}
						>
							Confirm Booking
						</Button>
					) : (
						<Button 
							variant="contained" 
							onClick={handleNext}
							disabled={
								(activeStep === 0 && !selectedGuest) ||
								(activeStep === 1 && !selectedTrip) ||
								(activeStep === 2 && !selectedPickup) ||
								(activeStep === 3 && (!selectedDriver || !selectedBus))
							}
						>
							Next
						</Button>
					)}
				</DialogActions>
			</Dialog>
		</Stack>
	);
};

export default BookingSystem;