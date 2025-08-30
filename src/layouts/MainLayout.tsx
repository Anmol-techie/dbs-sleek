import React from 'react';
import { AppBar, Box, Container, IconButton, Toolbar, Typography, Button, Stack } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BookOnlineIcon from '@mui/icons-material/BookOnline';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MessageIcon from '@mui/icons-material/Message';
import FlashOnIcon from '@mui/icons-material/FlashOn';

const NavLink: React.FC<{ to: string; label: string; icon: React.ElementType }> = ({ to, label, icon: Icon }) => {
	const location = useLocation();
	const isActive = location.pathname === to;
	return (
		<Button
			component={RouterLink}
			to={to}
			size="small"
			startIcon={<Icon />}
			variant={isActive ? 'contained' : 'text'}
			color={isActive ? 'primary' : 'inherit'}
			sx={{
				borderRadius: 2,
				px: 2,
				py: 1,
				transition: 'all 0.2s ease-in-out',
				textTransform: 'none',
				fontWeight: isActive ? 600 : 500,
				...(isActive && {
					background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
					color: 'white',
					'&:hover': {
						background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
					}
				}),
				...(!isActive && {
					color: '#6b7280',
					'&:hover': {
						backgroundColor: 'rgba(102, 126, 234, 0.1)',
						color: '#667eea',
					}
				})
			}}
		>
			{label}
		</Button>
	);
};

const MainLayout: React.FC<React.PropsWithChildren> = ({ children }) => {
	return (
		<Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
			<AppBar position="sticky" color="inherit" elevation={0} sx={{ 
				backgroundColor: 'rgba(255, 255, 255, 0.95)',
				backdropFilter: 'blur(10px)',
				borderBottom: '1px solid #e5e7eb'
			}}>
				<Toolbar sx={{ py: 1 }}>
					<Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
						<Box sx={{ 
							background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
							borderRadius: 2,
							p: 1,
							mr: 2
						}}>
							<Typography variant="h6" sx={{ color: 'white', fontWeight: 700, fontSize: '1.2rem' }}>
								🚗
							</Typography>
						</Box>
						<Typography variant="h6" sx={{ 
							fontWeight: 700, 
							background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
							backgroundClip: 'text',
							WebkitBackgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
						}}>
							Car Share Dubai
						</Typography>
					</Box>
					
					<Box sx={{ flexGrow: 1 }} />
					
					<Stack 
						direction="row" 
						spacing={{ xs: 0.5, md: 1 }} 
						sx={{ 
							overflowX: { xs: 'auto', md: 'visible' }, 
							whiteSpace: 'nowrap',
							pb: { xs: 0.5, md: 0 },
							'::-webkit-scrollbar': { height: 6 }, 
							'::-webkit-scrollbar-thumb': { backgroundColor: '#cbd5e1', borderRadius: 3 },
							'& .MuiButton-root': {
								minWidth: { xs: 'auto', md: 'auto' },
								px: { xs: 1.5, md: 2 },
								fontSize: { xs: '0.875rem', md: '0.875rem' },
							}
						}}
					>
						<NavLink to="/" label="Dashboard" icon={DashboardIcon} />
						<NavLink to="/quick-booking" label="Quick Book" icon={FlashOnIcon} />
						<NavLink to="/trips" label="Bookings" icon={EventIcon} />
						<NavLink to="/drivers" label="Drivers" icon={PersonIcon} />
						<NavLink to="/vehicles" label="My Fleet" icon={DirectionsCarIcon} />
						<NavLink to="/guests" label="Users" icon={PersonIcon} />
						<NavLink to="/messages" label="Messages" icon={MessageIcon} />
					</Stack>
				</Toolbar>
			</AppBar>
			<Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 }, px: { xs: 1.5, md: 3 }, flex: 1 }}>{children}</Container>
		</Box>
	);
};

export default MainLayout;



