import React from 'react';
import { Box, Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useStore } from '../store/database';

const MessageComposer: React.FC = () => {
	const { templates, trips, guests, buses, loadData } = useStore();

	// Load data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);

	const template = templates[0];
	const trip = trips[0];
	const segmentLabel = 'All assigned NOT messaged';
	const recipients = guests.filter((g) => g.assignedBusId);

	if (!template || !trip) {
		return (
			<Box sx={{ p: 3, textAlign: 'center' }}>
				<Typography variant="h6" color="text.secondary">
					{!template && 'No templates available. '}
					{!trip && 'No trips available. '}
					Please create some data first.
				</Typography>
			</Box>
		);
	}

	const columns: GridColDef[] = [
		{ field: 'guest', headerName: 'Guest', flex: 1 },
		{ field: 'body', headerName: 'Message Body (rendered)', flex: 3 },
	];

	function renderMessage(gId: string) {
		const g = guests.find((x) => x.id === gId)!;
		const bus = buses.find((b) => b.id === g.assignedBusId);
		const pickupLabel = 'Khaleej Centre';
		const map = 'https://maps.app.goo.gl/K7QLjczEmMhSQ2Jw6';
		return template.body
			.replace('{{1}}', g.name)
			.replace('{{2}}', bus?.number ?? '?')
			.replace('{{3}}', trip.depart)
			.replace('{{4}}', pickupLabel)
			.replace('{{5}}', map)
			.replace('{{6}}', 'QR123');
	}

	const rows = recipients.slice(0, 5).map((g) => ({ id: g.id, guest: g.name, body: renderMessage(g.id) }));

	return (
		<Stack spacing={2}>
			<Card>
				<CardContent>
					<Typography variant="h6">Step 1: Choose Audience</Typography>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
						<TextField label="Trip" select defaultValue={trip.id} sx={{ width: 220 }}>
							<MenuItem value={trip.id}>{trip.name}</MenuItem>
						</TextField>
						<TextField label="Segment" select defaultValue="assigned_not_messaged" sx={{ width: 260 }}>
							<MenuItem value="assigned_not_messaged">{segmentLabel} ({recipients.length} recipients)</MenuItem>
						</TextField>
					</Stack>
				</CardContent>
			</Card>
			<Card>
				<CardContent>
					<Typography variant="h6">Step 2: Template + Variables</Typography>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
						<TextField label="Template" select defaultValue={template.id} sx={{ width: 260 }}>
							<MenuItem value={template.id}>{template.name}</MenuItem>
						</TextField>
						<TextField label="Language" select defaultValue="en" sx={{ width: 160 }}>
							<MenuItem value="en">en</MenuItem>
						</TextField>
					</Stack>
				</CardContent>
			</Card>
			<Card>
				<CardContent>
					<Typography variant="h6">Step 3: Preview</Typography>
					<Box sx={{ height: 360, mt: 1 }}>
						<DataGrid rows={rows} columns={columns} hideFooter disableRowSelectionOnClick />
					</Box>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
						<Button variant="contained">Send Messages</Button>
						<Button variant="outlined">Schedule</Button>
						<TextField label="Throttle (msg/s)" defaultValue={20} sx={{ width: 200 }} />
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
};

export default MessageComposer;











