import React from 'react';
import { Box, Card, CardContent, Chip, Divider, Stack, Typography, Button } from '@mui/material';
import { useStore } from '../store/database';

const AssignmentBoard: React.FC = () => {
	const { guests, buses } = useStore();
	const [filterUnassigned, setFilterUnassigned] = React.useState(true);

	const unassigned = guests.filter((g) => !g.assignedBusId);
	const byBus = buses.map((b) => ({
		bus: b,
		guests: guests.filter((g) => g.assignedBusId === b.id),
	}));

	return (
		<Stack spacing={2}>
			<Stack direction="row" spacing={2} alignItems="center">
				<Typography variant="h6">Assignment Board</Typography>
				<Chip label={`Unassigned (${unassigned.length})`} />
				<Button size="small" variant={filterUnassigned ? 'contained' : 'outlined'} onClick={() => setFilterUnassigned((v) => !v)}>
					Show only unassigned
				</Button>
				<Button size="small" variant="outlined">Auto-Assign (mock)</Button>
			</Stack>
			<Divider />
			<Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
				<Card sx={{ minWidth: 280, flex: 1 }}>
					<CardContent>
						<Typography variant="subtitle1">Unassigned</Typography>
						<Stack spacing={1} sx={{ mt: 1 }}>
							{unassigned.slice(0, 15).map((g) => (
								<Box key={g.id} sx={{ p: 1, bgcolor: 'background.default', borderRadius: 1, border: '1px dashed #ddd' }}>
									<Typography variant="body2">{g.name} · {g.phone} · {g.lang}</Typography>
								</Box>
							))}
						</Stack>
					</CardContent>
				</Card>
				{byBus.map(({ bus, guests: g }) => (
					<Card key={bus.id} sx={{ minWidth: 280, flex: 1 }}>
						<CardContent>
							<Typography variant="subtitle1">Bus {bus.number} {bus.type}</Typography>
							<Chip size="small" sx={{ mt: 0.5 }} label={`${g.length}/${bus.seats}`} />
							<Stack spacing={1} sx={{ mt: 1 }}>
								{g.slice(0, 15).map((guest) => (
									<Box key={guest.id} sx={{ p: 1, bgcolor: 'background.default', borderRadius: 1, border: '1px solid #eee' }}>
										<Typography variant="body2">{guest.name} · {guest.phone} · {guest.lang}</Typography>
									</Box>
								))}
							</Stack>
						</CardContent>
					</Card>
				))}
			</Stack>
		</Stack>
	);
};

export default AssignmentBoard;












