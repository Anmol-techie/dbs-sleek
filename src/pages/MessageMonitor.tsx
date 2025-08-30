import React from 'react';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';

const MessageMonitor: React.FC = () => {
	const columns: GridColDef[] = [
		{ field: 'batch', headerName: 'Batch ID', flex: 1 },
		{ field: 'template', headerName: 'Template', flex: 1 },
		{ field: 'recipients', headerName: 'Recipients', width: 140 },
		{ field: 'sent', headerName: 'Sent', width: 100 },
		{ field: 'deliver', headerName: 'Deliver', width: 100 },
		{ field: 'read', headerName: 'Read', width: 100 },
		{ field: 'fail', headerName: 'Fail', width: 100 },
	];
	const rows = [
		{ id: 1, batch: '240329-1', template: 'bus_trip_notice', recipients: 2143, sent: 2143, deliver: 2136, read: 1880, fail: 7 },
	];

	return (
		<Stack spacing={2}>
			<Card>
				<CardContent>
					<Typography variant="h6">Batches</Typography>
					<Box sx={{ height: 360, mt: 1 }}>
						<DataGrid rows={rows} columns={columns} hideFooter disableRowSelectionOnClick />
					</Box>
					<Stack direction="row" spacing={1} sx={{ mt: 1 }}>
						<Button variant="outlined">Open</Button>
						<Button variant="outlined">Resend failed</Button>
						<Button variant="outlined">Export CSV</Button>
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
};

export default MessageMonitor;






