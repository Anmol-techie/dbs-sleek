import React from 'react';
import { Card, CardContent, Stack, Typography, Button } from '@mui/material';
import { QRCodeCanvas } from 'qrcode.react';

const QRPass: React.FC = () => {
	const token = 'JIVIKA-29MAR-000123';
	return (
		<Stack alignItems="center" spacing={2}>
			<Card sx={{ p: 2, width: 420, maxWidth: '95vw', textAlign: 'center' }}>
				<CardContent>
					<QRCodeCanvas value={token} size={240} />
					<Typography variant="h6" sx={{ mt: 2 }}>Rina Shah</Typography>
					<Typography>Event: Jainam Jivika</Typography>
					<Typography>Trip: 29-Mar 06:00 · Bus: 3</Typography>
					<Typography>Pickup: Khaleej Centre</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Token: {token}</Typography>
					<Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 2 }}>
						<Button variant="outlined">Download PDF</Button>
						<Button variant="contained">Send to WhatsApp</Button>
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
};

export default QRPass;


