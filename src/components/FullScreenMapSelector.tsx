import React, { useEffect, useRef, useState } from 'react';
import { 
	Box, 
	Typography, 
	Stack, 
	IconButton, 
	Button, 
	Paper,
	Fab,
	Chip,
	Dialog,
	DialogContent,
	TextField,
	Autocomplete,
	Alert,
	CircularProgress
} from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import DirectionsIcon from '@mui/icons-material/Directions';
import CloseIcon from '@mui/icons-material/Close';
import NavigationIcon from '@mui/icons-material/Navigation';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FlagIcon from '@mui/icons-material/Flag';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { loadGoogleMapsAPI, isGoogleMapsLoaded } from '../utils/googleMaps';

interface LocationData {
	name: string;
	address: string;
	lat: number;
	lng: number;
	placeId?: string;
	rating?: number;
	types?: string[];
	isGooglePlace?: boolean;
}

interface FullScreenMapSelectorProps {
	open: boolean;
	onClose: () => void;
	onLocationSelect: (pickup?: LocationData, destination?: LocationData) => void;
	initialPickup?: LocationData;
	initialDestination?: LocationData;
}

declare global {
	interface Window {
		google: any;
		initMap: () => void;
	}
}


const FullScreenMapSelector: React.FC<FullScreenMapSelectorProps> = ({
	open,
	onClose,
	onLocationSelect,
	initialPickup,
	initialDestination
}) => {
	const mapRef = useRef<HTMLDivElement>(null);
	const mapInstanceRef = useRef<any>(null);
	const pickupMarkerRef = useRef<any>(null);
	const destinationMarkerRef = useRef<any>(null);
	const routePolylineRef = useRef<any>(null);
	
	const [isMapLoaded, setIsMapLoaded] = useState(false);
	const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
	const [isGettingLocation, setIsGettingLocation] = useState(false);
	const [selectionMode, setSelectionMode] = useState<'pickup' | 'destination' | null>(null);
	
	const [pickup, setPickup] = useState<LocationData | null>(initialPickup || null);
	const [destination, setDestination] = useState<LocationData | null>(initialDestination || null);
	
	const [searchQuery, setSearchQuery] = useState('');
	const [searchResults, setSearchResults] = useState<LocationData[]>([]);
	const [showSearch, setShowSearch] = useState(false);
	const [mapError, setMapError] = useState('');
	const [isLoadingMaps, setIsLoadingMaps] = useState(true);

	// Initialize Google Maps
	useEffect(() => {
		if (!open) return;
		
		const initializeMap = async () => {
			try {
				setIsLoadingMaps(true);
				
				// Load Google Maps API if not already loaded
				if (!isGoogleMapsLoaded()) {
					await loadGoogleMapsAPI();
				}
				
				if (!mapRef.current) return;

				const center = userLocation || pickup || destination || { lat: 25.2048, lng: 55.2708 };

				mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
					zoom: 12,
					center: center,
					mapTypeControl: false,
					streetViewControl: false,
					fullscreenControl: false,
					zoomControl: false,
					mapTypeControlOptions: {
						style: window.google.maps.MapTypeControlStyle.HORIZONTAL_BAR,
						position: window.google.maps.ControlPosition.BOTTOM_CENTER,
					},
					styles: [
						{
							featureType: "poi",
							elementType: "labels",
							stylers: [{ visibility: "on" }]
						}
					]
				});

				// Add click listener for location selection
				mapInstanceRef.current.addListener('click', (event: any) => {
					if (selectionMode) {
						handleMapClick(event.latLng);
					}
				});

				// Add existing markers
				updateMarkers();
				setIsMapLoaded(true);
				setIsLoadingMaps(false);
			} catch (error) {
				console.error('Failed to load Google Maps:', error);
				setMapError('Failed to load maps. Please check your internet connection.');
				setIsLoadingMaps(false);
			}
		};

		initializeMap();
	}, [open, userLocation]);

	// Update markers when pickup/destination changes
	useEffect(() => {
		if (isMapLoaded) {
			updateMarkers();
		}
	}, [pickup, destination, isMapLoaded]);

	const updateMarkers = () => {
		if (!mapInstanceRef.current) return;

		// Clear existing markers and route
		if (pickupMarkerRef.current) pickupMarkerRef.current.setMap(null);
		if (destinationMarkerRef.current) destinationMarkerRef.current.setMap(null);
		if (routePolylineRef.current) routePolylineRef.current.setMap(null);

		// Add pickup marker
		if (pickup) {
			pickupMarkerRef.current = new window.google.maps.Marker({
				position: { lat: pickup.lat, lng: pickup.lng },
				map: mapInstanceRef.current,
				title: `Pickup: ${pickup.name}`,
				icon: {
					path: window.google.maps.SymbolPath.CIRCLE,
					scale: 15,
					fillColor: '#4CAF50',
					fillOpacity: 1,
					strokeColor: '#2E7D32',
					strokeWeight: 3,
				},
			});

			const pickupInfo = new window.google.maps.InfoWindow({
				content: `<div><strong>📍 Pickup</strong><br/>${pickup.name}<br/><small>${pickup.address}</small></div>`,
			});

			pickupMarkerRef.current.addListener('click', () => {
				pickupInfo.open(mapInstanceRef.current, pickupMarkerRef.current);
			});
		}

		// Add destination marker
		if (destination) {
			destinationMarkerRef.current = new window.google.maps.Marker({
				position: { lat: destination.lat, lng: destination.lng },
				map: mapInstanceRef.current,
				title: `Destination: ${destination.name}`,
				icon: {
					path: window.google.maps.SymbolPath.CIRCLE,
					scale: 15,
					fillColor: '#F44336',
					fillOpacity: 1,
					strokeColor: '#C62828',
					strokeWeight: 3,
				},
			});

			const destInfo = new window.google.maps.InfoWindow({
				content: `<div><strong>🚩 Destination</strong><br/>${destination.name}<br/><small>${destination.address}</small></div>`,
			});

			destinationMarkerRef.current.addListener('click', () => {
				destInfo.open(mapInstanceRef.current, destinationMarkerRef.current);
			});
		}

		// Draw route if both locations exist
		if (pickup && destination && window.google?.maps?.DirectionsService) {
			const directionsService = new window.google.maps.DirectionsService();
			const directionsRenderer = new window.google.maps.DirectionsRenderer({
				suppressMarkers: true, // We have our own markers
				polylineOptions: {
					strokeColor: '#2196F3',
					strokeWeight: 4,
					strokeOpacity: 0.8,
				},
			});

			directionsService.route(
				{
					origin: { lat: pickup.lat, lng: pickup.lng },
					destination: { lat: destination.lat, lng: destination.lng },
					travelMode: window.google.maps.TravelMode.DRIVING,
				},
				(result: any, status: any) => {
					if (status === 'OK' && result) {
						directionsRenderer.setDirections(result);
						directionsRenderer.setMap(mapInstanceRef.current);
						routePolylineRef.current = directionsRenderer;
					} else {
						// Fallback: draw straight line
						routePolylineRef.current = new window.google.maps.Polyline({
							path: [
								{ lat: pickup.lat, lng: pickup.lng },
								{ lat: destination.lat, lng: destination.lng }
							],
							strokeColor: '#2196F3',
							strokeOpacity: 0.6,
							strokeWeight: 3,
							map: mapInstanceRef.current,
						});
					}
				}
			);
		}

		// Fit bounds if both locations exist
		if (pickup && destination && mapInstanceRef.current) {
			const bounds = new window.google.maps.LatLngBounds();
			bounds.extend({ lat: pickup.lat, lng: pickup.lng });
			bounds.extend({ lat: destination.lat, lng: destination.lng });
			mapInstanceRef.current.fitBounds(bounds, 50);
		} else if (pickup) {
			mapInstanceRef.current.setCenter({ lat: pickup.lat, lng: pickup.lng });
			mapInstanceRef.current.setZoom(15);
		} else if (destination) {
			mapInstanceRef.current.setCenter({ lat: destination.lat, lng: destination.lng });
			mapInstanceRef.current.setZoom(15);
		}
	};

	const handleMapClick = (latLng: any) => {
		const lat = latLng.lat();
		const lng = latLng.lng();

		// Use reverse geocoding to get a readable address if possible
		if (window.google?.maps?.Geocoder) {
			const geocoder = new window.google.maps.Geocoder();
			geocoder.geocode({ location: { lat, lng } }, (results: any, status: any) => {
				let locationName = selectionMode === 'pickup' ? 'Pickup Location' : 'Drop-off Location';
				let address = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
				
				if (status === 'OK' && results[0]) {
					address = results[0].formatted_address;
					// Try to extract a better name from the address
					const addressComponents = results[0].address_components;
					for (let component of addressComponents) {
						if (component.types.includes('establishment') || 
							component.types.includes('point_of_interest')) {
							locationName = component.long_name;
							break;
						}
					}
				}

				const locationData: LocationData = {
					name: locationName,
					address: address,
					lat,
					lng
				};

				if (selectionMode === 'pickup') {
					setPickup(locationData);
				} else if (selectionMode === 'destination') {
					setDestination(locationData);
				}

				setSelectionMode(null);
			});
		} else {
			// Fallback without geocoding
			const locationData: LocationData = {
				name: selectionMode === 'pickup' ? 'Pickup Location' : 'Drop-off Location',
				address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
				lat,
				lng
			};

			if (selectionMode === 'pickup') {
				setPickup(locationData);
			} else if (selectionMode === 'destination') {
				setDestination(locationData);
			}

			setSelectionMode(null);
		}
	};

	const getCurrentLocation = () => {
		setIsGettingLocation(true);
		if ('geolocation' in navigator) {
			navigator.geolocation.getCurrentPosition(
				(position) => {
					const location = {
						lat: position.coords.latitude,
						lng: position.coords.longitude
					};
					setUserLocation(location);
					setIsGettingLocation(false);
					
					if (mapInstanceRef.current) {
						mapInstanceRef.current.setCenter(location);
						mapInstanceRef.current.setZoom(16);
					}

					// Optionally set as pickup if none selected
					if (!pickup && selectionMode === 'pickup') {
						setPickup({
							name: 'Your Location',
							address: 'Current GPS Location',
							lat: location.lat,
							lng: location.lng
						});
						setSelectionMode(null);
					}
				},
				(error) => {
					console.warn('Location error:', error);
					setMapError('Location access denied');
					setIsGettingLocation(false);
				},
				{
					enableHighAccuracy: true,
					timeout: 10000,
					maximumAge: 300000
				}
			);
		}
	};

	const handleSearch = (query: string) => {
		if (!query.trim()) {
			setSearchResults([]);
			return;
		}

		// Clear previous results
		setSearchResults([]);

		// Then search using Google Places API for real results
		if (window.google?.maps?.places?.PlacesService && mapInstanceRef.current) {
			const service = new window.google.maps.places.PlacesService(mapInstanceRef.current);
			
			const request = {
				query: query,
				location: new window.google.maps.LatLng(25.2048, 55.2708), // Dubai center
				radius: 50000, // 50km radius around Dubai
				fields: ['place_id', 'name', 'formatted_address', 'geometry', 'types', 'rating', 'photos']
			};

			service.textSearch(request, (results: any, status: any) => {
				if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
					const googleResults = results.slice(0, 10).map((place: any) => ({
						name: place.name,
						address: place.formatted_address,
						lat: place.geometry.location.lat(),
						lng: place.geometry.location.lng(),
						placeId: place.place_id,
						rating: place.rating,
						types: place.types,
						isGooglePlace: true
					}));
					
					setSearchResults(googleResults);
				}
			});
		}
	};

	const selectSearchResult = (location: LocationData) => {
		// Always move and zoom to the selected location first
		if (mapInstanceRef.current) {
			mapInstanceRef.current.setCenter({ lat: location.lat, lng: location.lng });
			mapInstanceRef.current.setZoom(17);
			
			// Add a temporary marker to highlight the location
			const tempMarker = new window.google.maps.Marker({
				position: { lat: location.lat, lng: location.lng },
				map: mapInstanceRef.current,
				animation: window.google.maps.Animation.BOUNCE,
				icon: {
					path: window.google.maps.SymbolPath.CIRCLE,
					scale: 20,
					fillColor: '#2196F3',
					fillOpacity: 0.8,
					strokeColor: '#1976D2',
					strokeWeight: 3,
				},
			});
			
			// Remove bounce animation after 2 seconds
			setTimeout(() => {
				if (tempMarker) {
					tempMarker.setAnimation(null);
				}
			}, 2000);
		}

		// Then set as pickup or destination if in selection mode
		if (selectionMode === 'pickup') {
			setPickup(location);
			setSelectionMode(null);
		} else if (selectionMode === 'destination') {
			setDestination(location);
			setSelectionMode(null);
		}
		
		setSearchQuery('');
		setSearchResults([]);
		setShowSearch(false);
	};

	const handleConfirm = () => {
		onLocationSelect(pickup || undefined, destination || undefined);
		onClose();
	};

	const openDirections = () => {
		if (pickup && destination) {
			const origin = encodeURIComponent(`${pickup.lat},${pickup.lng}`);
			const dest = encodeURIComponent(`${destination.lat},${destination.lng}`);
			window.open(`https://www.google.com/maps/dir/${origin}/${dest}`, '_blank');
		}
	};

	const openInNativeMaps = (location: LocationData) => {
		// Try to open in native maps app first (iOS Maps, Google Maps app)
		const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
		const isAndroid = /Android/.test(navigator.userAgent);
		
		if (isIOS) {
			// iOS: Try Apple Maps first, fallback to Google Maps
			const appleMapsUrl = `maps://?q=${encodeURIComponent(location.name)}&ll=${location.lat},${location.lng}`;
			const googleMapsUrl = `comgooglemaps://?q=${encodeURIComponent(location.name)}&center=${location.lat},${location.lng}`;
			
			// Try Apple Maps first
			const appleLink = document.createElement('a');
			appleLink.href = appleMapsUrl;
			appleLink.click();
			
			// Fallback to Google Maps app after 500ms if Apple Maps didn't work
			setTimeout(() => {
				const googleLink = document.createElement('a');
				googleLink.href = googleMapsUrl;
				googleLink.click();
			}, 500);
			
		} else if (isAndroid) {
			// Android: Try Google Maps app
			const googleMapsUrl = `geo:${location.lat},${location.lng}?q=${encodeURIComponent(location.name)}`;
			window.location.href = googleMapsUrl;
		} else {
			// Desktop: Open in web browser
			const webUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.name)}&query_place_id=${location.placeId || ''}`;
			window.open(webUrl, '_blank');
		}
	};

	const openNativeDirections = () => {
		if (!pickup || !destination) return;
		
		const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
		const isAndroid = /Android/.test(navigator.userAgent);
		
		if (isIOS) {
			// iOS: Apple Maps directions
			const appleMapsUrl = `maps://?saddr=${pickup.lat},${pickup.lng}&daddr=${destination.lat},${destination.lng}&dirflg=d`;
			window.location.href = appleMapsUrl;
		} else if (isAndroid) {
			// Android: Google Maps directions
			const googleMapsUrl = `google.navigation:q=${destination.lat},${destination.lng}&mode=d`;
			window.location.href = googleMapsUrl;
		} else {
			// Desktop: Open Google Maps directions in browser
			const origin = encodeURIComponent(`${pickup.lat},${pickup.lng}`);
			const dest = encodeURIComponent(`${destination.lat},${destination.lng}`);
			window.open(`https://www.google.com/maps/dir/${origin}/${dest}`, '_blank');
		}
	};

	const shareRoute = () => {
		if (!pickup || !destination) return;
		
		const routeUrl = `https://www.google.com/maps/dir/${pickup.lat},${pickup.lng}/${destination.lat},${destination.lng}`;
		const shareText = `🚗 Trip Route:\n📍 Pickup: ${pickup.name}\n🚩 Drop: ${destination.name}\n🗺️ Navigate: ${routeUrl}`;
		
		if (navigator.share) {
			// Use Web Share API on mobile
			navigator.share({
				title: 'Trip Route',
				text: shareText,
				url: routeUrl
			}).catch(console.log);
		} else if (navigator.clipboard) {
			// Fallback: copy to clipboard
			navigator.clipboard.writeText(shareText).then(() => {
				alert('Route copied to clipboard! Send this to your driver.');
			}).catch(() => {
				// Final fallback: show the text to copy
				prompt('Copy this route info for your driver:', shareText);
			});
		} else {
			// Final fallback: show the text to copy
			prompt('Copy this route info for your driver:', shareText);
		}
	};

	return (
		<Dialog 
			open={open} 
			onClose={onClose}
			maxWidth={false}
			fullWidth
			PaperProps={{
				sx: {
					height: '100vh',
					maxHeight: '100vh',
					margin: 0,
					borderRadius: 0,
				}
			}}
		>
			<DialogContent sx={{ p: 0, height: '100vh', position: 'relative' }}>
				{/* Map Container */}
				<div 
					ref={mapRef}
					style={{ 
						width: '100%', 
						height: '100%'
					}}
				/>

				{/* Loading Overlay */}
				{isLoadingMaps && (
					<Box sx={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						bgcolor: 'rgba(255,255,255,0.9)',
						zIndex: 9999
					}}>
						<Stack spacing={2} alignItems="center">
							<CircularProgress size={60} />
							<Typography variant="h6" color="primary">
								Loading Google Maps...
							</Typography>
							<Typography variant="body2" color="text.secondary">
								Please wait while we set up your map
							</Typography>
						</Stack>
					</Box>
				)}

				{/* Top Controls - Mobile Optimized */}
				<Box sx={{ 
					position: 'absolute', 
					top: 8, 
					left: 8, 
					right: 8, 
					zIndex: 1000,
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'flex-start'
				}}>
					<Paper sx={{ 
						p: { xs: 1.5, md: 2 }, 
						flex: 1,
						mr: 1,
						maxWidth: { xs: 'calc(100% - 60px)', md: '400px' } 
					}}>
						<Typography variant="h6" sx={{ 
							mb: { xs: 0.5, md: 1 }, 
							fontSize: { xs: '0.9rem', md: '1.25rem' },
							fontWeight: 600
						}}>
							📍 Trip Route
						</Typography>
						
						{/* Compact Location Display */}
						<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
							{pickup ? (
								<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
									<Box sx={{ 
										width: 12, height: 12, 
										borderRadius: '50%', 
										bgcolor: 'success.main' 
									}} />
									<Typography variant="caption" sx={{ 
										fontSize: { xs: '0.75rem', md: '0.875rem' },
										fontWeight: 600,
										flex: 1,
										overflow: 'hidden',
										textOverflow: 'ellipsis',
										whiteSpace: 'nowrap'
									}}>
										{pickup.name}
									</Typography>
									<IconButton 
										size="small" 
										onClick={() => setPickup(null)}
										sx={{ p: 0.25 }}
									>
										<ClearIcon sx={{ fontSize: 14 }} />
									</IconButton>
								</Box>
							) : (
								<Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
									📍 No pickup set
								</Typography>
							)}
							
							{destination ? (
								<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
									<Box sx={{ 
										width: 12, height: 12, 
										borderRadius: '50%', 
										bgcolor: 'error.main' 
									}} />
									<Typography variant="caption" sx={{ 
										fontSize: { xs: '0.75rem', md: '0.875rem' },
										fontWeight: 600,
										flex: 1,
										overflow: 'hidden',
										textOverflow: 'ellipsis',
										whiteSpace: 'nowrap'
									}}>
										{destination.name}
									</Typography>
									<IconButton 
										size="small" 
										onClick={() => setDestination(null)}
										sx={{ p: 0.25 }}
									>
										<ClearIcon sx={{ fontSize: 14 }} />
									</IconButton>
								</Box>
							) : (
								<Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
									🚩 No destination set
								</Typography>
							)}
						</Box>
					</Paper>

					<IconButton
						onClick={onClose}
						sx={{
							bgcolor: 'white',
							boxShadow: 2,
							'&:hover': { bgcolor: 'grey.100' },
							width: { xs: 44, md: 48 },
							height: { xs: 44, md: 48 }
						}}
					>
						<CloseIcon sx={{ fontSize: { xs: 20, md: 24 } }} />
					</IconButton>
				</Box>

				{/* Selection Mode Indicator */}
				{selectionMode && (
					<Box sx={{
						position: 'absolute',
						top: '25%',
						left: '50%',
						transform: 'translate(-50%, -50%)',
						zIndex: 1000,
						pointerEvents: 'none'
					}}>
						<Paper sx={{ 
							p: 3, 
							textAlign: 'center', 
							bgcolor: 'rgba(255,255,255,0.95)',
							borderRadius: 3,
							boxShadow: 4,
							border: '2px solid',
							borderColor: selectionMode === 'pickup' ? 'success.main' : 'error.main'
						}}>
							<Typography variant="h5" color={selectionMode === 'pickup' ? 'success.main' : 'error.main'} sx={{ mb: 1 }}>
								{selectionMode === 'pickup' ? '📍 TAP FOR PICKUP' : '🚩 TAP FOR DROP-OFF'}
							</Typography>
							<Typography variant="body1" color="text.primary" sx={{ fontWeight: 500 }}>
								Touch anywhere on the map
							</Typography>
							<Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
								Or use search to find specific locations
							</Typography>
						</Paper>
					</Box>
				)}

				{/* Search Dialog */}
				<Dialog open={showSearch} onClose={() => setShowSearch(false)} maxWidth="sm" fullWidth>
					<DialogContent sx={{ p: 3 }}>
						<Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
							<Typography variant="h6">
								🔍 Search Locations
							</Typography>
							<IconButton onClick={() => setShowSearch(false)} size="small">
								<CloseIcon />
							</IconButton>
						</Stack>
						
						<TextField
							fullWidth
							placeholder="Search Dubai locations... (e.g., Dubai Mall)"
							value={searchQuery}
							onChange={(e) => {
								setSearchQuery(e.target.value);
								handleSearch(e.target.value);
							}}
							sx={{ mb: 2 }}
							autoFocus
						/>
						
						{searchQuery && (
							<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
								Search Results:
							</Typography>
						)}
						
						<Stack spacing={1} maxHeight={400} overflow="auto">
							{searchResults.length > 0 ? (
								searchResults.map((location, index) => (
									<Paper 
										key={location.placeId || index}
										sx={{ 
											p: 2, 
											cursor: 'pointer',
											border: '1px solid transparent',
											'&:hover': { 
												bgcolor: 'primary.50',
												borderColor: 'primary.main'
											},
											position: 'relative'
										}}
										onClick={() => selectSearchResult(location)}
									>
										<Stack direction="row" alignItems="center" spacing={2}>
											<LocationOnIcon color={location.isGooglePlace ? 'primary' : 'action'} />
											<Box sx={{ flex: 1 }}>
												<Stack direction="row" alignItems="center" spacing={1}>
													<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
														{location.name}
													</Typography>
													{location.isGooglePlace && (
														<Chip 
															size="small" 
															label="Google" 
															color="primary" 
															sx={{ height: 20, fontSize: '0.7rem' }}
														/>
													)}
													{location.rating && (
														<Chip 
															size="small" 
															label={`⭐ ${location.rating}`} 
															sx={{ height: 20, fontSize: '0.7rem', bgcolor: 'warning.light' }}
														/>
													)}
												</Stack>
												<Typography variant="body2" color="text.secondary">
													{location.address}
												</Typography>
												{location.types && (
													<Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
														{location.types.slice(0, 2).join(', ').replace(/_/g, ' ')}
													</Typography>
												)}
											</Box>
											<Stack spacing={1} alignItems="center">
												<Button
													size="small"
													variant="outlined"
													onClick={(e) => {
														e.stopPropagation();
														openInNativeMaps(location);
													}}
													sx={{ minWidth: 'auto', px: 1 }}
												>
													🗺️
												</Button>
											</Stack>
										</Stack>
									</Paper>
								))
							) : searchQuery ? (
								<Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
									No locations found for "{searchQuery}"
								</Typography>
							) : (
								<Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
									Start typing to search for real-time locations in Dubai
								</Typography>
							)}
						</Stack>
					</DialogContent>
				</Dialog>

				{/* Right Side Controls */}
				<Box sx={{ 
					position: 'absolute', 
					right: 16, 
					top: '50%',
					transform: 'translateY(-50%)',
					zIndex: 1000
				}}>
					<Stack spacing={2}>
						<IconButton
							onClick={getCurrentLocation}
							disabled={isGettingLocation}
							sx={{
								bgcolor: 'white',
								boxShadow: 2,
								'&:hover': { bgcolor: 'grey.100' }
							}}
						>
							<MyLocationIcon color={userLocation ? 'primary' : 'action'} />
						</IconButton>

						<IconButton
							onClick={() => {
								setShowSearch(true);
								setSearchQuery('');
								setSearchResults([]);
							}}
							sx={{
								bgcolor: 'white',
								boxShadow: 2,
								'&:hover': { bgcolor: 'grey.100' }
							}}
						>
							<SearchIcon color="primary" />
						</IconButton>
					</Stack>
				</Box>

				{/* Bottom Controls - Mobile Optimized */}
				<Box sx={{ 
					position: 'absolute', 
					bottom: { xs: 8, md: 16 }, 
					left: { xs: 8, md: 16 }, 
					right: { xs: 8, md: 16 }, 
					zIndex: 1000
				}}>
					{/* Single Row Mobile Controls */}
					<Paper sx={{ p: 2, borderRadius: 3 }}>
						<Stack spacing={2}>
							{/* Location Selection Row */}
							<Stack direction="row" spacing={1} justifyContent="space-between">
								<Button
									variant={selectionMode === 'pickup' ? 'contained' : 'outlined'}
									color="success"
									onClick={() => {
										if (selectionMode === 'pickup') {
											setSelectionMode(null);
										} else {
											setSelectionMode('pickup');
										}
									}}
									size={window.innerWidth < 600 ? 'medium' : 'large'}
									sx={{ 
										flex: 1,
										minHeight: { xs: 44, md: 48 },
										fontSize: { xs: '0.8rem', md: '0.9rem' },
										px: { xs: 1, md: 2 }
									}}
								>
									{selectionMode === 'pickup' ? '✓ Tap Map' : pickup ? '📍 Change' : '📍 Pickup'}
								</Button>
								
								<Button
									variant={selectionMode === 'destination' ? 'contained' : 'outlined'}
									color="error"
									onClick={() => {
										if (selectionMode === 'destination') {
											setSelectionMode(null);
										} else {
											setSelectionMode('destination');
										}
									}}
									size={window.innerWidth < 600 ? 'medium' : 'large'}
									sx={{ 
										flex: 1,
										minHeight: { xs: 44, md: 48 },
										fontSize: { xs: '0.8rem', md: '0.9rem' },
										px: { xs: 1, md: 2 }
									}}
								>
									{selectionMode === 'destination' ? '✓ Tap Map' : destination ? '🚩 Change' : '🚩 Drop'}
								</Button>

								<Button
									variant="outlined"
									onClick={() => {
										setShowSearch(true);
										setSearchQuery('');
										setSearchResults([]);
									}}
									size={window.innerWidth < 600 ? 'medium' : 'large'}
									sx={{ 
										minHeight: { xs: 44, md: 48 },
										minWidth: { xs: 44, md: 56 },
										px: { xs: 1, md: 2 }
									}}
								>
									🔍
								</Button>
							</Stack>

							{/* Action Buttons Row */}
							{(pickup || destination) && (
								<Stack direction="row" spacing={1} justifyContent="center">
									{pickup && destination && (
										<Button
											variant="outlined"
											color="primary"
											onClick={() => openNativeDirections()}
											size={window.innerWidth < 600 ? 'medium' : 'large'}
											sx={{ 
												flex: 1,
												minHeight: { xs: 40, md: 44 },
												fontSize: { xs: '0.8rem', md: '0.9rem' }
											}}
										>
											📱 Navigation
										</Button>
									)}
									
									<Button
										variant="contained"
										onClick={handleConfirm}
										disabled={!pickup && !destination}
										size={window.innerWidth < 600 ? 'medium' : 'large'}
										sx={{ 
											flex: pickup && destination ? 1 : 2,
											minHeight: { xs: 40, md: 44 },
											fontSize: { xs: '0.8rem', md: '0.9rem' }
										}}
									>
										✓ Confirm Route
									</Button>
								</Stack>
							)}

							{/* Share Route Button (when both locations set) */}
							{pickup && destination && (
								<Button
									variant="text"
									onClick={() => shareRoute()}
									size="small"
									sx={{ 
										fontSize: { xs: '0.75rem', md: '0.8rem' },
										color: 'text.secondary'
									}}
								>
									📤 Share Route with Driver
								</Button>
							)}
						</Stack>
					</Paper>
				</Box>

				{/* Error Message */}
				{mapError && (
					<Box sx={{ position: 'absolute', top: 100, left: 16, right: 16, zIndex: 1000 }}>
						<Alert severity="warning" onClose={() => setMapError('')}>
							{mapError}
						</Alert>
					</Box>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default FullScreenMapSelector;