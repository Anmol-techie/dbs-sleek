import React from 'react';
import { Box, Button, Card, CardContent, Chip, Stack, TextField, Typography } from '@mui/material';

const RepliesInbox: React.FC = () => {
	const items = [
		{ id: 1, name: 'Rina Shah', phone: '+9715...', text: 'I will be late 10m' },
		{ id: 2, name: 'Guest 2', phone: '+9715...', text: 'Pickup map?' },
	];
	return (
		<Stack spacing={2}>
			<Stack direction="row" spacing={1} alignItems="center">
				<Chip label="Unresolved" color="primary" />
				<TextField label="By Trip" size="small" sx={{ width: 220 }} />
				<TextField label="By Tag" size="small" sx={{ width: 220 }} />
			</Stack>
			<Card>
				<CardContent>
					<Stack spacing={1}>
						{items.map((it) => (
							<Box key={it.id} sx={{ p: 1, borderRadius: 1, bgcolor: 'background.default', display: 'flex', justifyContent: 'space-between' }}>
								<Box>
									<Typography variant="subtitle2">{it.name} {it.phone}</Typography>
									<Typography variant="body2">"{it.text}"</Typography>
								</Box>
								<Button variant="outlined" size="small">Open</Button>
							</Box>
						))}
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
};

export default RepliesInbox;











