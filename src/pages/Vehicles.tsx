import React from 'react';
import { 
	Box, Button, Card, CardContent, Stack, TextField, Typography, Chip, MenuItem,
	IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Tooltip
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BuildIcon from '@mui/icons-material/Build';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import { useStore } from '../store/database';
import DubaiCarInput from '../components/DubaiCarInput';
import LocationAutocomplete, { LocationData } from '../components/LocationAutocomplete';

const Vehicles: React.FC = () => {
	const { cars, addCar, updateCar, deleteCar, getAvailableCars, drivers, loadData } = useStore();

	// Load data on mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);
	const [type, setType] = React.useState('');
	const [seats, setSeats] = React.useState(4);
	const [number, setNumber] = React.useState('');
	const [location, setLocation] = React.useState<LocationData | null>(null);

	// Edit state
	const [editDialog, setEditDialog] = React.useState<{open: boolean, vehicle: any}>({open: false, vehicle: null});
	const [deleteDialog, setDeleteDialog] = React.useState<{open: boolean, vehicleId: string}>({open: false, vehicleId: ''});
	
	const [editForm, setEditForm] = React.useState({
		type: '',
		seats: 4,
		number: '',
		location: null as LocationData | null,
		status: 'available',
		driverId: ''
	});

	const handleEditClick = (vehicle: any) => {
		// Parse the location string back to LocationData if it exists
		const locationData = vehicle.location ? { 
			name: vehicle.location, 
			address: vehicle.location 
		} as LocationData : null;
		
		setEditForm({
			type: vehicle.type,
			seats: vehicle.seats,
			number: vehicle.number,
			location: locationData,
			status: vehicle.status || 'available',
			driverId: vehicle.driverId || ''
		});
		setEditDialog({open: true, vehicle});
	};

	const handleSaveEdit = async () => {
		if (editDialog.vehicle && updateCar) {
			try {
				const updateData = {
					...editForm,
					location: editForm.location ? (editForm.location.name || editForm.location.address) : ''
				};
				await updateCar(editDialog.vehicle.id, updateData);
				setEditDialog({open: false, vehicle: null});
			} catch (error) {
				console.error('Failed to update vehicle:', error);
				alert('Failed to update vehicle. Please try again.');
			}
		}
	};

	const handleDelete = async (vehicleId: string) => {
		if (deleteCar) {
			try {
				await deleteCar(vehicleId);
				setDeleteDialog({open: false, vehicleId: ''});
			} catch (error) {
				console.error('Failed to delete vehicle:', error);
				alert('Failed to delete vehicle. Please try again.');
			}
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'available': return 'success';
			case 'in_use': return 'warning';
			case 'maintenance': return 'error';
			default: return 'default';
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case 'available': return <CheckCircleIcon fontSize="small" />;
			case 'in_use': return <DirectionsCarIcon fontSize="small" />;
			case 'maintenance': return <BuildIcon fontSize="small" />;
			default: return <WarningIcon fontSize="small" />;
		}
	};

	const columns: GridColDef[] = [
		{ 
			field: 'number', 
			headerName: 'Vehicle #', 
			width: 100,
			renderCell: (params) => (
				<Typography variant="body2" sx={{ fontWeight: 600 }}>
					#{params.value}
				</Typography>
			)
		},
		{ field: 'type', headerName: 'Type', width: 120 },
		{ 
			field: 'seats', 
			headerName: 'Seats', 
			width: 80,
			renderCell: (params) => (
				<Typography variant="body2" sx={{ fontWeight: 600 }}>
					{params.value} 👥
				</Typography>
			)
		},
		{ 
			field: 'status', 
			headerName: 'Status', 
			width: 130,
			renderCell: (params) => (
				<Chip 
					icon={getStatusIcon(params.value || 'available')}
					label={params.value || 'available'} 
					color={getStatusColor(params.value || 'available') as any}
					size="small"
					variant="filled"
				/>
			)
		},
		{ 
			field: 'driverId', 
			headerName: 'Assigned Driver', 
			flex: 1,
			renderCell: (params) => {
				if (!params.value) return <Typography color="text.secondary">Unassigned</Typography>;
				const driver = drivers.find(d => d.id === params.value);
				return driver ? (
					<Typography>
						👨‍✈️ {driver.name}
					</Typography>
				) : 'Unknown Driver';
			}
		},
		{ field: 'location', headerName: 'Location', flex: 1 },
		{
			field: 'actions',
			type: 'actions',
			headerName: 'Actions',
			width: 180,
			getActions: (params) => [
				<GridActionsCellItem
					icon={
						<Tooltip title="Edit Vehicle">
							<EditIcon color="primary" />
						</Tooltip>
					}
					label="Edit"
					onClick={() => handleEditClick(params.row)}
				/>,
				<GridActionsCellItem
					icon={
						<Tooltip title={params.row.status === 'available' ? 'Set Maintenance' : 'Set Available'}>
							{params.row.status === 'available' ? <BuildIcon color="warning" /> : <CheckCircleIcon color="success" />}
						</Tooltip>
					}
					label="Toggle Status"
					onClick={async () => {
						if (updateCar) {
							try {
								await updateCar(params.row.id, { 
									status: params.row.status === 'available' ? 'maintenance' : 'available',
									available: params.row.status !== 'available'
								});
							} catch (error) {
								console.error('Failed to update vehicle status:', error);
								alert('Failed to update vehicle status. Please try again.');
							}
						}
					}}
				/>,
				<GridActionsCellItem
					icon={
						<Tooltip title="Delete Vehicle">
							<DeleteIcon color="error" />
						</Tooltip>
					}
					label="Delete"
					onClick={() => {
						console.log('Delete clicked for vehicle:', params.row.id);
						setDeleteDialog({open: true, vehicleId: params.row.id});
					}}
				/>,
			],
		},
	];

	const rows = cars?.map((c) => ({ id: c.id, ...c })) || [];
	const availableCars = getAvailableCars ? getAvailableCars() : [];
	

	async function onAdd() {
		if (!number || !type || !addCar) return;
		try {
			await addCar({ 
				type, 
				seats,
				number,
				available: true,
				status: 'available',
				location: location ? (location.name || location.address) : ''
			});
			setNumber('');
			setType('');
			setSeats(4); // Reset to default
			setLocation(null);
		} catch (error) {
			console.error('Failed to add vehicle:', error);
			alert('Failed to add vehicle. Please try again.');
		}
	}

	return (
		<Stack spacing={4}>
			{/* Header */}
			<Box sx={{ 
				background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
				borderRadius: 3,
				p: 4,
				color: 'white'
			}}>
				<Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
					🚗 Vehicle Fleet Management
				</Typography>
				<Typography variant="h6" sx={{ opacity: 0.9 }}>
					Add, edit, and manage all your vehicles - Edit anytime with full control!
				</Typography>
			</Box>

			{/* Fleet Status Cards */}
			<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
				<Card sx={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
					<CardContent>
						<Stack direction="row" spacing={2} alignItems="center">
							<CheckCircleIcon sx={{ fontSize: 32 }} />
							<Box>
								<Typography variant="h4" sx={{ fontWeight: 700 }}>
									{availableCars.length}
								</Typography>
								<Typography variant="body2">Available</Typography>
							</Box>
						</Stack>
					</CardContent>
				</Card>
				<Card sx={{ flex: 1, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white' }}>
					<CardContent>
						<Stack direction="row" spacing={2} alignItems="center">
							<DirectionsCarIcon sx={{ fontSize: 32 }} />
							<Box>
								<Typography variant="h4" sx={{ fontWeight: 700 }}>
									{cars?.filter(c => c.status === 'in_use').length || 0}
								</Typography>
								<Typography variant="body2">In Use</Typography>
							</Box>
						</Stack>
					</CardContent>
				</Card>
				<Card sx={{ flex: 1, background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white' }}>
					<CardContent>
						<Stack direction="row" spacing={2} alignItems="center">
							<BuildIcon sx={{ fontSize: 32 }} />
							<Box>
								<Typography variant="h4" sx={{ fontWeight: 700 }}>
									{cars?.filter(c => c.status === 'maintenance').length || 0}
								</Typography>
								<Typography variant="body2">Maintenance</Typography>
							</Box>
						</Stack>
					</CardContent>
				</Card>
			</Stack>
			
			{/* Add New Vehicle */}
			<Card>
				<CardContent>
					<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
						<DirectionsCarIcon color="primary" />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>Add New Vehicle</Typography>
					</Stack>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
						<DubaiCarInput
							value={number}
							onChange={setNumber}
							label="Vehicle Number"
						/>
						<TextField 
							label="Vehicle Type" 
							value={type} 
							onChange={(e) => setType(e.target.value)}
							placeholder="e.g., Rolls Royce, Bentley, Mercedes"
							sx={{ minWidth: 200 }}
						/>
						<TextField 
							label="Seats" 
							select
							value={seats} 
							onChange={(e) => setSeats(Number(e.target.value))}
							sx={{ minWidth: 100 }}
						>
							{[2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
								<MenuItem key={num} value={num}>
									{num}
								</MenuItem>
							))}
						</TextField>
						<LocationAutocomplete
							label="Current Location"
							value={location}
							onChange={setLocation}
							placeholder="e.g., Al Barsha Depot"
							sx={{ flex: 1 }}
						/>
						<Button 
							variant="contained" 
							onClick={onAdd}
							disabled={!number || !type}
							sx={{ minWidth: 140 }}
						>
							Add Vehicle
						</Button>
					</Stack>
				</CardContent>
			</Card>
			
			{/* Vehicle Fleet Table */}
			<Card>
				<CardContent>
					<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
						<Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
							Fleet Overview ({cars?.length || 0} vehicles) - Click Edit ✏️ anytime!
						</Typography>
					</Stack>
					<Box sx={{ height: 600, width: '100%' }}>
						<DataGrid 
							rows={rows} 
							columns={columns} 
							pageSizeOptions={[10, 25, 50]}
							disableRowSelectionOnClick
							sx={{
								'& .MuiDataGrid-row:hover': {
									backgroundColor: 'rgba(102, 126, 234, 0.1)',
								},
								'& .MuiDataGrid-cell': {
									borderBottom: '1px solid #f0f0f0',
								}
							}}
						/>
					</Box>
				</CardContent>
			</Card>

			{/* Edit Vehicle Dialog */}
			<Dialog open={editDialog.open} onClose={() => setEditDialog({open: false, vehicle: null})} maxWidth="md" fullWidth>
				<DialogTitle sx={{ 
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}>
					<Stack direction="row" spacing={2} alignItems="center">
						<EditIcon />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Edit Vehicle: #{editDialog.vehicle?.number}
						</Typography>
					</Stack>
					<IconButton onClick={() => setEditDialog({open: false, vehicle: null})} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Alert severity="info" sx={{ mb: 3 }}>
						<Typography variant="body2">
							✏️ <strong>Edit anytime!</strong> Changes are applied instantly across all bookings and assignments.
						</Typography>
					</Alert>
					<Stack spacing={3} sx={{ mt: 1 }}>
						<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
							<DubaiCarInput
								fullWidth
								value={editForm.number}
								onChange={(number) => setEditForm(prev => ({...prev, number}))}
								label="Vehicle Number"
							/>
							<TextField
								fullWidth
								label="Vehicle Type"
								value={editForm.type}
								onChange={(e) => setEditForm(prev => ({...prev, type: e.target.value}))}
								placeholder="e.g., Rolls Royce, Bentley, Mercedes"
							/>
							<TextField 
								select
								label="Seats" 
								value={editForm.seats} 
								onChange={(e) => setEditForm(prev => ({...prev, seats: Number(e.target.value)}))}
								sx={{ minWidth: 120 }}
							>
								{[2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
									<MenuItem key={num} value={num}>
										{num}
									</MenuItem>
								))}
							</TextField>
						</Stack>
						<LocationAutocomplete
							fullWidth
							label="Current Location"
							value={editForm.location}
							onChange={(location) => setEditForm(prev => ({...prev, location}))}
							placeholder="e.g., Al Barsha Depot"
						/>
						<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
							<TextField
								select
								fullWidth
								label="Status"
								value={editForm.status}
								onChange={(e) => setEditForm(prev => ({...prev, status: e.target.value}))}
							>
								<MenuItem value="available">Available</MenuItem>
								<MenuItem value="in_use">In Use</MenuItem>
								<MenuItem value="maintenance">Maintenance</MenuItem>
							</TextField>
							<TextField
								select
								fullWidth
								label="Assigned Driver"
								value={editForm.driverId}
								onChange={(e) => setEditForm(prev => ({...prev, driverId: e.target.value}))}
							>
								<MenuItem value="">No Driver Assigned</MenuItem>
								{drivers.map(driver => (
									<MenuItem key={driver.id} value={driver.id}>
										{driver.name} ({driver.status})
									</MenuItem>
								))}
							</TextField>
						</Stack>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => setEditDialog({open: false, vehicle: null})}>
						Cancel
					</Button>
					<Button 
						variant="contained" 
						onClick={handleSaveEdit}
						startIcon={<SaveIcon />}
						disabled={!editForm.number || !editForm.type}
					>
						Save Changes
					</Button>
				</DialogActions>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({open: false, vehicleId: ''})}>
				<DialogTitle sx={{ color: 'error.main' }}>
					🗑️ Delete Vehicle
				</DialogTitle>
				<DialogContent>
					<Typography>
						Are you sure you want to delete this vehicle? This action cannot be undone and will affect all related bookings.
					</Typography>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setDeleteDialog({open: false, vehicleId: ''})}>
						Cancel
					</Button>
					<Button 
						variant="contained" 
						color="error" 
						onClick={() => handleDelete(deleteDialog.vehicleId)}
						startIcon={<DeleteIcon />}
					>
						Delete Vehicle
					</Button>
				</DialogActions>
			</Dialog>
		</Stack>
	);
};

export default Vehicles;