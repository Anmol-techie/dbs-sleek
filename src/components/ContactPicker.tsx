import React from 'react';
import { 
	Dialog, DialogTitle, DialogContent, DialogActions, Button, 
	Typography, Box, Stack, List, ListItem, ListItemText, ListItemButton,
	TextField, IconButton, Alert, Chip, InputAdornment
} from '@mui/material';
import ContactsIcon from '@mui/icons-material/Contacts';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import DevicesIcon from '@mui/icons-material/Devices';

interface Contact {
	id: string;
	name: string;
	phone: string;
	email?: string;
}

interface ContactPickerProps {
	open: boolean;
	onClose: () => void;
	onSelectContact: (contact: Contact) => void;
}

const ContactPicker: React.FC<ContactPickerProps> = ({
	open,
	onClose,
	onSelectContact
}) => {
	const [searchQuery, setSearchQuery] = React.useState('');
	const [contacts, setContacts] = React.useState<Contact[]>([]);
	const [loading, setLoading] = React.useState(false);
	const [hasPermission, setHasPermission] = React.useState<boolean | null>(null);
	const [error, setError] = React.useState<string>('');


	React.useEffect(() => {
		if (open) {
			requestContactAccess();
		}
	}, [open]);

	const requestContactAccess = async () => {
		setLoading(true);
		setError('');
		
		try {
			// Detailed environment detection
			const userAgent = navigator.userAgent;
			const isAndroid = /Android/i.test(userAgent);
			const isChrome = /Chrome/i.test(userAgent) && !/Edg/i.test(userAgent);
			const isSamsung = /SamsungBrowser/i.test(userAgent);
			const isHttps = location.protocol === 'https:';
			
			// Get Chrome version
			const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
			const chromeVersion = chromeMatch ? parseInt(chromeMatch[1]) : 0;
			
			console.log('🔍 Environment Check:', {
				userAgent,
				isAndroid,
				isChrome,
				isSamsung,
				isHttps,
				chromeVersion,
				hasContactsAPI: 'contacts' in navigator,
				location: location.href
			});
			
			// Step 1: HTTPS Check
			if (!isHttps) {
				throw new Error('HTTPS required for contact access. Current URL is not secure.');
			}
			
			// Step 2: Android Check
			if (!isAndroid) {
				throw new Error('Android device required. Detected: ' + (userAgent.includes('iPhone') ? 'iOS' : 'Non-mobile'));
			}
			
			// Step 3: Browser Check
			if (!isChrome && !isSamsung) {
				throw new Error('Chrome or Samsung Internet browser required. Please install Chrome from Play Store.');
			}
			
			// Step 4: Chrome Version Check
			if (isChrome && chromeVersion < 80) {
				throw new Error(`Chrome version too old (${chromeVersion}). Update to Chrome 80+ from Play Store.`);
			}
			
			// Step 5: Contact API Check
			if (!('contacts' in navigator)) {
				if (isChrome) {
					throw new Error(`Contact API not enabled in Chrome ${chromeVersion}. Try:\n1. Update Chrome to latest version\n2. Enable "Experimental Web Platform Features" in chrome://flags\n3. Restart Chrome`);
				} else {
					throw new Error('Contact API not available in this browser. Try Chrome from Play Store.');
				}
			}
			
			// Step 6: Try to access contacts
			console.log('🚀 Attempting Contact Picker API...');
			// @ts-ignore - Contact API is experimental
			const contactsManager = navigator.contacts;
			
			if (!contactsManager || typeof contactsManager.select !== 'function') {
				throw new Error('Contact API malformed. Try restarting Chrome.');
			}
			
			const properties = ['name', 'tel'];
			const options = { multiple: true };
			
			const selectedContacts = await contactsManager.select(properties, options);
			
			if (!selectedContacts || selectedContacts.length === 0) {
				throw new Error('No contacts selected. Please select at least one contact.');
			}
			
			const formattedContacts = selectedContacts.map((contact: any, index: number) => ({
				id: `contact-${Date.now()}-${index}`,
				name: (Array.isArray(contact.name) ? contact.name[0] : contact.name) || 'Unknown Contact',
				phone: (Array.isArray(contact.tel) ? contact.tel[0] : contact.tel) || 'No phone',
				email: (Array.isArray(contact.email) ? contact.email[0] : contact.email) || ''
			}));
			
			setContacts(formattedContacts);
			setHasPermission(true);
			setError('');
			console.log('✅ Successfully loaded', formattedContacts.length, 'contacts!');
			
		} catch (err: any) {
			console.error('❌ Contact access failed:', err);
			let errorMessage = err.message || 'Unknown contact access error';
			
			// Add specific help for common issues
			if (errorMessage.includes('not supported') || errorMessage.includes('not enabled')) {
				errorMessage += '\n\n🔧 Try this:\n1. Open Chrome (not Chrome Custom Tab)\n2. Go to chrome://flags\n3. Search "Experimental Web Platform"\n4. Enable it and restart Chrome';
			}
			
			setError(errorMessage);
			setContacts([]);
			setHasPermission(false);
		}
		
		setLoading(false);
	};

	const filteredContacts = contacts.filter(contact => 
		contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
		contact.phone.includes(searchQuery)
	);

	const handleSelectContact = (contact: Contact) => {
		onSelectContact(contact);
		onClose();
	};

	return (
		<Dialog 
			open={open} 
			onClose={onClose}
			maxWidth="sm" 
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: 3,
					maxHeight: '80vh'
				}
			}}
		>
			<DialogTitle sx={{ 
				background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
				color: 'white',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				py: 2
			}}>
				<Stack direction="row" spacing={2} alignItems="center">
					<ContactsIcon />
					<Box>
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							📱 Select Contact
						</Typography>
						<Typography variant="body2" sx={{ opacity: 0.9 }}>
							Choose from your phone contacts
						</Typography>
					</Box>
				</Stack>
				<IconButton onClick={onClose} sx={{ color: 'white' }}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 0 }}>
				{/* Status Messages */}
				<Box sx={{ p: 3, pb: 0 }}>
					{hasPermission ? (
						<Alert severity="success" sx={{ mb: 2 }}>
							<Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
								✅ Real Contacts Loaded!
							</Typography>
							<Typography variant="body2">
								Successfully accessed your phone contacts. Found {contacts.length} contacts.
							</Typography>
						</Alert>
					) : error && (
						<Alert 
							severity="error" 
							icon={<DevicesIcon />}
							sx={{ mb: 2 }}
						>
							<Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
								❌ Contact Access Failed
							</Typography>
							<Typography variant="body2" sx={{ mb: 1 }}>
								{error}
							</Typography>
							<Button 
								variant="contained" 
								size="small" 
								onClick={requestContactAccess}
								sx={{ mt: 1 }}
							>
								Try Again
							</Button>
						</Alert>
					)}
				</Box>

				{/* Search */}
				<Box sx={{ p: 3, pb: 1 }}>
					<TextField
						fullWidth
						placeholder="Search contacts..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon />
								</InputAdornment>
							),
						}}
						sx={{ mb: 2 }}
					/>
					
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
						<Typography variant="subtitle2" color="text.secondary">
							{filteredContacts.length} contacts found
						</Typography>
						<Chip 
							size="small" 
							label="UAE Numbers Only" 
							color="primary"
							icon={<PhoneIcon />}
						/>
					</Box>
				</Box>

				{/* Contacts List */}
				<Box sx={{ maxHeight: 400, overflow: 'auto' }}>
					{loading ? (
						<Box sx={{ p: 4, textAlign: 'center' }}>
							<Typography>Loading contacts...</Typography>
						</Box>
					) : filteredContacts.length === 0 ? (
						<Box sx={{ p: 4, textAlign: 'center' }}>
							<PersonIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
							<Typography color="text.secondary">
								No contacts found
							</Typography>
						</Box>
					) : (
						<List sx={{ py: 0 }}>
							{filteredContacts.map((contact, index) => (
								<ListItem 
									key={contact.id} 
									disablePadding
									sx={{ 
										borderBottom: index < filteredContacts.length - 1 ? '1px solid #f0f0f0' : 'none' 
									}}
								>
									<ListItemButton 
										onClick={() => handleSelectContact(contact)}
										sx={{
											py: 2,
											px: 3,
											'&:hover': {
												backgroundColor: 'rgba(102, 126, 234, 0.1)',
											}
										}}
									>
										<Box sx={{ 
											width: 40, 
											height: 40, 
											borderRadius: '50%', 
											background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
											mr: 2,
											flexShrink: 0
										}}>
											<Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
												{contact.name.charAt(0).toUpperCase()}
											</Typography>
										</Box>
										<ListItemText
											primary={
												<Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
													{contact.name}
												</Typography>
											}
											secondary={
												<Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
													<PhoneIcon fontSize="small" color="action" />
													<Typography variant="body2" color="text.secondary">
														{contact.phone}
													</Typography>
													{contact.phone.startsWith('+971') && (
														<Chip size="small" label="🇦🇪" color="success" />
													)}
												</Stack>
											}
										/>
									</ListItemButton>
								</ListItem>
							))}
						</List>
					)}
				</Box>
			</DialogContent>

			<DialogActions sx={{ p: 3 }}>
				<Button onClick={onClose} fullWidth variant="outlined">
					Cancel
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default ContactPicker;