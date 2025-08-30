import React from 'react';
import { 
	Box, Button, Card, CardContent, Stack, TextField, Typography, 
	MenuItem, List, ListItem, ListItemText, ListItemSecondaryAction,
	Chip, Divider, Badge, IconButton
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import { useMockStore } from '../store/mock';

const Notifications: React.FC = () => {
	const { 
		notifications, drivers, addNotification, markNotificationRead, getDriverNotifications 
	} = useMockStore();
	
	const [selectedDriver, setSelectedDriver] = React.useState('');
	const [message, setMessage] = React.useState('');
	const [type, setType] = React.useState<'trip_assignment' | 'schedule_change' | 'general'>('general');

	const handleSendNotification = () => {
		if (!selectedDriver || !message) return;
		
		addNotification({
			driverId: selectedDriver,
			message,
			type,
			status: 'pending'
		});
		
		setMessage('');
	};

	const getTypeColor = (notificationType: string) => {
		switch (notificationType) {
			case 'trip_assignment': return 'primary';
			case 'schedule_change': return 'warning';
			case 'general': return 'info';
			default: return 'default';
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'pending': return 'warning';
			case 'sent': return 'info';
			case 'read': return 'success';
			default: return 'default';
		}
	};

	const driverNotifications = selectedDriver ? getDriverNotifications(selectedDriver) : notifications;
	const unreadCount = notifications.filter(n => n.status === 'pending').length;

	return (
		<Stack spacing={3}>
			<Stack direction="row" spacing={2} alignItems="center">
				<Typography variant="h6">Driver Notifications</Typography>
				<Badge badgeContent={unreadCount} color="error">
					<NotificationsIcon />
				</Badge>
				<Chip label={`${unreadCount} Pending`} color="warning" />
			</Stack>

			<Card>
				<CardContent>
					<Typography variant="h6" sx={{ mb: 2 }}>Send Notification</Typography>
					<Stack spacing={2}>
						<TextField
							select
							fullWidth
							label="Select Driver"
							value={selectedDriver}
							onChange={(e) => setSelectedDriver(e.target.value)}
						>
							<MenuItem value="">All Drivers</MenuItem>
							{drivers.map((driver) => (
								<MenuItem key={driver.id} value={driver.id}>
									{driver.name} - {driver.status}
								</MenuItem>
							))}
						</TextField>
						
						<TextField
							select
							fullWidth
							label="Notification Type"
							value={type}
							onChange={(e) => setType(e.target.value as any)}
						>
							<MenuItem value="trip_assignment">Trip Assignment</MenuItem>
							<MenuItem value="schedule_change">Schedule Change</MenuItem>
							<MenuItem value="general">General</MenuItem>
						</TextField>
						
						<TextField
							fullWidth
							multiline
							rows={3}
							label="Message"
							value={message}
							onChange={(e) => setMessage(e.target.value)}
							placeholder="Enter notification message..."
						/>
						
						<Button 
							variant="contained" 
							onClick={handleSendNotification}
							disabled={!selectedDriver || !message}
						>
							Send Notification
						</Button>
					</Stack>
				</CardContent>
			</Card>

			<Card>
				<CardContent>
					<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
						<Typography variant="h6">Notification History</Typography>
						<TextField
							select
							size="small"
							label="Filter by Driver"
							value={selectedDriver}
							onChange={(e) => setSelectedDriver(e.target.value)}
							sx={{ minWidth: 200 }}
						>
							<MenuItem value="">All Drivers</MenuItem>
							{drivers.map((driver) => (
								<MenuItem key={driver.id} value={driver.id}>
									{driver.name}
								</MenuItem>
							))}
						</TextField>
					</Stack>
					
					{driverNotifications.length === 0 ? (
						<Typography color="text.secondary">No notifications found</Typography>
					) : (
						<List>
							{driverNotifications.map((notification, index) => {
								const driver = drivers.find(d => d.id === notification.driverId);
								return (
									<React.Fragment key={notification.id}>
										<ListItem>
											<ListItemText
												primary={
													<Stack direction="row" spacing={1} alignItems="center">
														<Typography variant="subtitle2">
															{driver?.name || 'Unknown Driver'}
														</Typography>
														<Chip 
															label={notification.type.replace('_', ' ')} 
															color={getTypeColor(notification.type) as any}
															size="small"
														/>
														<Chip 
															label={notification.status} 
															color={getStatusColor(notification.status) as any}
															size="small"
														/>
													</Stack>
												}
												secondary={
													<Box>
														<Typography variant="body2" sx={{ mt: 1 }}>
															{notification.message}
														</Typography>
														<Typography variant="caption" color="text.secondary">
															{new Date(notification.createdAt).toLocaleString()}
														</Typography>
													</Box>
												}
											/>
											<ListItemSecondaryAction>
												{notification.status !== 'read' && (
													<IconButton
														edge="end"
														onClick={() => markNotificationRead(notification.id)}
													>
														<MarkEmailReadIcon />
													</IconButton>
												)}
											</ListItemSecondaryAction>
										</ListItem>
										{index < driverNotifications.length - 1 && <Divider />}
									</React.Fragment>
								);
							})}
						</List>
					)}
				</CardContent>
			</Card>
		</Stack>
	);
};

export default Notifications;