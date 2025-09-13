import React from 'react';
import { Box, Button, Card, CardContent, Checkbox, FormControlLabel, Stack, TextField, Typography, Chip, Rating, MenuItem, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Alert } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useTheme } from '@mui/material/styles';
import { format } from 'date-fns';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import { useStore } from '../store/database';
import DubaiPhoneInput from '../components/DubaiPhoneInput';

const Drivers: React.FC = () => {
	const { drivers, addDriver, updateDriver, deleteDriver, getAvailableDrivers, loadData, loading } = useStore();

	// Load data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);

	const [name, setName] = React.useState('');
	const [phone, setPhone] = React.useState('');
	const [available, setAvailable] = React.useState(true);
	const [status, setStatus] = React.useState<'available' | 'on_trip' | 'off_duty'>('available');
	const [location, setLocation] = React.useState('');
	
	// Check-in/Check-out state
	const [checkInDialog, setCheckInDialog] = React.useState<{open: boolean, driverId: string, type: 'in' | 'out'}>({
		open: false,
		driverId: '',
		type: 'in'
	});
	const [checkInLocation, setCheckInLocation] = React.useState('');

	const theme = useTheme();
	const isXs = useMediaQuery(theme.breakpoints.down('sm'));

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'available': return 'success';
			case 'on_trip': return 'warning';
			case 'off_duty': return 'error';
			default: return 'default';
		}
	};

	const handleCheckIn = (driverId: string, type: 'in' | 'out') => {
		setCheckInDialog({ open: true, driverId, type });
		setCheckInLocation('');
	};

	const confirmCheckIn = async () => {
		const now = new Date();
		const driver = drivers.find(d => d.id === checkInDialog.driverId);
		
		try {
			if (checkInDialog.type === 'in') {
				await updateDriver(checkInDialog.driverId, {
					status: 'available',
					available: true,
					checkInTime: now,
					currentLocation: checkInLocation || 'Unknown Location',
					lastActiveTime: now
				});
			} else {
				await updateDriver(checkInDialog.driverId, {
					status: 'off_duty',
					available: false,
					checkOutTime: now,
					currentLocation: checkInLocation || 'Unknown Location',
					lastActiveTime: now
				});
			}
		} catch (error) {
			console.error('Failed to update driver:', error);
		}
		
		setCheckInDialog({ open: false, driverId: '', type: 'in' });
	};

	const handleDelete = async (id: string) => {
		if (window.confirm('Are you sure you want to delete this driver?')) {
			try {
				await deleteDriver(id);
			} catch (error) {
				console.error('Failed to delete driver:', error);
			}
		}
	};

	const columns: GridColDef[] = [
		{ field: 'name', headerName: 'Name', flex: 1 },
		{ field: 'phone', headerName: 'Phone', flex: 1 },
		{ 
			field: 'status', 
			headerName: 'Status', 
			width: 120,
			renderCell: (params) => (
				<Chip 
					label={params.value || 'available'} 
					color={getStatusColor(params.value || 'available') as any}
					size="small"
				/>
			)
		},
		{ 
			field: 'checkInTime', 
			headerName: 'Check-in Time', 
			width: 130,
			renderCell: (params) => (
				<Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
					{params.value ? (
						<>
							<AccessTimeIcon fontSize="small" color="success" />
							{format(new Date(params.value), 'HH:mm:ss')}
						</>
					) : '-'}
				</Typography>
			)
		},
		{ field: 'currentLocation', headerName: 'Location', flex: 1 },
		{ 
			field: 'rating', 
			headerName: 'Rating', 
			width: 120,
			renderCell: (params) => (
				<Rating value={params.value || 0} readOnly size="small" />
			)
		},
		{
			field: 'actions',
			headerName: 'Actions',
			width: 250,
			renderCell: (params) => (
				<Stack direction="row" spacing={0.5}>
					<Button 
						size="small" 
						variant={params.row.status === 'available' ? 'outlined' : 'contained'}
						color={params.row.status === 'available' ? 'error' : 'success'}
						startIcon={params.row.status === 'available' ? <LogoutIcon /> : <LoginIcon />}
						onClick={() => handleCheckIn(params.row.id, params.row.status === 'available' ? 'out' : 'in')}
						sx={{ minWidth: 90 }}
					>
						{params.row.status === 'available' ? 'Check Out' : 'Check In'}
					</Button>
					<IconButton
						size="small"
						color="error"
						onClick={() => handleDelete(params.row.id)}
						title="Delete Driver"
					>
						<DeleteIcon fontSize="small" />
					</IconButton>
				</Stack>
			)
		},
	];

	const rows = drivers.map((d) => ({ id: d.id, ...d }));
	const availableDrivers = getAvailableDrivers();

	const onAdd = async () => {
		if (!name || !phone) return;
		try {
			await addDriver({ 
				name, 
				phone, 
				available,
				status,
				currentLocation: location,
				rating: 4.0
			});
			setName('');
			setPhone('');
			setLocation('');
		} catch (error) {
			console.error('Failed to add driver:', error);
		}
	};

	return (
		<Stack spacing={2}>
			<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'flex-start', sm: 'center' }}>
				<Typography variant="h6">Drivers Management</Typography>
				<Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
					<Chip label={`${availableDrivers.length} Available`} color="success" size={isXs ? 'small' : 'medium'} />
					<Chip label={`${drivers.filter(d => d.status === 'on_trip').length} On Trip`} color="warning" size={isXs ? 'small' : 'medium'} />
					<Chip label={`${drivers.filter(d => d.status === 'off_duty').length} Off Duty`} color="error" size={isXs ? 'small' : 'medium'} />
				</Stack>
			</Stack>
			
			<Card>
				<CardContent>
					<Typography variant="subtitle1" sx={{ mb: 2 }}>Add New Driver</Typography>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'stretch', sm: 'center' }}>
						<TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} size="small" fullWidth />
						<DubaiPhoneInput 
							value={phone} 
							onChange={setPhone} 
						/>
						<TextField 
							label="Status" 
							select 
							value={status} 
							onChange={(e) => setStatus(e.target.value as any)} 
							size="small" 
							sx={{ width: { xs: '100%', sm: 140 } }}
						>
							<MenuItem value="available">Available</MenuItem>
							<MenuItem value="on_trip">On Trip</MenuItem>
							<MenuItem value="off_duty">Off Duty</MenuItem>
						</TextField>
						<TextField label="Location" value={location} onChange={(e) => setLocation(e.target.value)} size="small" sx={{ width: { xs: '100%', sm: 160 } }} />
						<Button variant="contained" onClick={onAdd} fullWidth={isXs}>Add Driver</Button>
					</Stack>
				</CardContent>
			</Card>
			<Card>
				<CardContent>
					<Box sx={{ height: { xs: 520, sm: 460 }, '& .MuiDataGrid-columnHeaders': { fontSize: isXs ? 12 : 14 }, '& .MuiDataGrid-cell': { fontSize: isXs ? 12 : 14 } }}>
						<DataGrid 
							rows={rows} 
							columns={columns} 
							hideFooter 
							disableRowSelectionOnClick 
							density={isXs ? 'compact' : 'standard'}
							columnVisibilityModel={{ currentLocation: !isXs, rating: !isXs }}
							autoHeight={false}
						/>
					</Box>
				</CardContent>
			</Card>

			{/* Check-in/Check-out Dialog */}
			<Dialog 
				open={checkInDialog.open} 
				onClose={() => setCheckInDialog({ open: false, driverId: '', type: 'in' })}
				maxWidth="sm" 
				fullWidth
			>
				<DialogTitle sx={{ 
					background: checkInDialog.type === 'in' 
						? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
						: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						{checkInDialog.type === 'in' ? <LoginIcon /> : <LogoutIcon />}
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							{checkInDialog.type === 'in' ? 'Driver Check-In' : 'Driver Check-Out'}
						</Typography>
					</Stack>
					<IconButton 
						onClick={() => setCheckInDialog({ open: false, driverId: '', type: 'in' })} 
						sx={{ color: 'white' }}
					>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Stack spacing={3} sx={{ mt: 1 }}>
						<Alert severity={checkInDialog.type === 'in' ? 'success' : 'warning'}>
							{checkInDialog.type === 'in' 
								? '✅ Driver will be marked as AVAILABLE and ready for trips'
								: '⚠️ Driver will be marked as OFF DUTY and unavailable for trips'
							}
						</Alert>
						
						<Typography variant="body1">
							<strong>Driver:</strong> {drivers.find(d => d.id === checkInDialog.driverId)?.name}
						</Typography>
						
						<Typography variant="body1">
							<strong>Time:</strong> {format(new Date(), 'HH:mm:ss dd/MM/yyyy')}
						</Typography>
						
						<TextField
							fullWidth
							label={`${checkInDialog.type === 'in' ? 'Check-in' : 'Check-out'} Location`}
							value={checkInLocation}
							onChange={(e) => setCheckInLocation(e.target.value)}
							placeholder={`e.g., ${checkInDialog.type === 'in' ? 'Dubai Marina Office' : 'Al Barsha Depot'}`}
							helperText="Enter the location where driver is checking in/out"
						/>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => setCheckInDialog({ open: false, driverId: '', type: 'in' })}>
						Cancel
					</Button>
					<Button 
						variant="contained" 
						onClick={confirmCheckIn}
						color={checkInDialog.type === 'in' ? 'success' : 'error'}
						startIcon={checkInDialog.type === 'in' ? <LoginIcon /> : <LogoutIcon />}
					>
						Confirm {checkInDialog.type === 'in' ? 'Check-In' : 'Check-Out'}
					</Button>
				</DialogActions>
			</Dialog>
		</Stack>
	);
};

export default Drivers;



