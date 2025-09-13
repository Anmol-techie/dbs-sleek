import React from 'react';
import { Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useStore } from '../store/database';

const Templates: React.FC = () => {
	const { templates, loadData, loading } = useStore();

	// Load data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);
	const columns: GridColDef[] = [
		{ field: 'name', headerName: 'Name', flex: 1 },
		{ field: 'category', headerName: 'Category', width: 120 },
		{ field: 'language', headerName: 'Language', width: 100 },
		{ field: 'status', headerName: 'Status', width: 100, renderCell: (params) => (
			<Typography variant="body2" color={params.value === 'active' ? 'success.main' : 'text.secondary'}>
				{params.value || 'active'}
			</Typography>
		)},
		{ field: 'variables', headerName: 'Variables', flex: 1, valueGetter: (p) => `{${(p.row.variables || []).join(',')}}` },
		{ field: 'lastUsed', headerName: 'Last Used', width: 120, renderCell: (params) => (
			<Typography variant="body2" color="text.secondary">
				{params.value ? new Date(params.value).toLocaleDateString() : 'Never'}
			</Typography>
		)},
	];
	const rows = templates.map((t) => ({ id: t.id, ...t }));
	const selected = templates[0];

	return (
		<Stack spacing={2}>
			<Stack direction="row" spacing={1}>
				<Button variant="contained">+ New Template</Button>
				<Button variant="outlined">Sync from Meta</Button>
				<TextField label="Languages" size="small" defaultValue="en" sx={{ width: 140 }} />
			</Stack>
			<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
				<Card sx={{ flex: 1 }}>
					<CardContent>
						<Box sx={{ height: 420 }}>
							<DataGrid columns={columns} rows={rows} hideFooter disableRowSelectionOnClick />
						</Box>
					</CardContent>
				</Card>
				<Card sx={{ flex: 1 }}>
					<CardContent>
						<Typography variant="subtitle1">Template Preview</Typography>
						<Box sx={{ mt: 1, whiteSpace: 'pre-wrap', fontFamily: 'monospace', bgcolor: 'background.default', p: 2, borderRadius: 1 }}>
							{selected.body}
						</Box>
					</CardContent>
				</Card>
			</Stack>
		</Stack>
	);
	
};

export default Templates;











