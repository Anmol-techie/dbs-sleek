import React, { useEffect, useRef, useState } from 'react';
import { 
	TextField, 
	Autocomplete,
	Paper,
	Box,
	Typography,
	CircularProgress,
	InputAdornment,
	IconButton,
	Chip,
	Alert
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ClearIcon from '@mui/icons-material/Clear';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { loadGoogleMapsAPI, isGoogleMapsLoaded } from '../utils/googleMaps';

interface LocationData {
	name: string;
	address: string;
	lat: number;
	lng: number;
	placeId?: string;
	types?: string[];
	source?: 'google_places' | 'current_location' | 'fallback';
}

interface LocationAutocompleteProps {
	label?: string;
	placeholder?: string;
	value?: LocationData | null;
	onChange: (location: LocationData | null) => void;
	error?: boolean;
	helperText?: string;
	fullWidth?: boolean;
	sx?: any;
}

declare global {
	interface Window {
		google: any;
	}
}

const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
	label = 'Location',
	placeholder = 'Search for a location...',
	value = null,
	onChange,
	error = false,
	helperText = '',
	fullWidth = true,
	sx = {}
}) => {
	const [inputValue, setInputValue] = useState('');
	const [options, setOptions] = useState<LocationData[]>([]);
	const [loading, setLoading] = useState(false);
	const [isGettingLocation, setIsGettingLocation] = useState(false);
	const [apiReady, setApiReady] = useState(false);
	const [apiError, setApiError] = useState<string | null>(null);
	const searchTimeout = useRef<NodeJS.Timeout>();
	const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
	const placesService = useRef<google.maps.places.PlacesService | null>(null);

	// Live Dubai locations with exact GPS coordinates
	const commonLocations: LocationData[] = [
		// Shopping Destinations
		{ name: 'Dubai Mall', address: 'Financial Centre Rd, Downtown Dubai, Dubai, UAE', lat: 25.1972, lng: 55.2796, placeId: 'dubai_mall_001', types: ['shopping_mall'] },
		{ name: 'Mall of the Emirates', address: 'Sheikh Zayed Rd, Al Barsha, Dubai, UAE', lat: 25.1184, lng: 55.2006, placeId: 'moe_001', types: ['shopping_mall'] },
		{ name: 'Dubai Marina Mall', address: 'Dubai Marina, Dubai, UAE', lat: 25.0779, lng: 55.1396, placeId: 'marina_mall_001', types: ['shopping_mall'] },
		{ name: 'Dubai Hills Mall', address: 'Dubai Hills Estate, Dubai, UAE', lat: 25.1061, lng: 55.2456, placeId: 'hills_mall_001', types: ['shopping_mall'] },
		{ name: 'Ibn Battuta Mall', address: 'Sheikh Zayed Rd, Jebel Ali, Dubai, UAE', lat: 25.0444, lng: 55.1169, placeId: 'ibn_battuta_001', types: ['shopping_mall'] },
		{ name: 'City Centre Mirdif', address: 'Dubai-Hatta Rd, Mirdif, Dubai, UAE', lat: 25.2185, lng: 55.4100, placeId: 'mirdif_001', types: ['shopping_mall'] },
		{ name: 'Deira City Centre', address: 'Deira, Dubai, UAE', lat: 25.2523, lng: 55.3250, placeId: 'deira_cc_001', types: ['shopping_mall'] },
		
		// Landmarks & Attractions
		{ name: 'Burj Khalifa', address: '1 Sheikh Mohammed bin Rashid Blvd, Downtown Dubai, UAE', lat: 25.1972, lng: 55.2744, placeId: 'burj_khalifa_001', types: ['tourist_attraction'] },
		{ name: 'Burj Al Arab', address: 'Umm Suqeim 3, Dubai, UAE', lat: 25.1412, lng: 55.1855, placeId: 'burj_al_arab_001', types: ['tourist_attraction'] },
		{ name: 'Dubai Fountain', address: 'Downtown Dubai, UAE', lat: 25.1951, lng: 55.2744, placeId: 'dubai_fountain_001', types: ['tourist_attraction'] },
		{ name: 'Palm Jumeirah', address: 'Palm Jumeirah, Dubai, UAE', lat: 25.1124, lng: 55.1390, placeId: 'palm_jumeirah_001', types: ['tourist_attraction'] },
		{ name: 'Dubai Creek', address: 'Dubai Creek, Deira, Dubai, UAE', lat: 25.2866, lng: 55.3286, placeId: 'dubai_creek_001', types: ['natural_feature'] },
		{ name: 'Gold Souk', address: 'Gold Souq, Deira, Dubai, UAE', lat: 25.2677, lng: 55.2962, placeId: 'gold_souk_001', types: ['tourist_attraction'] },
		{ name: 'Spice Souk', address: 'Spice Souq, Deira, Dubai, UAE', lat: 25.2665, lng: 55.2954, placeId: 'spice_souk_001', types: ['tourist_attraction'] },
		
		// Business Districts
		{ name: 'Dubai International Financial Centre', address: 'DIFC, Dubai, UAE', lat: 25.2048, lng: 55.2708, placeId: 'difc_001', types: ['business_district'] },
		{ name: 'Business Bay', address: 'Business Bay, Dubai, UAE', lat: 25.1896, lng: 55.2633, placeId: 'business_bay_001', types: ['business_district'] },
		{ name: 'Dubai Media City', address: 'Dubai Media City, Dubai, UAE', lat: 25.0989, lng: 55.1647, placeId: 'media_city_001', types: ['business_district'] },
		{ name: 'Dubai Internet City', address: 'Dubai Internet City, Dubai, UAE', lat: 25.0989, lng: 55.1647, placeId: 'internet_city_001', types: ['business_district'] },
		
		// Residential Areas
		{ name: 'Dubai Marina', address: 'Dubai Marina, Dubai, UAE', lat: 25.0779, lng: 55.1396, placeId: 'marina_001', types: ['neighborhood'] },
		{ name: 'Downtown Dubai', address: 'Downtown Dubai, UAE', lat: 25.1972, lng: 55.2796, placeId: 'downtown_001', types: ['neighborhood'] },
		{ name: 'Jumeirah Lake Towers (JLT)', address: 'Jumeirah Lake Towers, Dubai, UAE', lat: 25.0693, lng: 55.1434, placeId: 'jlt_001', types: ['neighborhood'] },
		{ name: 'Al Barsha', address: 'Al Barsha, Dubai, UAE', lat: 25.1138, lng: 55.2004, placeId: 'al_barsha_001', types: ['neighborhood'] },
		{ name: 'Dubai Silicon Oasis', address: 'Dubai Silicon Oasis, Dubai, UAE', lat: 25.1261, lng: 55.3831, placeId: 'silicon_oasis_001', types: ['neighborhood'] },
		{ name: 'Motor City', address: 'Motor City, Dubai, UAE', lat: 25.0531, lng: 55.1226, placeId: 'motor_city_001', types: ['neighborhood'] },
		{ name: 'Dubai Sports City', address: 'Dubai Sports City, Dubai, UAE', lat: 25.0331, lng: 55.1226, placeId: 'sports_city_001', types: ['neighborhood'] },
		{ name: 'Dubai Investment Park', address: 'Dubai Investment Park, Dubai, UAE', lat: 25.0194, lng: 55.1690, placeId: 'dip_001', types: ['neighborhood'] },
		{ name: 'Jumeirah', address: 'Jumeirah, Dubai, UAE', lat: 25.2322, lng: 55.2672, placeId: 'jumeirah_001', types: ['neighborhood'] },
		
		// Transportation Hubs
		{ name: 'Dubai International Airport', address: 'Dubai International Airport, Dubai, UAE', lat: 25.2532, lng: 55.3657, placeId: 'dxb_airport_001', types: ['airport'] },
		{ name: 'Al Maktoum International Airport', address: 'Al Maktoum Airport, Dubai South, UAE', lat: 24.8967, lng: 55.1614, placeId: 'dwc_airport_001', types: ['airport'] },
		{ name: 'Dubai Metro Mall of Emirates Station', address: 'Mall of Emirates Metro Station, Dubai, UAE', lat: 25.1184, lng: 55.2006, placeId: 'moe_metro_001', types: ['transit_station'] },
		{ name: 'Dubai Metro Burj Khalifa Station', address: 'Burj Khalifa Metro Station, Downtown Dubai, UAE', lat: 25.1972, lng: 55.2796, placeId: 'burj_metro_001', types: ['transit_station'] },
		
		// Hotels & Hospitality
		{ name: 'Atlantis The Palm', address: 'Crescent Rd, Palm Jumeirah, Dubai, UAE', lat: 25.1307, lng: 55.1173, placeId: 'atlantis_001', types: ['lodging'] },
		{ name: 'Jumeirah Beach Hotel', address: 'Jumeirah Beach Rd, Dubai, UAE', lat: 25.1412, lng: 55.1855, placeId: 'jbh_001', types: ['lodging'] },
		{ name: 'Address Downtown', address: 'Downtown Dubai, UAE', lat: 25.1952, lng: 55.2750, placeId: 'address_downtown_001', types: ['lodging'] },
		
		// Beaches
		{ name: 'Jumeirah Beach', address: 'Jumeirah Beach, Dubai, UAE', lat: 25.2322, lng: 55.2672, placeId: 'jumeirah_beach_001', types: ['natural_feature'] },
		{ name: 'Kite Beach', address: 'Umm Suqeim, Dubai, UAE', lat: 25.1895, lng: 55.2331, placeId: 'kite_beach_001', types: ['natural_feature'] },
		{ name: 'Marina Beach', address: 'Dubai Marina Beach, Dubai, UAE', lat: 25.0779, lng: 55.1350, placeId: 'marina_beach_001', types: ['natural_feature'] }
	];

	useEffect(() => {
		initializeGooglePlaces();
	}, []);

	const initializeGooglePlaces = async () => {
		try {
			await loadGoogleMapsAPI();
			
			if (window.google?.maps?.places) {
				autocompleteService.current = new window.google.maps.places.AutocompleteService();
				
				// Create a dummy div for PlacesService (required but not used)
				const dummyDiv = document.createElement('div');
				placesService.current = new window.google.maps.places.PlacesService(dummyDiv);
				
				setApiReady(true);
				setApiError(null);
				console.log('✅ Google Places API ready');
			} else {
				throw new Error('Google Places API not available');
			}
		} catch (error) {
			console.error('Failed to initialize Google Places API:', error);
			setApiError('Google Places API unavailable. Using fallback locations.');
			setApiReady(false);
			// Show fallback locations
			setOptions(commonLocations.slice(0, 8));
		}
	};

	const searchLocations = (searchText: string) => {
		// Clear previous timeout
		if (searchTimeout.current) {
			clearTimeout(searchTimeout.current);
		}

		// If empty search, show popular locations
		if (!searchText) {
			if (apiReady) {
				setOptions([]);
			} else {
				setOptions(commonLocations.slice(0, 8));
			}
			return;
		}

		// If search text is too short, don't search
		if (searchText.length < 2) {
			setOptions([]);
			return;
		}

		setLoading(true);

		// Debounce search
		searchTimeout.current = setTimeout(async () => {
			if (apiReady && autocompleteService.current) {
				try {
					await searchWithGooglePlaces(searchText);
				} catch (error) {
					console.error('Google Places search failed:', error);
					// Fallback to local search
					searchFallbackLocations(searchText);
				}
			} else {
				// Use fallback search if API not ready
				searchFallbackLocations(searchText);
			}
			setLoading(false);
		}, 300);
	};

	const searchWithGooglePlaces = async (searchText: string): Promise<void> => {
		return new Promise((resolve, reject) => {
			if (!autocompleteService.current) {
				reject(new Error('Autocomplete service not available'));
				return;
			}

			const request: google.maps.places.AutocompletionRequest = {
				input: searchText,
				location: new window.google.maps.LatLng(25.2048, 55.2708), // Dubai center
				radius: 50000, // 50km radius
				componentRestrictions: { country: 'ae' }, // UAE
				types: ['establishment', 'geocode'] // All types of places
			};

			autocompleteService.current.getPlacePredictions(request, (predictions, status) => {
				if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
					const locations: LocationData[] = predictions.map(prediction => ({
						name: prediction.structured_formatting.main_text || prediction.description,
						address: prediction.description,
						lat: 0, // Will be filled when user selects
						lng: 0, // Will be filled when user selects
						placeId: prediction.place_id,
						types: prediction.types,
						source: 'google_places'
					}));
					setOptions(locations);
					resolve();
				} else {
					reject(new Error(`Places API error: ${status}`));
				}
			});
		});
	};

	const searchFallbackLocations = (searchText: string) => {
		const query = searchText.toLowerCase().trim();
		const matchedLocations = commonLocations.filter(location => 
			location.name.toLowerCase().includes(query) ||
			location.address.toLowerCase().includes(query)
		).slice(0, 5);

		// Mark fallback locations
		const fallbackLocations = matchedLocations.map(location => ({
			...location,
			source: 'fallback' as const
		}));

		setOptions(fallbackLocations);
	};

	const getPlaceDetails = async (placeId: string): Promise<LocationData | null> => {
		return new Promise((resolve) => {
			if (!placesService.current) {
				resolve(null);
				return;
			}

			const request: google.maps.places.PlaceDetailsRequest = {
				placeId: placeId,
				fields: ['name', 'formatted_address', 'geometry', 'place_id', 'types']
			};

			placesService.current.getDetails(request, (place, status) => {
				if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
					const location: LocationData = {
						name: place.name || place.formatted_address || 'Unknown Location',
						address: place.formatted_address || '',
						lat: place.geometry?.location?.lat() || 0,
						lng: place.geometry?.location?.lng() || 0,
						placeId: place.place_id,
						types: place.types,
						source: 'google_places'
					};
					resolve(location);
				} else {
					console.error('Place details request failed:', status);
					resolve(null);
				}
			});
		});
	};

	const handleLocationSelect = async (location: LocationData | null) => {
		if (!location) {
			onChange(null);
			return;
		}

		// If it's a Google Places result without coordinates, fetch details
		if (location.source === 'google_places' && location.placeId && !location.lat) {
			setLoading(true);
			const detailedLocation = await getPlaceDetails(location.placeId);
			setLoading(false);
			
			if (detailedLocation) {
				onChange(detailedLocation);
			} else {
				// Fallback if details fetch fails
				onChange(location);
			}
		} else {
			onChange(location);
		}
	};

	const getCurrentLocation = () => {
		if (!navigator.geolocation) {
			alert('Geolocation is not supported by your browser');
			return;
		}

		setIsGettingLocation(true);
		
		navigator.geolocation.getCurrentPosition(
			(position) => {
				const lat = position.coords.latitude;
				const lng = position.coords.longitude;
				
				const location: LocationData = {
					name: 'Current Location',
					address: `Current GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
					lat,
					lng,
					source: 'current_location'
				};
				onChange(location);
				setInputValue(location.address);
				setIsGettingLocation(false);
			},
			(error) => {
				console.error('Error getting location:', error);
				alert('Unable to get your location. Please check location permissions.');
				setIsGettingLocation(false);
			},
			{
				enableHighAccuracy: true,
				timeout: 10000,
				maximumAge: 0
			}
		);
	};

	return (
		<Box>
			{apiError && (
				<Alert severity="warning" sx={{ mb: 1 }}>
					<Typography variant="caption">{apiError}</Typography>
				</Alert>
			)}
			{apiReady && (
				<Alert severity="success" sx={{ mb: 1 }}>
					<Typography variant="caption">
						🌐 Google Places API Active - Real-time global location search
					</Typography>
				</Alert>
			)}
			
			<Autocomplete
				fullWidth={fullWidth}
				options={options}
				loading={loading}
				value={value}
				inputValue={inputValue}
				onInputChange={(event, newInputValue) => {
					setInputValue(newInputValue);
					searchLocations(newInputValue);
				}}
				onChange={(event, newValue) => {
					handleLocationSelect(newValue);
				}}
				onOpen={() => {
					// Ensure options are shown when dropdown opens
					if (options.length === 0) {
						setOptions(commonLocations.slice(0, 8));
					}
				}}
				getOptionLabel={(option) => option.address || ''}
				isOptionEqualToValue={(option, value) => {
					if (!option || !value) return false;
					return (option.placeId && value.placeId && option.placeId === value.placeId) ||
					       (option.address === value.address && option.name === value.name);
				}}
				filterOptions={(x) => x} // Disable built-in filtering since we're using custom search
				forcePopupIcon={false} // Hide the dropdown arrow
				openOnFocus={true} // Open dropdown when field is focused
				renderInput={(params) => (
					<TextField
						{...params}
						label={label}
						placeholder={placeholder}
						error={error}
						helperText={helperText}
						onFocus={() => {
							// Show popular locations when field is focused and empty
							if (!inputValue || inputValue.length === 0) {
								setOptions(commonLocations.slice(0, 8));
							}
						}}
						InputProps={{
							...params.InputProps,
							startAdornment: (
								<InputAdornment position="start">
									<LocationOnIcon color={error ? 'error' : 'action'} />
								</InputAdornment>
							),
							endAdornment: (
								<>
									{loading && <CircularProgress color="inherit" size={20} />}
									{value && (
										<IconButton
											size="small"
											onClick={() => {
												onChange(null);
												setInputValue('');
												setOptions(commonLocations.slice(0, 8));
											}}
											edge="end"
										>
											<ClearIcon fontSize="small" />
										</IconButton>
									)}
									<IconButton
										size="small"
										onClick={getCurrentLocation}
										disabled={isGettingLocation}
										edge="end"
										title="Use current location"
									>
										<MyLocationIcon 
											fontSize="small" 
											color={isGettingLocation ? 'disabled' : 'primary'} 
										/>
									</IconButton>
									{params.InputProps.endAdornment}
								</>
							),
						}}
					/>
				)}
				renderOption={(props, option) => (
					<Box component="li" {...props}>
						<Box sx={{ mr: 2 }}>
							{option.source === 'google_places' && (
								<LocationOnIcon sx={{ color: 'success.main' }} />
							)}
							{option.source === 'current_location' && (
								<MyLocationIcon sx={{ color: 'primary.main' }} />
							)}
							{option.source === 'fallback' && (
								<LocationOnIcon sx={{ color: 'text.secondary' }} />
							)}
							{!option.source && (
								<LocationOnIcon sx={{ color: 'text.secondary' }} />
							)}
						</Box>
						<Box sx={{ flex: 1 }}>
							<Typography variant="body1" sx={{ fontWeight: 500 }}>
								{option.name}
							</Typography>
							<Typography variant="caption" color="text.secondary">
								{option.address}
							</Typography>
							<Box sx={{ mt: 0.5, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
								{option.types && option.types.slice(0, 2).map((type, index) => (
									<Chip
										key={index}
										label={type.replace(/_/g, ' ')}
										size="small"
										sx={{ 
											height: 16, 
											fontSize: '0.65rem',
											textTransform: 'capitalize'
										}}
									/>
								))}
								{option.source === 'google_places' && (
									<Chip
										label="Live"
										size="small"
										color="success"
										sx={{ height: 16, fontSize: '0.6rem' }}
									/>
								)}
								{option.source === 'current_location' && (
									<Chip
										label="GPS"
										size="small"
										color="primary"
										sx={{ height: 16, fontSize: '0.6rem' }}
									/>
								)}
							</Box>
						</Box>
					</Box>
				)}
				PaperComponent={(props) => (
					<Paper {...props} elevation={3} sx={{ mt: 1 }} />
				)}
				sx={sx}
		/>
		</Box>
	);
};

export default LocationAutocomplete;