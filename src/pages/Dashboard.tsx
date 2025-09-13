import React from 'react';
import { 
	Box, Button, Card, CardContent, Stack, Typography, Chip, Alert, Paper, IconButton,
	List, ListItem, ListItemText, ListItemSecondaryAction, Tooltip, Fab
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { useStore } from '../store/database';
import { useNavigate } from 'react-router-dom';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';
import EventIcon from '@mui/icons-material/Event';
import NotificationsIcon from '@mui/icons-material/Notifications';
import GroupIcon from '@mui/icons-material/Group';
import BookOnlineIcon from '@mui/icons-material/BookOnline';
import EditIcon from '@mui/icons-material/Edit';
import QuickEditIcon from '@mui/icons-material/Speed';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import BuildIcon from '@mui/icons-material/Build';
import UniversalEditModal, { EditField } from '../components/UniversalEditModal';
import { sendWhatsAppMessage } from '../utils/messaging';

const Dashboard: React.FC = () => {
	const navigate = useNavigate();
	const {
		trips, buses, cars, guests, drivers, notifications, bookings,
		getAvailableDrivers, getAvailableBuses, getAvailableCars, updateGuest, updateDriver, updateBus, updateCar, loadData
	} = useStore();

	// Quick Edit Modal State
	const [editModal, setEditModal] = React.useState<{
		open: boolean;
		type: 'guest' | 'driver' | 'vehicle' | null;
		data: any;
		fields: EditField[];
	}>({
		open: false,
		type: null,
		data: {},
		fields: []
	});
	
	// Load all data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);
	
	const availableDrivers = getAvailableDrivers();
	const availableBuses = getAvailableBuses();
	const availableCars = getAvailableCars();
	const pendingNotifications = notifications.filter(n => n.status === 'pending');
	const confirmedBookings = bookings.filter(b => b.status === 'confirmed');

	// Get today's date in YYYY-MM-DD format
	const today = new Date().toISOString().split('T')[0];

	// Filter trips for today
	const todaysTrips = trips.filter(trip => {
		if (!trip.date) return false;
		const tripDate = new Date(trip.date).toISOString().split('T')[0];
		return tripDate === today;
	});
	
	const columns: GridColDef[] = [
		{ field: 'time', headerName: 'Time', flex: 1 },
		{ field: 'trip', headerName: 'Trip', flex: 2 },
		{ field: 'buses', headerName: 'Buses', flex: 1 },
		{ field: 'capacity', headerName: 'Capacity', flex: 1 },
		{ field: 'assigned', headerName: 'Assigned', flex: 1 },
		{ field: 'sent', headerName: 'Sent', flex: 1 },
		{ field: 'boarded', headerName: 'Boarded', flex: 1 },
		{
			field: 'status',
			headerName: 'Status',
			flex: 1,
			renderCell: (params) => {
				if (params.row.id === 'no-trips') {
					return <Chip label="No Trips" color="default" size="small" />;
				}

				const trip = todaysTrips.find(t => t.id === params.row.id);
				if (!trip) return <Chip label="Unknown" color="default" size="small" />;

				const currentTime = new Date();
				const tripTime = new Date(`${today}T${trip.depart || '00:00'}`);
				const isActive = currentTime >= tripTime && currentTime <= new Date(tripTime.getTime() + 8 * 60 * 60 * 1000); // 8 hours later

				return (
					<Chip
						label={isActive ? 'Active' : 'Scheduled'}
						color={isActive ? 'success' : 'warning'}
						size="small"
					/>
				);
			}
		},
	];
	
	// Generate rows from today's trips
	const rows = todaysTrips.length > 0 ? todaysTrips.map((trip, index) => {
		// Get bookings for this trip
		const tripBookings = confirmedBookings.filter(b => b.tripId === trip.id);

		// Get assigned cars for this trip
		const assignedCars = cars.filter(car =>
			tripBookings.some(booking => booking.carId === car.id)
		);

		// Calculate capacity from assigned cars
		const totalCapacity = assignedCars.reduce((sum, car) => sum + car.seats, 0);

		// Get guests assigned to this trip
		const assignedGuests = guests.filter(guest =>
			tripBookings.some(booking => booking.guestId === guest.id)
		);

		return {
			id: trip.id,
			time: trip.depart || 'TBA',
			trip: trip.name,
			buses: assignedCars.length,
			capacity: totalCapacity,
			assigned: assignedGuests.length,
			sent: assignedGuests.length, // Assume messages sent for all assigned guests
			boarded: 0 // This would need real-time tracking
		};
	}) : [
		{
			id: 'no-trips',
			time: '-',
			trip: 'No trips scheduled for today',
			buses: 0,
			capacity: 0,
			assigned: 0,
			sent: 0,
			boarded: 0
		}
	];

	const kpis = [
		{ 
			label: 'Available Drivers', 
			value: availableDrivers.length, 
			color: 'success',
			icon: PersonIcon,
			gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
			subtitle: `${drivers.length - availableDrivers.length} busy`
		},
		{ 
			label: 'Available Vehicles', 
			value: availableBuses.length, 
			color: 'primary',
			icon: DirectionsCarIcon,
			gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
			subtitle: `${buses.length} total fleet`
		},
		{ 
			label: 'Active Bookings', 
			value: confirmedBookings.length, 
			color: 'info',
			icon: BookOnlineIcon,
			gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
			subtitle: 'confirmed today'
		},
		{ 
			label: 'Pending Notifications', 
			value: pendingNotifications.length, 
			color: 'warning',
			icon: NotificationsIcon,
			gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
			subtitle: 'requires attention'
		},
		{ 
			label: 'Total Guests', 
			value: guests.length, 
			color: 'secondary',
			icon: GroupIcon,
			gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
			subtitle: 'registered'
		},
		{ 
			label: 'Active Trips', 
			value: trips.length, 
			color: 'success',
			icon: EventIcon,
			gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
			subtitle: 'scheduled'
		},
	];

	const hasLowResources = availableDrivers.length < 2 || availableBuses.length < 2;

	// Quick Edit Functions
	const openEditModal = (type: 'guest' | 'driver' | 'vehicle', item: any) => {
		let fields: EditField[] = [];
		
		switch (type) {
			case 'guest':
				fields = [
					{ key: 'name', label: 'Guest Name', type: 'text', value: item.name, required: true },
					{ key: 'phone', label: 'Phone Number', type: 'phone', value: item.phone, required: true },
					{ key: 'lang', label: 'Language', type: 'select', value: item.lang, options: [
						{ value: 'en', label: 'English' },
						{ value: 'hi', label: 'Hindi' },
						{ value: 'gu', label: 'Gujarati' }
					]},
					{ key: 'status', label: 'Status', type: 'select', value: item.status, options: [
						{ value: 'new', label: 'New' },
						{ value: 'confirmed', label: 'Confirmed' },
						{ value: 'pending', label: 'Pending' },
						{ value: 'cancelled', label: 'Cancelled' }
					]}
				];
				break;
				
			case 'driver':
				// Get unique bus types from the database for driver defaults
				const driverBusTypes = Array.from(new Set(buses.map(b => b.type))).filter(Boolean);
				const driverBusTypeOptions = driverBusTypes.length > 0
					? driverBusTypes.map(type => ({ value: type, label: type }))
					: [
						{ value: 'Standard Bus', label: 'Standard Bus' },
						{ value: 'Mini Bus', label: 'Mini Bus' },
						{ value: 'Luxury Coach', label: 'Luxury Coach' }
					];

				fields = [
					{ key: 'name', label: 'Driver Name', type: 'text', value: item.name, required: true },
					{ key: 'phone', label: 'Phone Number', type: 'phone', value: item.phone, required: true },
					{ key: 'defaultBusType', label: 'Default Bus Type', type: 'select', value: item.defaultBusType, options: driverBusTypeOptions},
					{ key: 'currentLocation', label: 'Current Location', type: 'text', value: item.currentLocation },
					{ key: 'status', label: 'Status', type: 'select', value: item.status, options: [
						{ value: 'available', label: 'Available' },
						{ value: 'on_trip', label: 'On Trip' },
						{ value: 'off_duty', label: 'Off Duty' }
					]}
				];
				break;
				
			case 'vehicle':
				// Get unique bus types from the database
				const uniqueBusTypes = Array.from(new Set(buses.map(b => b.type))).filter(Boolean);
				const busTypeOptions = uniqueBusTypes.length > 0
					? uniqueBusTypes.map(type => ({ value: type, label: type }))
					: [
						{ value: 'Standard Bus', label: 'Standard Bus' },
						{ value: 'Mini Bus', label: 'Mini Bus' },
						{ value: 'Luxury Coach', label: 'Luxury Coach' }
					];

				fields = [
					{ key: 'number', label: 'Bus Number', type: 'car', value: item.number, required: true },
					{ key: 'type', label: 'Vehicle Type', type: 'select', value: item.type, options: busTypeOptions},
					{ key: 'seats', label: 'Number of Seats', type: 'number', value: item.seats, fullWidth: false },
					{ key: 'location', label: 'Current Location', type: 'text', value: item.location },
					{ key: 'status', label: 'Status', type: 'select', value: item.status, options: [
						{ value: 'available', label: 'Available' },
						{ value: 'in_use', label: 'In Use' },
						{ value: 'maintenance', label: 'Maintenance' }
					]}
				];
				break;
		}
		
		setEditModal({
			open: true,
			type,
			data: item,
			fields
		});
	};

	const handleSaveEdit = (formData: Record<string, any>) => {
		if (!editModal.type || !editModal.data.id) return;
		
		switch (editModal.type) {
			case 'guest':
				updateGuest(editModal.data.id, formData);
				break;
			case 'driver':
				updateDriver(editModal.data.id, formData);
				break;
			case 'vehicle':
				updateBus(editModal.data.id, formData);
				break;
		}
		
		setEditModal({ open: false, type: null, data: {}, fields: [] });
	};

	// Get recent items for quick edit
	const recentGuests = guests.slice(0, 5);
	const recentDrivers = drivers.slice(0, 5);
	const recentVehicles = buses.slice(0, 5);

	return (
		<>
			<Box sx={{ 
				background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
				minHeight: '200px',
				borderRadius: 3,
				p: 4,
				mb: 4,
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
				<Stack spacing={3}>
					<Stack direction="row" spacing={2} alignItems="center">
						<Typography variant="h4" sx={{ fontWeight: 700 }}>
							🚌 Admin Dashboard
						</Typography>
						<Chip 
							label="Live" 
							sx={{ 
								backgroundColor: 'rgba(255, 255, 255, 0.2)', 
								color: 'white',
								fontWeight: 600
							}} 
						/> 
					</Stack>
					<Typography variant="h6" sx={{ opacity: 0.9 }}>
						Real-time fleet and operations management
					</Typography>
				</Stack>
			</Box>
			
			<Stack spacing={4}>
			{hasLowResources && (
				<Alert 
					severity="warning" 
					sx={{ 
						borderRadius: 2,
						'& .MuiAlert-icon': { fontSize: '1.5rem' }
					}}
				>
					⚠️ Low resources available! Only {availableDrivers.length} drivers and {availableBuses.length} vehicles available.
				</Alert>
			)}

			<Grid container spacing={3}>
				{kpis.map((k, index) => {
					const IconComponent = k.icon;
					return (
						<Grid key={k.label} item xs={12} sm={6} md={4} lg={2}>
							<Card sx={{
								background: k.gradient,
								color: 'white',
								position: 'relative',
								overflow: 'hidden',
								height: '140px',
								cursor: 'pointer',
								transition: 'transform 0.3s ease-in-out',
								'&:hover': {
									transform: 'translateY(-8px) scale(1.02)',
									boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
								}
							}}>
								<Box sx={{
									position: 'absolute',
									top: -20,
									right: -20,
									width: 80,
									height: 80,
									borderRadius: '50%',
									background: 'rgba(255, 255, 255, 0.1)',
								}} />
								<CardContent sx={{ position: 'relative', zIndex: 1, height: '100%' }}>
									<Stack spacing={1} sx={{ height: '100%' }}>
										<Stack direction="row" justifyContent="space-between" alignItems="center">
											<Typography variant="h3" sx={{ fontWeight: 700 }}>
												{k.value}
											</Typography>
											<IconComponent sx={{ fontSize: 28, opacity: 0.8 }} />
										</Stack>
										<Typography variant="body1" sx={{ fontWeight: 600, opacity: 0.9 }}>
											{k.label}
										</Typography>
										<Typography variant="caption" sx={{ opacity: 0.7 }}>
											{k.subtitle}
										</Typography>
									</Stack>
								</CardContent>
							</Card>
						</Grid>
					);
				})}
			</Grid>

			<Card sx={{ 
				background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
				border: '1px solid #e5e7eb'
			}}>
				<CardContent>
					<Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
						⚡ Quick Actions
					</Typography>
					<Grid container spacing={2}>
						<Grid item xs={12} sm={6} md={4}>
							<Button 
								variant="contained" 
								fullWidth 
								size="large"
								startIcon={<BookOnlineIcon />}
								onClick={() => navigate('/quick-booking')}
								sx={{
									py: 2,
									background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
									'&:hover': {
										background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
									}
								}}
							>
								⚡ Quick Booking
							</Button>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<Button 
								variant="outlined" 
								fullWidth 
								size="large"
								startIcon={<EventIcon />}
								onClick={() => navigate('/trips')}
								sx={{ py: 2 }}
							>
								New Trip
							</Button>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<Button 
								variant="outlined" 
								fullWidth 
								size="large"
								startIcon={<PersonIcon />}
								onClick={() => navigate('/drivers')}
								sx={{ py: 2 }}
							>
								Manage Drivers
							</Button>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<Button 
								variant="outlined" 
								fullWidth 
								size="large"
								startIcon={<DirectionsCarIcon />}
								onClick={() => navigate('/vehicles')}
								sx={{ py: 2 }}
							>
								Manage Vehicles
							</Button>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<Button 
								variant="outlined" 
								fullWidth 
								size="large"
								startIcon={<NotificationsIcon />}
								onClick={() => navigate('/notifications')}
								sx={{ py: 2 }}
							>
								Send Notifications
							</Button>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<Button 
								variant="outlined" 
								fullWidth 
								size="large"
								startIcon={<GroupIcon />}
								onClick={() => navigate('/guests')}
								sx={{ py: 2 }}
							>
								Add Guests
							</Button>
						</Grid>
					</Grid>
				</CardContent>
			</Card>

			{/* Quick Edit Section */}
			<Card>
				<CardContent>
					<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
						<QuickEditIcon color="primary" />
						<Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
							✏️ Quick Edit Dashboard - Edit Anything Anytime!
						</Typography>
						<Chip label="Click any edit button to modify instantly" color="info" />
					</Stack>
					
					<Grid container spacing={3}>
						{/* Recent Guests */}
						<Grid item xs={12} md={4}>
							<Card sx={{ background: 'linear-gradient(135deg, #ecfccb 0%, #d9f99d 100%)', border: '1px solid #84cc16' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
										<PersonIcon color="success" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>Recent Guests</Typography>
									</Stack>
									<List dense>
										{recentGuests.map((guest) => (
											<ListItem key={guest.id} divider>
												<ListItemText 
													primary={guest.name}
													secondary={`${guest.phone} • ${guest.lang.toUpperCase()}`}
												/>
												<ListItemSecondaryAction>
													<Stack direction="row" spacing={0.5}>
														<Tooltip title="Send WhatsApp">
															<IconButton 
																size="small"
																onClick={() => sendWhatsAppMessage(guest.phone, `Hi ${guest.name}! 👋`)}
															>
																<WhatsAppIcon sx={{ color: '#25D366', fontSize: 18 }} />
															</IconButton>
														</Tooltip>
														<Tooltip title="Edit Guest">
															<IconButton 
																size="small"
																onClick={() => openEditModal('guest', guest)}
															>
																<EditIcon color="primary" sx={{ fontSize: 18 }} />
															</IconButton>
														</Tooltip>
													</Stack>
												</ListItemSecondaryAction>
											</ListItem>
										))}
									</List>
									<Button 
										size="small" 
										onClick={() => navigate('/guests')}
										sx={{ mt: 1 }}
									>
										View All Guests ({guests.length})
									</Button>
								</CardContent>
							</Card>
						</Grid>

						{/* Recent Drivers */}
						<Grid item xs={12} md={4}>
							<Card sx={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%)', border: '1px solid #f59e0b' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
										<PersonIcon color="warning" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>Recent Drivers</Typography>
									</Stack>
									<List dense>
										{recentDrivers.map((driver) => (
											<ListItem key={driver.id} divider>
												<ListItemText 
													primary={driver.name}
													secondary={
														<Stack direction="row" spacing={1} alignItems="center">
															<Chip 
																size="small" 
																label={driver.status} 
																color={driver.status === 'available' ? 'success' : driver.status === 'on_trip' ? 'warning' : 'error'}
																sx={{ fontSize: '0.7rem' }}
															/>
															<Typography variant="caption">{driver.currentLocation}</Typography>
														</Stack>
													}
												/>
												<ListItemSecondaryAction>
													<Stack direction="row" spacing={0.5}>
														<Tooltip title="Send WhatsApp">
															<IconButton 
																size="small"
																onClick={() => sendWhatsAppMessage(driver.phone, `Hi ${driver.name}! 👋`)}
															>
																<WhatsAppIcon sx={{ color: '#25D366', fontSize: 18 }} />
															</IconButton>
														</Tooltip>
														<Tooltip title="Edit Driver">
															<IconButton 
																size="small"
																onClick={() => openEditModal('driver', driver)}
															>
																<EditIcon color="primary" sx={{ fontSize: 18 }} />
															</IconButton>
														</Tooltip>
													</Stack>
												</ListItemSecondaryAction>
											</ListItem>
										))}
									</List>
									<Button 
										size="small" 
										onClick={() => navigate('/drivers')}
										sx={{ mt: 1 }}
									>
										View All Drivers ({drivers.length})
									</Button>
								</CardContent>
							</Card>
						</Grid>

						{/* Recent Vehicles */}
						<Grid item xs={12} md={4}>
							<Card sx={{ background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)', border: '1px solid #6366f1' }}>
								<CardContent>
									<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
										<DirectionsCarIcon color="primary" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>Recent Vehicles</Typography>
									</Stack>
									<List dense>
										{recentVehicles.map((vehicle) => (
											<ListItem key={vehicle.id} divider>
												<ListItemText 
													primary={`Bus #${vehicle.number}`}
													secondary={
														<Stack direction="row" spacing={1} alignItems="center">
															<Chip 
																size="small" 
																label={vehicle.status} 
																icon={vehicle.status === 'available' ? <CheckCircleIcon sx={{ fontSize: 12 }} /> : 
																	  vehicle.status === 'in_use' ? <DirectionsCarIcon sx={{ fontSize: 12 }} /> : 
																	  <BuildIcon sx={{ fontSize: 12 }} />}
																color={vehicle.status === 'available' ? 'success' : vehicle.status === 'in_use' ? 'warning' : 'error'}
																sx={{ fontSize: '0.7rem' }}
															/>
															<Typography variant="caption">{vehicle.type}</Typography>
														</Stack>
													}
												/>
												<ListItemSecondaryAction>
													<Tooltip title="Edit Vehicle">
														<IconButton 
															size="small"
															onClick={() => openEditModal('vehicle', vehicle)}
														>
															<EditIcon color="primary" sx={{ fontSize: 18 }} />
														</IconButton>
													</Tooltip>
												</ListItemSecondaryAction>
											</ListItem>
										))}
									</List>
									<Button 
										size="small" 
										onClick={() => navigate('/vehicles')}
										sx={{ mt: 1 }}
									>
										View All Vehicles ({buses.length})
									</Button>
								</CardContent>
							</Card>
						</Grid>
					</Grid>
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<Typography variant="h6" sx={{ mb: 2 }}>Today's Trip Schedule</Typography>
					<Box sx={{ height: 360, bgcolor: 'background.paper' }}>
						<DataGrid columns={columns} rows={rows} disableRowSelectionOnClick hideFooter />
					</Box>
				</CardContent>
			</Card>

			{pendingNotifications.length > 0 && (
				<Card>
					<CardContent>
						<Typography variant="h6" sx={{ mb: 2 }}>
							Recent Notifications ({pendingNotifications.length} pending)
						</Typography>
						<Stack spacing={1}>
							{pendingNotifications.slice(0, 3).map((notification) => {
								const driver = drivers.find(d => d.id === notification.driverId);
								return (
									<Box key={notification.id} sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
										<Typography variant="body2">
											<strong>{driver?.name}</strong>: {notification.message}
										</Typography>
										<Typography variant="caption" color="text.secondary">
											{new Date(notification.createdAt).toLocaleString()}
										</Typography>
									</Box>
								);
							})}
						</Stack>
						{pendingNotifications.length > 3 && (
							<Button variant="text" onClick={() => navigate('/notifications')} sx={{ mt: 1 }}>
								View all {pendingNotifications.length} notifications
							</Button>
						)}
					</CardContent>
				</Card>
			)}
			</Stack>

			{/* Universal Edit Modal */}
			<UniversalEditModal
				open={editModal.open}
				onClose={() => setEditModal({ open: false, type: null, data: {}, fields: [] })}
				onSave={handleSaveEdit}
				title={
					editModal.type === 'guest' ? `Edit Guest: ${editModal.data.name}` :
					editModal.type === 'driver' ? `Edit Driver: ${editModal.data.name}` :
					editModal.type === 'vehicle' ? `Edit Vehicle: Bus #${editModal.data.number}` :
					'Edit Item'
				}
				subtitle="Make changes instantly - they sync across all bookings and assignments"
				fields={editModal.fields}
				data={editModal.data}
				icon={
					editModal.type === 'guest' ? <PersonIcon /> :
					editModal.type === 'driver' ? <PersonIcon /> :
					editModal.type === 'vehicle' ? <DirectionsCarIcon /> :
					<EditIcon />
				}
				color={
					editModal.type === 'guest' ? 'success' :
					editModal.type === 'driver' ? 'warning' :
					editModal.type === 'vehicle' ? 'primary' :
					'primary'
				}
			/>
		</>
	);
};

export default Dashboard;


