import React from 'react';
import { 
	Dialog, DialogTitle, DialogContent, DialogActions, Button, 
	Typography, Box, Stack, Card, CardContent, Alert, Chip,
	IconButton, List, ListItem, ListItemText, ListItemIcon,
	Divider, Paper
} from '@mui/material';
import { format } from 'date-fns';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EventIcon from '@mui/icons-material/Event';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

interface TripData {
	id: string;
	name: string;
	date: string;
	depart: string;
	returnTime?: string;
	guest: {
		name: string;
		phone: string;
	};
	driver: {
		name: string;
		phone: string;
	};
	vehicle: {
		number: string;
		type: string;
	};
	pickup: {
		label: string;
	};
	destination: string;
}

interface TripConfirmationSystemProps {
	open: boolean;
	tripData: TripData | null;
	onClose: () => void;
	onConfirm: () => void;
	onReject: () => void;
}

const TripConfirmationSystem: React.FC<TripConfirmationSystemProps> = ({
	open,
	tripData,
	onClose,
	onConfirm,
	onReject
}) => {
	const [confirmationStep, setConfirmationStep] = React.useState<'pending' | 'confirmed' | 'rejected'>('pending');

	const handleConfirm = () => {
		setConfirmationStep('confirmed');
		setTimeout(() => {
			onConfirm();
			setConfirmationStep('pending');
		}, 2000);
	};

	const handleReject = () => {
		setConfirmationStep('rejected');
		setTimeout(() => {
			onReject();
			setConfirmationStep('pending');
		}, 2000);
	};

	if (!tripData) return null;

	if (confirmationStep === 'confirmed') {
		return (
			<Dialog open={open} maxWidth="sm" fullWidth disableEscapeKeyDown>
				<DialogContent sx={{ p: 4, textAlign: 'center' }}>
					<Box sx={{
						background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
						borderRadius: 3,
						p: 4,
						color: 'white',
						mb: 3
					}}>
						<CheckCircleIcon sx={{ fontSize: 64, mb: 2 }} />
						<Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
							Trip Confirmed! 🎉
						</Typography>
						<Typography variant="h6" sx={{ opacity: 0.9 }}>
							Messages sent to guest and driver
						</Typography>
					</Box>
					<Typography variant="body1" color="text.secondary">
						Redirecting...
					</Typography>
				</DialogContent>
			</Dialog>
		);
	}

	if (confirmationStep === 'rejected') {
		return (
			<Dialog open={open} maxWidth="sm" fullWidth disableEscapeKeyDown>
				<DialogContent sx={{ p: 4, textAlign: 'center' }}>
					<Box sx={{
						background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
						borderRadius: 3,
						p: 4,
						color: 'white',
						mb: 3
					}}>
						<CloseIcon sx={{ fontSize: 64, mb: 2 }} />
						<Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
							Trip Rejected ❌
						</Typography>
						<Typography variant="h6" sx={{ opacity: 0.9 }}>
							Booking cancelled and resources freed
						</Typography>
					</Box>
					<Typography variant="body1" color="text.secondary">
						Redirecting...
					</Typography>
				</DialogContent>
			</Dialog>
		);
	}

	return (
		<Dialog 
			open={open} 
			onClose={onClose}
			maxWidth="md" 
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: 3,
					background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
				}
			}}
		>
			<DialogTitle sx={{ 
				background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
				color: 'white',
				py: 3,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between'
			}}>
				<Stack direction="row" spacing={2} alignItems="center">
					<NotificationsActiveIcon sx={{ fontSize: 32 }} />
					<Box>
						<Typography variant="h5" sx={{ fontWeight: 700 }}>
							🚨 Admin Confirmation Required
						</Typography>
						<Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
							New trip booking needs your approval
						</Typography>
					</Box>
				</Stack>
				<IconButton onClick={onClose} sx={{ color: 'white' }}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 4 }}>
				<Stack spacing={3}>
					{/* Trip Overview Alert */}
					<Alert 
						severity="info" 
						icon={<EventIcon />}
						sx={{
							background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
							border: '1px solid #3b82f6'
						}}
					>
						<Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
							Trip: {tripData.name}
						</Typography>
						<Typography variant="body2">
							Scheduled for {format(new Date(tripData.date), 'EEEE, MMMM do, yyyy')} at {tripData.depart}
							{tripData.returnTime && ` (Return: ${tripData.returnTime})`}
						</Typography>
					</Alert>

					{/* Trip Details Grid */}
					<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
						{/* Guest Details */}
						<Card sx={{ 
							background: 'linear-gradient(135deg, #ecfccb 0%, #d9f99d 100%)',
							border: '1px solid #84cc16'
						}}>
							<CardContent>
								<Stack spacing={2}>
									<Stack direction="row" spacing={2} alignItems="center">
										<PersonIcon color="success" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>
											Guest Details
										</Typography>
									</Stack>
									<List dense>
										<ListItem disablePadding>
											<ListItemText 
												primary="Name" 
												secondary={tripData.guest.name}
												primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
											/>
										</ListItem>
										<ListItem disablePadding>
											<ListItemText 
												primary="Phone" 
												secondary={tripData.guest.phone}
												primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
											/>
										</ListItem>
									</List>
								</Stack>
							</CardContent>
						</Card>

						{/* Driver & Vehicle Details */}
						<Card sx={{ 
							background: 'linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%)',
							border: '1px solid #f59e0b'
						}}>
							<CardContent>
								<Stack spacing={2}>
									<Stack direction="row" spacing={2} alignItems="center">
										<DirectionsCarIcon color="warning" />
										<Typography variant="h6" sx={{ fontWeight: 600 }}>
											Driver & Vehicle
										</Typography>
									</Stack>
									<List dense>
										<ListItem disablePadding>
											<ListItemText 
												primary="Driver" 
												secondary={tripData.driver.name}
												primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
											/>
										</ListItem>
										<ListItem disablePadding>
											<ListItemText 
												primary="Driver Phone" 
												secondary={tripData.driver.phone}
												primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
											/>
										</ListItem>
										<ListItem disablePadding>
											<ListItemText 
												primary="Vehicle" 
												secondary={`${tripData.vehicle.number ? `#${tripData.vehicle.number}` : ''} ${tripData.vehicle.type}`}
												primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
											/>
										</ListItem>
									</List>
								</Stack>
							</CardContent>
						</Card>
					</Box>

					{/* Route Information */}
					<Card sx={{ 
						background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
						border: '1px solid #6366f1'
					}}>
						<CardContent>
							<Stack spacing={2}>
								<Stack direction="row" spacing={2} alignItems="center">
									<LocationOnIcon color="primary" />
									<Typography variant="h6" sx={{ fontWeight: 600 }}>
										Route Information
									</Typography>
								</Stack>
								<Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 2, alignItems: 'center' }}>
									<Paper sx={{ p: 2, textAlign: 'center', background: 'rgba(59, 130, 246, 0.1)' }}>
										<Typography variant="subtitle2" color="text.secondary">PICKUP</Typography>
										<Typography variant="body1" sx={{ fontWeight: 600 }}>
											{tripData.pickup.label}
										</Typography>
									</Paper>
									<Typography variant="h6" color="primary">→</Typography>
									<Paper sx={{ p: 2, textAlign: 'center', background: 'rgba(59, 130, 246, 0.1)' }}>
										<Typography variant="subtitle2" color="text.secondary">DESTINATION</Typography>
										<Typography variant="body1" sx={{ fontWeight: 600 }}>
											{tripData.destination}
										</Typography>
									</Paper>
								</Box>
							</Stack>
						</CardContent>
					</Card>

					{/* Warning Message */}
					<Alert severity="warning">
						<Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
							⚠️ Please Review Before Confirming
						</Typography>
						<Typography variant="body2">
							Once confirmed, WhatsApp and SMS messages will be sent to both guest and driver. 
							Driver will be marked as "ON TRIP" and vehicle will be marked as "IN USE".
						</Typography>
					</Alert>
				</Stack>
			</DialogContent>

			<DialogActions sx={{ 
				p: { xs: 2, sm: 3, md: 4 },
				gap: { xs: 1, sm: 2 },
				flexDirection: { xs: 'column', sm: 'row' },
				'& > button': {
					width: { xs: '100%', sm: 'auto' }
				}
			}}>
				<Button 
					onClick={onClose}
					variant="outlined"
					size="large"
					sx={{ 
						minWidth: { xs: '100%', sm: 120 },
						fontSize: { xs: '0.875rem', sm: '1rem' },
						py: { xs: 1.5, sm: 1 }
					}}
				>
					Review Later
				</Button>
				<Button 
					onClick={handleReject}
					variant="outlined"
					color="error"
					size="large"
					sx={{ 
						minWidth: { xs: '100%', sm: 120 },
						fontSize: { xs: '0.875rem', sm: '1rem' },
						py: { xs: 1.5, sm: 1 }
					}}
				>
					❌ Reject Trip
				</Button>
				<Button 
					onClick={handleConfirm}
					variant="contained"
					color="success"
					size="large"
					startIcon={<CheckCircleIcon />}
					sx={{ 
						minWidth: { xs: '100%', sm: 120 },
						fontSize: { xs: '0.875rem', sm: '1rem' },
						py: { xs: 1.5, sm: 1 },
						background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
						'&:hover': {
							background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
						}
					}}
				>
					✅ Confirm Trip
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default TripConfirmationSystem;