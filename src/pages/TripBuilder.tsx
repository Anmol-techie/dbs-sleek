import React from 'react';
import { Box, Button, Card, CardContent, Divider, Stack, TextField, Typography, MenuItem, Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText, Chip, Alert } from '@mui/material';
import { useStore } from '../store/database';

const TripBuilder: React.FC = () => {
	const { 
		addTrip, pickups, drivers, buses, searchDrivers, 
		getAvailableDrivers, getAvailableBuses, loadData 
	} = useStore();
	
	// Load data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);
	
	const [name, setName] = React.useState('');
	const [date, setDate] = React.useState(new Date().toISOString().split('T')[0]);
	const [depart, setDepart] = React.useState('06:00');
	const [returnTime, setReturnTime] = React.useState('18:00');
	const [notes, setNotes] = React.useState('');

	const [pickupRows, setPickupRows] = React.useState<any[]>([]);
	const [busRows, setBusRows] = React.useState<any[]>([]);

	// Update local state when data is loaded
	React.useEffect(() => {
		setPickupRows(pickups);
	}, [pickups]);

	React.useEffect(() => {
		setBusRows(buses.map(bus => ({
			id: bus.id,
			type: bus.type,
			seats: bus.seats,
			number: bus.number,
			driverId: bus.driverId,
			available: bus.available,
			status: bus.status
		})));
	}, [buses]);

	const [pickerOpen, setPickerOpen] = React.useState<{ open: boolean; rowId?: string }>({ open: false });
	const [q, setQ] = React.useState('');
	const [results, setResults] = React.useState<any[]>([]);
	
	// Handle driver search
	React.useEffect(() => {
		if (q && drivers.length > 0) {
			searchDrivers(q).then(setResults);
		} else {
			setResults([]);
		}
	}, [q, drivers, searchDrivers]);
	
	const availableDrivers = getAvailableDrivers();
	const availableBuses = getAvailableBuses();

	const saveTrip = async () => {
		try {
			await addTrip({ 
				name, 
				date, 
				depart, 
				returnTime, 
				pickupIds: pickupRows.map((p) => p.id), 
				busIds: busRows.map((b) => b.id) 
			});
			alert('Trip saved successfully!');
			// Reset form
			setName('');
			setDate(new Date().toISOString().split('T')[0]);
			setDepart('06:00');
			setReturnTime('18:00');
			setNotes('');
		} catch (error) {
			console.error('Failed to save trip:', error);
			alert('Failed to save trip. Please try again.');
		}
	};

	const getDriverName = (driverId: string | null) => {
		if (!driverId) return 'Unassigned';
		const driver = drivers.find(d => d.id === driverId);
		return driver ? `${driver.name} (${driver.status})` : 'Unknown';
	};

	const getBusStatusColor = (status: string | undefined) => {
		switch (status) {
			case 'available': return 'success';
			case 'in_use': return 'warning';
			case 'maintenance': return 'error';
			default: return 'default';
		}
	};

	return (
		<Stack spacing={3}>
			<Stack direction="row" spacing={2} alignItems="center">
				<Typography variant="h6">Trip Builder</Typography>
				<Chip label={`${availableDrivers.length} Drivers Available`} color="success" />
				<Chip label={`${availableBuses.length} Vehicles Available`} color="primary" />
			</Stack>

			{(availableDrivers.length < 2 || availableBuses.length < 2) && (
				<Alert severity="warning">
					Limited resources: Only {availableDrivers.length} drivers and {availableBuses.length} vehicles available!
				</Alert>
			)}
			<Card>
				<CardContent>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
						<TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
						<TextField label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} InputLabelProps={{ shrink: true }} />
						<TextField label="Depart" type="time" value={depart} onChange={(e) => setDepart(e.target.value)} InputLabelProps={{ shrink: true }} />
						<TextField label="Return" type="time" value={returnTime} onChange={(e) => setReturnTime(e.target.value)} InputLabelProps={{ shrink: true }} />
					</Stack>
					<TextField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} fullWidth sx={{ mt: 2 }} />
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<Typography variant="subtitle1">Pickup Points</Typography>
					<Button size="small" sx={{ mt: 1 }} onClick={() => setPickupRows((r) => [...r, { id: `p${r.length + 1}`, label: 'New Pickup', mapUrl: '' }])}>+ Add Pickup</Button>
					<Stack sx={{ mt: 1 }} spacing={1}>
						{pickupRows.map((row, idx) => (
							<Stack key={row.id} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
								<TextField label="Label" value={row.label} onChange={(e) => setPickupRows((r) => r.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} fullWidth />
								<TextField label="Map URL" value={row.mapUrl} onChange={(e) => setPickupRows((r) => r.map((x, i) => (i === idx ? { ...x, mapUrl: e.target.value } : x)))} fullWidth />
							</Stack>
						))}
					</Stack>
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<Typography variant="subtitle1">Vehicle & Driver Assignment</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
						Select vehicles and assign available drivers for this trip
					</Typography>
					<Stack spacing={2}>
						{busRows.map((row) => (
							<Card key={row.id} variant="outlined" sx={{ p: 2 }}>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
									<Stack direction="column" alignItems="center">
										<Typography variant="h6">Bus #{row.number}</Typography>
										<Chip 
											label={row.status || 'available'} 
											color={getBusStatusColor(row.status) as any}
											size="small"
										/>
									</Stack>
									
									<Stack direction="column" sx={{ flex: 1 }}>
										<Typography><strong>Type:</strong> {row.type}</Typography>
										<Typography><strong>Capacity:</strong> {row.seats} seats</Typography>
										<Typography><strong>Driver:</strong> {getDriverName(row.driverId)}</Typography>
									</Stack>
									
									<Stack direction="column" spacing={1}>
										<Button 
											variant={row.driverId ? "outlined" : "contained"}
											onClick={() => setPickerOpen({ open: true, rowId: row.id })}
											disabled={row.status === 'maintenance'}
										>
											{row.driverId ? 'Change Driver' : 'Assign Driver'}
										</Button>
										{row.status === 'maintenance' && (
											<Typography variant="caption" color="error">
												Under Maintenance
											</Typography>
										)}
									</Stack>
								</Stack>
							</Card>
						))}
					</Stack>
				</CardContent>
			</Card>

			<Stack direction="row" spacing={2}>
				<Button variant="contained" onClick={saveTrip}>Save Trip</Button>
				<Button variant="outlined">Save & Go Assign</Button>
				<Button variant="text">Cancel</Button>
			</Stack>

			<Dialog open={pickerOpen.open} onClose={() => setPickerOpen({ open: false })} fullWidth maxWidth="sm">
				<DialogTitle>Assign Driver to Vehicle</DialogTitle>
				<DialogContent>
					<Alert severity="info" sx={{ mb: 2 }}>
						Showing only available drivers. Total: {availableDrivers.length} available
					</Alert>
					<TextField autoFocus fullWidth placeholder="Search drivers" value={q} onChange={(e) => setQ(e.target.value)} sx={{ my: 1 }} />
					<List>
						{results.filter(d => d.available && d.status === 'available').map((d) => (
							<ListItem key={d.id} button onClick={() => {
								setBusRows((rows) => rows.map((r) => (r.id === pickerOpen.rowId ? { ...r, driverId: d.id } : r)));
								setPickerOpen({ open: false });
							}}>
								<ListItemText 
									primary={
										<Stack direction="row" spacing={1} alignItems="center">
											<Typography>{d.name}</Typography>
											<Chip label={d.status} color="success" size="small" />
											<Chip label={`⭐ ${d.rating}`} size="small" />
										</Stack>
									}
									secondary={`${d.phone} · ${d.defaultBusType ?? ''} · Location: ${d.currentLocation}`} 
								/>
							</ListItem>
						))}
						{results.filter(d => d.available && d.status === 'available').length === 0 && (
							<ListItem>
								<ListItemText primary="No available drivers found" secondary="All drivers are either busy or off-duty" />
							</ListItem>
						)}
						<Divider />
						<ListItem button onClick={() => alert('Add new driver form (mock)')}>
							<ListItemText primary="+ Add new driver" />
						</ListItem>
					</List>
				</DialogContent>
			</Dialog>
		</Stack>
	);
};

export default TripBuilder;











