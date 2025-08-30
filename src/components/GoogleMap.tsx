import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Paper, Stack, Chip, CircularProgress } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FlagIcon from '@mui/icons-material/Flag';
import RouteIcon from '@mui/icons-material/Route';

interface GoogleMapProps {
	pickup?: {
		name: string;
		address?: string;
	};
	destination?: string;
	height?: number;
}

declare global {
	interface Window {
		google: any;
		initMap: () => void;
	}
}

const GoogleMap: React.FC<GoogleMapProps> = ({ pickup, destination, height = 300 }) => {
	const mapRef = useRef<HTMLDivElement>(null);
	const mapInstanceRef = useRef<any>(null);
	const directionsServiceRef = useRef<any>(null);
	const directionsRendererRef = useRef<any>(null);
	const markersRef = useRef<any[]>([]);
	
	const [isLoading, setIsLoading] = useState(true);
	const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);
	const [routeInfo, setRouteInfo] = useState<{
		distance: string;
		duration: string;
	} | null>(null);

	// Initialize Google Maps when API is loaded
	useEffect(() => {
		const checkGoogleMaps = () => {
			if (window.google && window.google.maps) {
				setIsGoogleMapsLoaded(true);
				setIsLoading(false);
			} else {
				setTimeout(checkGoogleMaps, 100);
			}
		};

		// Set up global callback for Google Maps API
		window.initMap = () => {
			setIsGoogleMapsLoaded(true);
			setIsLoading(false);
		};

		checkGoogleMaps();
	}, []);

	// Clear existing markers
	const clearMarkers = () => {
		markersRef.current.forEach(marker => marker.setMap(null));
		markersRef.current = [];
	};

	// Initialize map and services
	useEffect(() => {
		if (!isGoogleMapsLoaded || !mapRef.current) return;

		// Initialize map
		mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
			zoom: 11,
			center: { lat: 25.2048, lng: 55.2708 }, // Dubai default
			mapTypeControl: true,
			streetViewControl: true,
			fullscreenControl: true,
			zoomControl: true,
		});

		// Initialize directions service and renderer (these work with Maps JavaScript API)
		directionsServiceRef.current = new window.google.maps.DirectionsService();
		directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
			draggable: true,
			suppressMarkers: false,
		});
		directionsRendererRef.current.setMap(mapInstanceRef.current);

		// Listen for route changes
		directionsRendererRef.current.addListener('directions_changed', () => {
			const directions = directionsRendererRef.current.getDirections();
			const route = directions.routes[0];
			if (route) {
				const leg = route.legs[0];
				setRouteInfo({
					distance: leg.distance.text,
					duration: leg.duration.text,
				});
			}
		});

	}, [isGoogleMapsLoaded]);

	// Update map based on pickup/destination
	useEffect(() => {
		if (!isGoogleMapsLoaded || !mapInstanceRef.current) return;

		clearMarkers();
		directionsRendererRef.current.setDirections({ routes: [] });
		setRouteInfo(null);

		if (pickup && destination) {
			// Show route using Directions Service (client-side only)
			const request = {
				origin: pickup.address || pickup.name,
				destination: destination,
				travelMode: window.google.maps.TravelMode.DRIVING,
			};

			directionsServiceRef.current.route(request, (result: any, status: any) => {
				if (status === 'OK') {
					directionsRendererRef.current.setDirections(result);
				} else {
					console.error('Directions request failed:', status);
					// Fallback to showing individual markers
					showIndividualLocations();
				}
			});
		} else if (pickup || destination) {
			// Show single location
			showIndividualLocations();
		}
	}, [pickup, destination, isGoogleMapsLoaded]);

	const showIndividualLocations = () => {
		if (!mapInstanceRef.current) return;

		const geocoder = new window.google.maps.Geocoder();
		const bounds = new window.google.maps.LatLngBounds();
		let markersAdded = 0;
		const totalLocations = (pickup ? 1 : 0) + (destination ? 1 : 0);

		const fitBoundsWhenReady = () => {
			markersAdded++;
			if (markersAdded === totalLocations) {
				mapInstanceRef.current.fitBounds(bounds);
			}
		};

		// Add pickup marker
		if (pickup) {
			geocoder.geocode({ address: pickup.address || pickup.name }, (results: any, status: any) => {
				if (status === 'OK' && results[0]) {
					const marker = new window.google.maps.Marker({
						position: results[0].geometry.location,
						map: mapInstanceRef.current,
						title: pickup.name,
						icon: {
							path: window.google.maps.SymbolPath.CIRCLE,
							scale: 12,
							fillColor: '#4CAF50',
							fillOpacity: 1,
							strokeColor: '#2E7D32',
							strokeWeight: 2,
						},
					});

					// Add info window
					const infoWindow = new window.google.maps.InfoWindow({
						content: `<div><strong>Pickup</strong><br/>${pickup.name}</div>`,
					});
					
					marker.addListener('click', () => {
						infoWindow.open(mapInstanceRef.current, marker);
					});

					markersRef.current.push(marker);
					bounds.extend(results[0].geometry.location);
					fitBoundsWhenReady();
				} else {
					console.error('Geocode failed for pickup:', status);
					fitBoundsWhenReady();
				}
			});
		}

		// Add destination marker
		if (destination) {
			geocoder.geocode({ address: destination }, (results: any, status: any) => {
				if (status === 'OK' && results[0]) {
					const marker = new window.google.maps.Marker({
						position: results[0].geometry.location,
						map: mapInstanceRef.current,
						title: destination,
						icon: {
							path: window.google.maps.SymbolPath.CIRCLE,
							scale: 12,
							fillColor: '#F44336',
							fillOpacity: 1,
							strokeColor: '#C62828',
							strokeWeight: 2,
						},
					});

					// Add info window
					const infoWindow = new window.google.maps.InfoWindow({
						content: `<div><strong>Destination</strong><br/>${destination}</div>`,
					});
					
					marker.addListener('click', () => {
						infoWindow.open(mapInstanceRef.current, marker);
					});

					markersRef.current.push(marker);
					bounds.extend(results[0].geometry.location);
					fitBoundsWhenReady();
				} else {
					console.error('Geocode failed for destination:', status);
					fitBoundsWhenReady();
				}
			});
		}
	};

	if (!pickup && !destination) {
		return (
			<Paper sx={{ 
				height, 
				display: 'flex', 
				alignItems: 'center', 
				justifyContent: 'center',
				bgcolor: '#f9fafb',
				border: '2px dashed #e5e7eb'
			}}>
				<Stack spacing={2} alignItems="center">
					<LocationOnIcon sx={{ fontSize: 48, color: '#9ca3af' }} />
					<Typography variant="body1" color="text.secondary" textAlign="center">
						Select pickup location and destination to view route on map
					</Typography>
				</Stack>
			</Paper>
		);
	}

	return (
		<Stack spacing={2}>
			{/* Route Info */}
			{routeInfo && (
				<Paper sx={{ p: 2, bgcolor: '#f0f9ff', border: '1px solid #0ea5e9' }}>
					<Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
						<Stack direction="row" spacing={2} alignItems="center">
							<RouteIcon color="primary" />
							<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
								Route Information
							</Typography>
						</Stack>
						<Stack direction="row" spacing={2}>
							<Chip 
								label={`📍 ${routeInfo.distance}`} 
								size="small" 
								color="primary" 
							/>
							<Chip 
								label={`⏱️ ${routeInfo.duration}`} 
								size="small" 
								color="secondary" 
							/>
						</Stack>
					</Stack>
				</Paper>
			)}

			{/* Location Info */}
			<Stack spacing={1}>
				{pickup && (
					<Stack direction="row" spacing={2} alignItems="center">
						<LocationOnIcon color="success" />
						<Typography variant="body2">
							<strong>Pickup:</strong> {pickup.name}
						</Typography>
					</Stack>
				)}
				{destination && (
					<Stack direction="row" spacing={2} alignItems="center">
						<FlagIcon color="error" />
						<Typography variant="body2">
							<strong>Destination:</strong> {destination}
						</Typography>
					</Stack>
				)}
			</Stack>

			{/* Map Container */}
			<Paper sx={{ 
				height, 
				overflow: 'hidden', 
				borderRadius: 2,
				position: 'relative'
			}}>
				{isLoading && (
					<Box sx={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						bgcolor: 'rgba(255, 255, 255, 0.9)',
						zIndex: 1000,
					}}>
						<Stack spacing={2} alignItems="center">
							<CircularProgress />
							<Typography variant="body2" color="text.secondary">
								Loading Google Maps...
							</Typography>
						</Stack>
					</Box>
				)}
				<div 
					ref={mapRef} 
					style={{ 
						width: '100%', 
						height: '100%',
						borderRadius: '8px'
					}} 
				/>
			</Paper>

			{/* Quick Actions */}
			<Stack direction="row" spacing={1} justifyContent="center">
				{pickup && (
					<Chip
						label="📱 Open in Google Maps"
						clickable
						onClick={() => {
							const query = pickup.address || pickup.name;
							window.open(`https://maps.google.com/maps?q=${encodeURIComponent(query)}`, '_blank');
						}}
						sx={{ 
							background: 'linear-gradient(135deg, #4285f4 0%, #34a853 100%)',
							color: 'white',
							'&:hover': {
								background: 'linear-gradient(135deg, #3367d6 0%, #2d8a47 100%)',
							}
						}}
					/>
				)}
				{pickup && destination && (
					<Chip
						label="🧭 Get Directions"
						clickable
						onClick={() => {
							const origin = pickup.address || pickup.name;
							const dest = destination;
							window.open(`https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(dest)}`, '_blank');
						}}
						sx={{ 
							background: 'linear-gradient(135deg, #ea4335 0%, #fbbc05 100%)',
							color: 'white',
							'&:hover': {
								background: 'linear-gradient(135deg, #d93025 0%, #f9ab00 100%)',
							}
						}}
					/>
				)}
			</Stack>
		</Stack>
	);
};

export default GoogleMap;