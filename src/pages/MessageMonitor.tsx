import React from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, Chip, Tabs, Tab, TextField } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { format } from 'date-fns';
import { useStore } from '../store/database';

const MessageMonitor: React.FC = () => {
	const { loadData } = useStore();
	const [messages, setMessages] = React.useState<any[]>([]);
	const [loading, setLoading] = React.useState(true);
	const [currentTab, setCurrentTab] = React.useState(0);
	const [searchTerm, setSearchTerm] = React.useState('');

	// Load message data
	React.useEffect(() => {
		loadData();
		fetchMessages();
	}, [loadData]);

	const fetchMessages = async () => {
		try {
			const response = await fetch('http://localhost:3010/api/messages');
			if (response.ok) {
				const data = await response.json();
				setMessages(data);
			}
		} catch (error) {
			console.error('Failed to fetch messages:', error);
		} finally {
			setLoading(false);
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'sent': return 'success';
			case 'delivered': return 'info';
			case 'failed': return 'error';
			case 'pending': return 'warning';
			default: return 'default';
		}
	};

	const columns: GridColDef[] = [
		{ 
			field: 'id', 
			headerName: 'Message ID', 
			width: 120,
			renderCell: (params) => (
				<Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
					{params.value.slice(-8)}
				</Typography>
			)
		},
		{ 
			field: 'recipient', 
			headerName: 'Recipient', 
			flex: 1, 
			renderCell: (params) => {
				const guest = params.row.guest;
				const driver = params.row.driver;
				if (guest) {
					return (
						<Stack>
							<Typography variant="body2">{guest.name}</Typography>
							<Chip label="Guest" size="small" color="info" variant="outlined" />
						</Stack>
					);
				}
				if (driver) {
					return (
						<Stack>
							<Typography variant="body2">{driver.name}</Typography>
							<Chip label="Driver" size="small" color="warning" variant="outlined" />
						</Stack>
					);
				}
				return 'Unknown';
			}
		},
		{ field: 'content', headerName: 'Message', flex: 2 },
		{ 
			field: 'template',
			headerName: 'Template', 
			width: 150,
			valueGetter: (params) => params.row.template?.name || 'Custom'
		},
		{ 
			field: 'status', 
			headerName: 'Status', 
			width: 120,
			renderCell: (params) => (
				<Chip 
					label={params.value} 
					color={getStatusColor(params.value) as any}
					size="small"
					variant="filled"
				/>
			)
		},
		{ 
			field: 'createdAt', 
			headerName: 'Sent At', 
			width: 160,
			renderCell: (params) => format(new Date(params.value), 'MMM dd, yyyy HH:mm')
		},
	];

	// Filter messages based on current tab and search term
	const filteredMessages = React.useMemo(() => {
		let filtered = messages;
		
		// Filter by tab
		if (currentTab === 1) {
			filtered = filtered.filter(msg => msg.guest); // Guest messages
		} else if (currentTab === 2) {
			filtered = filtered.filter(msg => msg.driver); // Driver messages
		}
		
		// Filter by search term
		if (searchTerm) {
			filtered = filtered.filter(msg => 
				msg.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
				msg.guest?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
				msg.driver?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
				msg.phone?.includes(searchTerm)
			);
		}
		
		return filtered;
	}, [messages, currentTab, searchTerm]);

	return (
		<Stack spacing={2}>
			<Stack direction="row" spacing={2} alignItems="center">
				<Typography variant="h5">📨 Message History</Typography>
				<Chip 
					label={`${messages.length} Total Messages`} 
					color="primary" 
					variant="outlined"
				/>
				<Chip 
					label={`${messages.filter(m => m.status === 'sent').length} Sent`} 
					color="success" 
					size="small"
				/>
				<Chip 
					label={`${messages.filter(m => m.status === 'delivered').length} Delivered`} 
					color="info" 
					size="small"
				/>
				<Chip 
					label={`${messages.filter(m => m.status === 'failed').length} Failed`} 
					color="error" 
					size="small"
				/>
			</Stack>
			
			<Card>
				<CardContent>
					<Stack spacing={2}>
						<Stack direction="row" justifyContent="space-between" alignItems="center">
							<Typography variant="h6">Messages</Typography>
							<TextField
								size="small"
								placeholder="Search messages..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								sx={{ width: 250 }}
							/>
						</Stack>
						
						<Tabs 
							value={currentTab} 
							onChange={(e, value) => setCurrentTab(value)}
							sx={{ borderBottom: 1, borderColor: 'divider' }}
						>
							<Tab label={`All (${messages.length})`} />
							<Tab label={`Guest Messages (${messages.filter(m => m.guest).length})`} />
							<Tab label={`Driver Messages (${messages.filter(m => m.driver).length})`} />
						</Tabs>
					</Stack>
					<Box sx={{ height: 600, width: '100%', mt: 2 }}>
						<DataGrid 
							rows={filteredMessages} 
							columns={columns} 
							loading={loading}
							pageSizeOptions={[25, 50, 100]}
							disableRowSelectionOnClick 
							getRowHeight={() => 'auto'}
							sx={{
								'& .MuiDataGrid-cell': {
									whiteSpace: 'normal',
									wordWrap: 'break-word',
								},
							}}
						/>
					</Box>
					<Stack direction="row" spacing={1} sx={{ mt: 2 }}>
						<Button variant="outlined" onClick={fetchMessages}>
							🔄 Refresh
						</Button>
						<Button variant="outlined" disabled={messages.length === 0}>
							📊 Export CSV
						</Button>
						<Button 
							variant="outlined" 
							color="warning"
							disabled={messages.filter(m => m.status === 'failed').length === 0}
						>
							🔄 Resend Failed
						</Button>
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
};

export default MessageMonitor;











