import React from 'react';
import { Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';

const Scanner: React.FC = () => {
	const [value, setValue] = React.useState('');
	const [result, setResult] = React.useState<string | null>(null);
	return (
		<Stack spacing={2}>
			<Stack direction="row" spacing={1}>
				<Button variant="contained">Scan</Button>
				<Button variant="outlined">Manual search</Button>
				<Typography variant="body2" color="success.main">Offline: OK</Typography>
			</Stack>
			<Card>
				<CardContent>
					<Box sx={{ height: 220, border: '2px dashed #bbb', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
						<Typography color="text.secondary">CAMERA VIEW (mock)</Typography>
					</Box>
				</CardContent>
			</Card>
			<TextField placeholder="Enter token to simulate scan" value={value} onChange={(e) => setValue(e.target.value)} />
			<Button onClick={() => setResult(value || 'JIVIKA-29MAR-000123')}>Simulate Scan</Button>
			{result && (
				<Card>
					<CardContent>
						<Typography variant="subtitle1">Rina Shah  · Bus 3 · Seat 17</Typography>
						<Typography>Pickup: Khaleej Centre  · Time: 06:00</Typography>
						<Typography>Status: NOT BOARDED</Typography>
						<Stack direction="row" spacing={1} sx={{ mt: 1 }}>
							<Button variant="contained">Mark Boarded</Button>
							<Button variant="outlined">Cannot board → reason</Button>
							<Button variant="outlined">Call</Button>
						</Stack>
					</CardContent>
				</Card>
			)}
		</Stack>
	);
};

export default Scanner;











