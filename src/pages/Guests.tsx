import React from 'react';
import { 
	Box, Button, Card, CardContent, Divider, Stack, TextField, Typography, MenuItem, 
	IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Chip,
	Tooltip, Menu, ListItemIcon, ListItemText
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import SmsIcon from '@mui/icons-material/Sms';
import CloseIcon from '@mui/icons-material/Close';
import { useStore } from '../store/database';
import DubaiPhoneInput from '../components/DubaiPhoneInput';
import { sendWhatsAppMessage, sendSMSMessage } from '../utils/messaging';

const Guests: React.FC = () => {
	const { guests, addGuest, updateGuest, deleteGuest, trips, cars, loadData, loading } = useStore();

	// Load data on component mount
	React.useEffect(() => {
		loadData();
	}, [loadData]);
	const [q, setQ] = React.useState('');
	const [editDialog, setEditDialog] = React.useState<{open: boolean, guest: any}>({open: false, guest: null});
	const [deleteDialog, setDeleteDialog] = React.useState<{open: boolean, guestId: string}>({open: false, guestId: ''});
	const [addForm, setAddForm] = React.useState({name: '', phone: '', lang: 'en' as 'en' | 'hi' | 'gu'});
	const [bulkText, setBulkText] = React.useState('');
	const [bulkPreview, setBulkPreview] = React.useState<any[]>([]);
	const [showBulkPreview, setShowBulkPreview] = React.useState(false);

	// Edit form state
	const [editForm, setEditForm] = React.useState({name: '', phone: '', lang: 'en' as 'en' | 'hi' | 'gu', status: 'new'});

	const handleEditClick = (guest: any) => {
		setEditForm({
			name: guest.name,
			phone: guest.phone,
			lang: guest.lang,
			status: guest.status || 'new'
		});
		setEditDialog({open: true, guest});
	};

	const handleSaveEdit = async () => {
		if (editDialog.guest) {
			try {
				await updateGuest(editDialog.guest.id, editForm);
				setEditDialog({open: false, guest: null});
			} catch (error) {
				console.error('Failed to update guest:', error);
			}
		}
	};

	const handleDelete = async (guestId: string) => {
		if (deleteGuest) {
			try {
				await deleteGuest(guestId);
				setDeleteDialog({open: false, guestId: ''});
			} catch (error) {
				console.error('Failed to delete guest:', error);
				alert('Failed to delete guest. Please try again.');
			}
		}
	};

	const handleAddGuest = async () => {
		if (addForm.name && addForm.phone) {
			try {
				await addGuest({...addForm, status: 'new'});
				setAddForm({name: '', phone: '', lang: 'en'});
			} catch (error) {
				console.error('Failed to add guest:', error);
			}
		}
	};

	const handleBulkPreview = () => {
		const lines = bulkText.split('\n').filter(line => line.trim());
		const preview = lines.map((line, index) => {
			const [name, phone, lang] = line.split(',').map(s => s.trim());
			return {
				id: `preview-${index}`,
				name: name || '',
				phone: phone || '',
				lang: (lang === 'hi' || lang === 'gu') ? lang : 'en',
				status: 'preview'
			};
		}).filter(guest => guest.name && guest.phone);
		setBulkPreview(preview);
		setShowBulkPreview(true);
	};

	const handleBulkAdd = async () => {
		try {
			for (const guest of bulkPreview) {
				await addGuest({name: guest.name, phone: guest.phone, lang: guest.lang, status: 'new'});
			}
			setBulkText('');
			setBulkPreview([]);
			setShowBulkPreview(false);
		} catch (error) {
			console.error('Failed to bulk add guests:', error);
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'confirmed': return 'success';
			case 'pending': return 'warning';
			case 'cancelled': return 'error';
			default: return 'default';
		}
	};

	const columns: GridColDef[] = [
		{ field: 'name', headerName: 'Name', flex: 1, minWidth: 150 },
		{ field: 'phone', headerName: 'Phone', flex: 1, minWidth: 150 },
		{ field: 'lang', headerName: 'Language', width: 100 },
		{ 
			field: 'status', 
			headerName: 'Status', 
			width: 120,
			renderCell: (params) => (
				<Chip 
					label={params.value || 'new'} 
					color={getStatusColor(params.value || 'new') as any}
					size="small"
				/>
			)
		},
		{
			field: 'actions',
			type: 'actions',
			headerName: 'Actions',
			width: 200,
			getActions: (params) => [
				<GridActionsCellItem
					icon={
						<Tooltip title="Send WhatsApp">
							<WhatsAppIcon sx={{ color: '#25D366' }} />
						</Tooltip>
					}
					label="WhatsApp"
					onClick={() => sendWhatsAppMessage(params.row.phone, `Hi ${params.row.name}! 👋`)}
				/>,
				<GridActionsCellItem
					icon={
						<Tooltip title="Send SMS">
							<SmsIcon color="primary" />
						</Tooltip>
					}
					label="SMS"
					onClick={() => sendSMSMessage(params.row.phone, `Hi ${params.row.name}! 👋`)}
				/>,
				<GridActionsCellItem
					icon={
						<Tooltip title="Edit Guest">
							<EditIcon color="primary" />
						</Tooltip>
					}
					label="Edit"
					onClick={() => handleEditClick(params.row)}
				/>,
				<GridActionsCellItem
					icon={
						<Tooltip title="Delete Guest">
							<DeleteIcon color="error" />
						</Tooltip>
					}
					label="Delete"
					onClick={() => setDeleteDialog({open: true, guestId: params.row.id})}
				/>,
			],
		},
	];

	const rows = guests
		.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()) || g.phone.includes(q))
		.map((g) => ({ id: g.id, ...g }));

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
					👥 Guest Management
				</Typography>
				<Typography variant="h6" sx={{ opacity: 0.9 }}>
					Add, edit, and manage all your guests - Full editing capabilities anytime!
				</Typography>
			</Box>

			{/* Add New Guest */}
			<Card>
				<CardContent>
					<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
						<PersonAddIcon color="primary" />
						<Typography variant="h6" sx={{ fontWeight: 600 }}>Add New Guest</Typography>
					</Stack>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
						<TextField 
							label="Guest Name" 
							value={addForm.name}
							onChange={(e) => setAddForm(prev => ({...prev, name: e.target.value}))}
							fullWidth
						/>
						<DubaiPhoneInput
							value={addForm.phone}
							onChange={(phone) => setAddForm(prev => ({...prev, phone}))}
							fullWidth
						/>
						<TextField 
							label="Language" 
							select 
							value={addForm.lang}
							onChange={(e) => setAddForm(prev => ({...prev, lang: e.target.value as any}))}
							sx={{ minWidth: 160 }}
						>
							<MenuItem value="en">English</MenuItem>
							<MenuItem value="hi">Hindi</MenuItem>
							<MenuItem value="gu">Gujarati</MenuItem>
						</TextField>
						<Button 
							variant="contained" 
							onClick={handleAddGuest}
							disabled={!addForm.name || !addForm.phone}
							sx={{ minWidth: 120 }}
						>
							Add Guest
						</Button>
					</Stack>

					<Divider sx={{ my: 3 }} />

					{/* Bulk Add */}
					<Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
						📊 Bulk Add Guests
					</Typography>
					<Stack spacing={2}>
						<TextField 
							label="Bulk paste: Name,Phone,Language per line (e.g: Ahmed Al Mansouri,+971501234567,en)"
							multiline 
							minRows={3}
							value={bulkText}
							onChange={(e) => setBulkText(e.target.value)}
							placeholder="Ahmed Al Mansouri,+971501234567,en&#10;Sara Abdullah,+971567890123,hi&#10;Mohammed Hassan,+971523456789,gu"
							fullWidth
						/>
						<Stack direction="row" spacing={2}>
							<Button 
								variant="outlined" 
								onClick={handleBulkPreview}
								disabled={!bulkText.trim()}
							>
								Preview ({bulkText.split('\n').filter(l => l.trim()).length} entries)
							</Button>
							{showBulkPreview && (
								<Button 
									variant="contained" 
									onClick={handleBulkAdd}
									disabled={bulkPreview.length === 0}
								>
									Add All {bulkPreview.length} Guests
								</Button>
							)}
						</Stack>
						{showBulkPreview && bulkPreview.length > 0 && (
							<Alert severity="info">
								<Typography variant="body2" sx={{ mb: 1 }}>
									<strong>Preview:</strong> {bulkPreview.length} guests ready to add
								</Typography>
								<Box component="ul" sx={{ pl: 2, m: 0 }}>
									{bulkPreview.slice(0, 5).map(guest => (
										<li key={guest.id}>{guest.name} - {guest.phone} ({guest.lang})</li>
									))}
									{bulkPreview.length > 5 && <li>...and {bulkPreview.length - 5} more</li>}
								</Box>
							</Alert>
						)}
					</Stack>
				</CardContent>
			</Card>

			{/* Guest List with Search and Actions */}
			<Card>
				<CardContent>
					<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
						<Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
							All Guests ({guests.length}) - Click Edit ✏️ anytime to modify!
						</Typography>
						<Chip label={`${guests.filter(g => g.status === 'confirmed').length} Confirmed`} color="success" />
						<Chip label={`${guests.filter(g => g.status === 'pending').length} Pending`} color="warning" />
					</Stack>

					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" sx={{ mb: 2 }}>
						<TextField 
							placeholder="🔍 Search by name or phone..." 
							value={q} 
							onChange={(e) => setQ(e.target.value)} 
							sx={{ flex: 1 }} 
						/>
						<TextField 
							label="Filter by Status" 
							select 
							defaultValue="all" 
							sx={{ minWidth: 150 }}
						>
							<MenuItem value="all">All Status</MenuItem>
							<MenuItem value="new">New</MenuItem>
							<MenuItem value="confirmed">Confirmed</MenuItem>
							<MenuItem value="pending">Pending</MenuItem>
						</TextField>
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

			{/* Edit Guest Dialog */}
			<Dialog open={editDialog.open} onClose={() => setEditDialog({open: false, guest: null})} maxWidth="sm" fullWidth>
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
							Edit Guest: {editDialog.guest?.name}
						</Typography>
					</Stack>
					<IconButton onClick={() => setEditDialog({open: false, guest: null})} sx={{ color: 'white' }}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent sx={{ p: 3 }}>
					<Alert severity="info" sx={{ mb: 3 }}>
						<Typography variant="body2">
							✏️ <strong>Edit anytime!</strong> Changes are saved instantly and synchronized across all bookings.
						</Typography>
					</Alert>
					<Stack spacing={3} sx={{ mt: 1 }}>
						<TextField
							fullWidth
							label="Guest Name"
							value={editForm.name}
							onChange={(e) => setEditForm(prev => ({...prev, name: e.target.value}))}
						/>
						<DubaiPhoneInput
							fullWidth
							value={editForm.phone}
							onChange={(phone) => setEditForm(prev => ({...prev, phone}))}
						/>
						<TextField
							select
							fullWidth
							label="Language"
							value={editForm.lang}
							onChange={(e) => setEditForm(prev => ({...prev, lang: e.target.value as any}))}
						>
							<MenuItem value="en">English</MenuItem>
							<MenuItem value="hi">Hindi</MenuItem>
							<MenuItem value="gu">Gujarati</MenuItem>
						</TextField>
						<TextField
							select
							fullWidth
							label="Status"
							value={editForm.status}
							onChange={(e) => setEditForm(prev => ({...prev, status: e.target.value}))}
						>
							<MenuItem value="new">New</MenuItem>
							<MenuItem value="confirmed">Confirmed</MenuItem>
							<MenuItem value="pending">Pending</MenuItem>
							<MenuItem value="cancelled">Cancelled</MenuItem>
						</TextField>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={() => setEditDialog({open: false, guest: null})}>
						Cancel
					</Button>
					<Button 
						variant="contained" 
						onClick={handleSaveEdit}
						startIcon={<SaveIcon />}
						disabled={!editForm.name || !editForm.phone}
					>
						Save Changes
					</Button>
				</DialogActions>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({open: false, guestId: ''})}>
				<DialogTitle sx={{ color: 'error.main' }}>
					🗑️ Delete Guest
				</DialogTitle>
				<DialogContent>
					<Typography>
						Are you sure you want to delete this guest? This action cannot be undone.
					</Typography>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setDeleteDialog({open: false, guestId: ''})}>
						Cancel
					</Button>
					<Button 
						variant="contained" 
						color="error" 
						onClick={() => handleDelete(deleteDialog.guestId)}
						startIcon={<DeleteIcon />}
					>
						Delete
					</Button>
				</DialogActions>
			</Dialog>
		</Stack>
	);
};

export default Guests;











