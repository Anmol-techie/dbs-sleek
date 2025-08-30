import React, { useState } from 'react';
import { Box, Typography, Stack, IconButton, Button, Paper } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DirectionsIcon from '@mui/icons-material/Directions';
import FlagIcon from '@mui/icons-material/Flag';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullScreenMapSelector from './FullScreenMapSelector';

interface Location {
	name: string;
	address: string;
	lat?: number;
	lng?: number;
}

type DestinationProp = string | Location | undefined;

interface RealGoogleMapProps {
	pickup?: Location;
	destination?: DestinationProp;
	height?: number | string;
	currentLocation?: boolean;
	onLocationSelect?: (pickup?: Location, destination?: Location) => void;
}

interface LocationData {
	name: string;
	address: string;
	lat: number;
	lng: number;
}

const RealGoogleMap: React.FC<RealGoogleMapProps> = ({
	pickup,
	destination,
	height = 300,
	currentLocation = true,
	onLocationSelect
}) => {
	const coerceToLocation = (dest: DestinationProp): Location | null => {
		if (!dest) return null;
		if (typeof dest === 'string') {
			return { name: dest, address: dest, lat: 25.2048, lng: 55.2708 };
		}
		return {
			name: dest.name,
			address: dest.address,
			lat: dest.lat ?? 25.2048,
			lng: dest.lng ?? 55.2708,
		};
	};
	const [showFullScreen, setShowFullScreen] = useState(false);
	const [selectedPickup, setSelectedPickup] = useState<LocationData | null>(
		pickup && pickup.lat && pickup.lng 
			? { name: pickup.name, address: pickup.address, lat: pickup.lat, lng: pickup.lng }
			: null
	);
	const [selectedDestination, setSelectedDestination] = useState<LocationData | null>(
		coerceToLocation(destination) as LocationData | null
	);

	// Keep internal state in sync when parent updates pickup/destination
	React.useEffect(() => {
		if (pickup && pickup.lat && pickup.lng) {
			setSelectedPickup({ name: pickup.name, address: pickup.address, lat: pickup.lat, lng: pickup.lng });
		}
	}, [pickup?.name, pickup?.address, pickup?.lat, pickup?.lng]);

	React.useEffect(() => {
		const coerced = coerceToLocation(destination);
		if (coerced) {
			setSelectedDestination({ name: coerced.name, address: coerced.address, lat: coerced.lat!, lng: coerced.lng! });
		}
	}, [
		(typeof destination === 'string' ? destination : (destination as Location | undefined)?.name),
		(typeof destination === 'string' ? destination : (destination as Location | undefined)?.address),
		(typeof destination === 'string' ? undefined : (destination as Location | undefined)?.lat),
		(typeof destination === 'string' ? undefined : (destination as Location | undefined)?.lng),
	]);

	const handleLocationSelect = (pickup?: LocationData, destination?: LocationData) => {
		if (pickup) setSelectedPickup(pickup);
		if (destination) setSelectedDestination(destination);
		
		// Call parent callback if provided
		if (onLocationSelect) {
			const pickupData = pickup ? {
				name: pickup.name,
				address: pickup.address,
				lat: pickup.lat,
				lng: pickup.lng
			} : selectedPickup ? {
				name: selectedPickup.name,
				address: selectedPickup.address,
				lat: selectedPickup.lat,
				lng: selectedPickup.lng
			} : undefined;

			const destinationData = destination ? {
				name: destination.name,
				address: destination.address,
				lat: destination.lat,
				lng: destination.lng
			} : selectedDestination ? {
				name: selectedDestination.name,
				address: selectedDestination.address,
				lat: selectedDestination.lat,
				lng: selectedDestination.lng
			} : undefined;

			onLocationSelect(pickupData, destinationData);
		}
	};

	const openDirections = () => {
		if (selectedPickup && selectedDestination) {
			const origin = encodeURIComponent(`${selectedPickup.lat},${selectedPickup.lng}`);
			const dest = encodeURIComponent(`${selectedDestination.lat},${selectedDestination.lng}`);
			window.open(`https://www.google.com/maps/dir/${origin}/${dest}`, '_blank');
		}
	};

	return (
		<>
			<Box sx={{ 
				width: '100%', 
				height, 
				position: 'relative', 
				borderRadius: 2, 
				overflow: 'hidden',
				border: '2px dashed #e0e0e0',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				bgcolor: '#f9f9f9'
			}}>
				{/* Map Preview Content */}
				<Stack spacing={3} alignItems="center" sx={{ p: 3 }}>
					<LocationOnIcon sx={{ fontSize: 64, color: '#2196F3' }} />
					
					<Typography variant="h6" color="primary" textAlign="center">
						📍 Interactive Location Selector
					</Typography>

					{/* Current Selections */}
					{(selectedPickup || selectedDestination) && (
						<Stack spacing={1} width="100%" alignItems="center">
							{selectedPickup && (
								<Paper sx={{ p: 2, width: '100%', maxWidth: 300 }}>
									<Stack direction="row" spacing={2} alignItems="center">
										<LocationOnIcon color="success" />
										<Box>
											<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
												Pickup: {selectedPickup.name}
											</Typography>
											<Typography variant="body2" color="text.secondary">
												{selectedPickup.address}
											</Typography>
										</Box>
									</Stack>
								</Paper>
							)}
							
							{selectedDestination && (
								<Paper sx={{ p: 2, width: '100%', maxWidth: 300 }}>
									<Stack direction="row" spacing={2} alignItems="center">
										<FlagIcon color="error" />
										<Box>
											<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
												Destination: {selectedDestination.name}
											</Typography>
											<Typography variant="body2" color="text.secondary">
												{selectedDestination.address}
											</Typography>
										</Box>
									</Stack>
								</Paper>
							)}
						</Stack>
					)}

					{/* Action Buttons */}
					<Stack direction="column" spacing={2} alignItems="center">
						<Button
							variant="contained"
							size="large"
							startIcon={<FullscreenIcon />}
							onClick={() => setShowFullScreen(true)}
							sx={{ 
								minWidth: 200,
								background: 'linear-gradient(135deg, #2196F3 0%, #21CBF3 100%)',
								'&:hover': {
									background: 'linear-gradient(135deg, #1976D2 0%, #00BCD4 100%)',
								}
							}}
						>
							Select Locations
						</Button>
						
						{selectedPickup && selectedDestination && (
							<Button
								variant="outlined"
								startIcon={<DirectionsIcon />}
								onClick={openDirections}
							>
								Get Directions
							</Button>
						)}
					</Stack>

					{!selectedPickup && !selectedDestination && (
						<Typography variant="body2" color="text.secondary" textAlign="center">
							Click "Select Locations" to open the full-screen map<br/>
							and choose your pickup and destination points
						</Typography>
					)}
				</Stack>

				{/* Full Screen Button - Always Visible */}
				<IconButton
					onClick={() => setShowFullScreen(true)}
					sx={{
						position: 'absolute',
						top: 8,
						right: 8,
						bgcolor: 'white',
						boxShadow: 2,
						'&:hover': { bgcolor: 'grey.100' }
					}}
				>
					<FullscreenIcon color="primary" />
				</IconButton>
			</Box>

			{/* Full Screen Map Selector */}
			<FullScreenMapSelector
				open={showFullScreen}
				onClose={() => setShowFullScreen(false)}
				onLocationSelect={handleLocationSelect}
				initialPickup={selectedPickup || undefined}
				initialDestination={selectedDestination || undefined}
			/>
		</>
	);
};

export default RealGoogleMap;