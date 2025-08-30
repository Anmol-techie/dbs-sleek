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
import InfoIcon from '@mui/icons-material/Info';

interface LocationData {
	name: string;
	address: string;
	lat: number;
	lng: number;
	placeId?: string;
	types?: string[];
	source?: 'places_api' | 'local' | 'custom';
}

interface LocationAutocompleteAdvancedProps {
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

const LocationAutocompleteAdvanced: React.FC<LocationAutocompleteAdvancedProps> = ({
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
	const [apiMode, setApiMode] = useState<'new_places' | 'fallback'>('fallback');
	const searchTimeout = useRef<NodeJS.Timeout>();

	// Common Dubai locations as fallback
	const commonLocations: LocationData[] = [
		{ name: 'Dubai Mall', address: 'Dubai Mall, Downtown Dubai, Dubai, UAE', lat: 25.1972, lng: 55.2796, types: ['shopping_mall'], source: 'local' },
		{ name: 'Mall of the Emirates', address: 'Mall of the Emirates, Al Barsha, Dubai, UAE', lat: 25.1184, lng: 55.2006, types: ['shopping_mall'], source: 'local' },
		{ name: 'Dubai Marina Mall', address: 'Dubai Marina Mall, Dubai Marina, Dubai, UAE', lat: 25.0779, lng: 55.1396, types: ['shopping_mall'], source: 'local' },
		{ name: 'Burj Khalifa', address: 'Burj Khalifa, Downtown Dubai, Dubai, UAE', lat: 25.1972, lng: 55.2744, types: ['tourist_attraction'], source: 'local' },
		{ name: 'Dubai International Airport', address: 'Dubai International Airport, Dubai, UAE', lat: 25.2532, lng: 55.3657, types: ['airport'], source: 'local' },
		{ name: 'Dubai Marina', address: 'Dubai Marina, Dubai, UAE', lat: 25.0779, lng: 55.1396, types: ['neighborhood'], source: 'local' },
		{ name: 'Downtown Dubai', address: 'Downtown Dubai, Dubai, UAE', lat: 25.1972, lng: 55.2796, types: ['neighborhood'], source: 'local' },
		{ name: 'Jumeirah Beach', address: 'Jumeirah Beach, Jumeirah, Dubai, UAE', lat: 25.2322, lng: 55.2672, types: ['tourist_attraction'], source: 'local' },
		{ name: 'Dubai Creek', address: 'Dubai Creek, Dubai, UAE', lat: 25.2866, lng: 55.3286, types: ['natural_feature'], source: 'local' },
		{ name: 'Al Barsha', address: 'Al Barsha, Dubai, UAE', lat: 25.1138, lng: 55.2004, types: ['neighborhood'], source: 'local' },
		{ name: 'Jumeirah Lake Towers (JLT)', address: 'Jumeirah Lake Towers, Dubai, UAE', lat: 25.0693, lng: 55.1434, types: ['neighborhood'], source: 'local' },
		{ name: 'Business Bay', address: 'Business Bay, Dubai, UAE', lat: 25.1896, lng: 55.2633, types: ['neighborhood'], source: 'local' },
		{ name: 'Dubai Hills Mall', address: 'Dubai Hills Mall, Dubai Hills Estate, Dubai, UAE', lat: 25.1061, lng: 55.2456, types: ['shopping_mall'], source: 'local' },
		{ name: 'Palm Jumeirah', address: 'Palm Jumeirah, Dubai, UAE', lat: 25.1124, lng: 55.1390, types: ['neighborhood'], source: 'local' }
	];

	useEffect(() => {
		initializePlacesAPI();
	}, []);

	useEffect(() => {
		// Show popular locations when component first loads
		if (!inputValue && options.length === 0) {
			setOptions(commonLocations.slice(0, 8));
		}
	}, [inputValue]);

	const initializePlacesAPI = async () => {
		try {
			// Try to initialize the new Places API
			if (window.google?.maps?.importLibrary) {
				await window.google.maps.importLibrary("places");
				if (window.google.maps.places?.Place) {
					setApiMode('new_places');
					console.log('✅ New Places API available');
				}
			}
		} catch (error) {
			console.log('ℹ️ New Places API not available, using fallback');
			setApiMode('fallback');
		}
	};

	const searchWithNewPlacesAPI = async (searchText: string): Promise<LocationData[]> => {
		try {
			if (!window.google?.maps?.places?.Place) {
				throw new Error('New Places API not available');
			}

			const request = {
				textQuery: searchText,
				fields: ['displayName', 'formattedAddress', 'location', 'types', 'id'],
				locationBias: {
					center: { lat: 25.2048, lng: 55.2708 }, // Dubai center
					radius: 50000 // 50km
				},
				includedType: 'establishment',
				language: 'en',
				maxResultCount: 5,
				region: 'ae' // UAE
			};

			const { places } = await window.google.maps.places.Place.searchByText(request);
			
			return places.map((place: any) => ({
				name: place.displayName || '',
				address: place.formattedAddress || '',
				lat: place.location.lat(),
				lng: place.location.lng(),
				placeId: place.id,
				types: place.types || [],
				source: 'places_api' as const
			}));
		} catch (error) {
			console.warn('New Places API search failed:', error);
			throw error;
		}
	};

	const searchLocations = (searchText: string) => {
		// Clear previous timeout
		if (searchTimeout.current) {
			clearTimeout(searchTimeout.current);
		}

		// If empty search, show popular locations
		if (!searchText) {
			setOptions(commonLocations.slice(0, 8));
			return;
		}

		setLoading(true);

		// Debounce search
		searchTimeout.current = setTimeout(async () => {
			const query = searchText.toLowerCase().trim();
			
			let results: LocationData[] = [];

			// Try new Places API first if available
			if (apiMode === 'new_places') {
				try {
					results = await searchWithNewPlacesAPI(searchText);
				} catch (error) {
					// Fall back to local search
					console.log('Falling back to local search');
				}
			}

			// If no API results, use local search
			if (results.length === 0) {
				// Search through common Dubai locations
				const matchedLocations = commonLocations.filter(location => 
					location.name.toLowerCase().includes(query) ||
					location.address.toLowerCase().includes(query)
				).slice(0, 5);

				results = matchedLocations;

				// If no local matches and user has typed enough, allow custom address
				if (results.length === 0 && searchText.length >= 3) {
					results = [{
						name: searchText,
						address: searchText + ', Dubai, UAE',
						lat: 25.2048, // Default to Dubai center
						lng: 55.2708,
						types: ['custom'],
						source: 'custom'
					}];
				}
			}

			setOptions(results);
			setLoading(false);
		}, 300);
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
					source: 'custom'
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
			{apiMode === 'new_places' && (
				<Alert severity="success" sx={{ mb: 1 }}>
					<Typography variant="caption">
						🚀 Using Google Places API (New) - Real-time location data
					</Typography>
				</Alert>
			)}
			{apiMode === 'fallback' && (
				<Alert severity="info" sx={{ mb: 1 }}>
					<Typography variant="caption">
						📍 Using Dubai locations database - {commonLocations.length} locations available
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
					onChange(newValue);
				}}
				getOptionLabel={(option) => option.address || ''}
				isOptionEqualToValue={(option, value) => option.placeId === value.placeId || option.address === value.address}
				filterOptions={(x) => x} // Disable built-in filtering since we're doing custom search
				renderInput={(params) => (
					<TextField
						{...params}
						label={label}
						placeholder={placeholder}
						error={error}
						helperText={helperText}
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
							{option.source === 'places_api' && <LocationOnIcon sx={{ color: 'success.main' }} />}
							{option.source === 'local' && <LocationOnIcon sx={{ color: 'primary.main' }} />}
							{option.source === 'custom' && <LocationOnIcon sx={{ color: 'text.secondary' }} />}
						</Box>
						<Box sx={{ flex: 1 }}>
							<Typography variant="body1" sx={{ fontWeight: 500 }}>
								{option.name}
							</Typography>
							<Typography variant="caption" color="text.secondary">
								{option.address}
							</Typography>
							{option.types && option.types.length > 0 && (
								<Box sx={{ mt: 0.5 }}>
									{option.types.slice(0, 2).map((type, index) => (
										<Chip
											key={index}
											label={type.replace(/_/g, ' ')}
											size="small"
											sx={{ 
												mr: 0.5, 
												height: 16, 
												fontSize: '0.65rem',
												textTransform: 'capitalize'
											}}
										/>
									))}
									{option.source === 'places_api' && (
										<Chip
											label="Live"
											size="small"
											color="success"
											sx={{ 
												height: 16, 
												fontSize: '0.6rem'
											}}
										/>
									)}
								</Box>
							)}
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

export default LocationAutocompleteAdvanced;