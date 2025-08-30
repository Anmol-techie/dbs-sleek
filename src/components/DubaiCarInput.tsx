import React from 'react';
import { TextField, InputAdornment, Box, MenuItem } from '@mui/material';
import DriveEtaIcon from '@mui/icons-material/DriveEta';

interface DubaiCarInputProps {
	value: string;
	onChange: (value: string) => void;
	label?: string;
	placeholder?: string;
	error?: boolean;
	helperText?: string;
	required?: boolean;
	disabled?: boolean;
	fullWidth?: boolean;
}

const DUBAI_PLATE_CODES = [
	{ code: 'A', name: 'Dubai - A' },
	{ code: 'B', name: 'Dubai - B' },
	{ code: 'C', name: 'Dubai - C' },
	{ code: 'D', name: 'Dubai - D' },
	{ code: 'E', name: 'Dubai - E' },
	{ code: 'F', name: 'Dubai - F' },
	{ code: 'G', name: 'Dubai - G' },
	{ code: 'H', name: 'Dubai - H' },
	{ code: 'I', name: 'Dubai - I' },
	{ code: 'J', name: 'Dubai - J' },
	{ code: 'K', name: 'Dubai - K' },
	{ code: 'L', name: 'Dubai - L' },
	{ code: 'M', name: 'Dubai - M' },
	{ code: 'N', name: 'Dubai - N' },
	{ code: 'O', name: 'Dubai - O' },
	{ code: 'P', name: 'Dubai - P' },
	{ code: 'Q', name: 'Dubai - Q' },
	{ code: 'R', name: 'Dubai - R' },
	{ code: 'S', name: 'Dubai - S' },
	{ code: 'T', name: 'Dubai - T' },
	{ code: 'U', name: 'Dubai - U' },
	{ code: 'V', name: 'Dubai - V' },
	{ code: 'W', name: 'Dubai - W' },
	{ code: 'X', name: 'Dubai - X' },
	{ code: 'Y', name: 'Dubai - Y' },
	{ code: 'Z', name: 'Dubai - Z' },
];

const DubaiCarInput: React.FC<DubaiCarInputProps> = ({
	value,
	onChange,
	label = "Car Number",
	placeholder = "12345",
	error = false,
	helperText,
	required = false,
	disabled = false,
	fullWidth = false
}) => {
	const [plateCode, setPlateCode] = React.useState('A');
	const [plateNumber, setPlateNumber] = React.useState('');

	React.useEffect(() => {
		if (value && value.includes(' ')) {
			const [code, number] = value.split(' ');
			if (code && number) {
				setPlateCode(code);
				setPlateNumber(number);
			}
		}
	}, []);

	const handleNumberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const input = event.target.value.replace(/\D/g, '');
		if (input.length <= 5) {
			setPlateNumber(input);
			onChange(`${plateCode} ${input}`);
		}
	};

	const handleCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const code = event.target.value;
		setPlateCode(code);
		onChange(`${code} ${plateNumber}`);
	};

	const validatePlate = () => {
		return plateNumber.length >= 1 && plateNumber.length <= 5;
	};

	const isValid = validatePlate();
	const showError = error || (!isValid && plateNumber.length > 0);

	return (
		<Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
			<TextField
				select
				label="Plate Code"
				value={plateCode}
				onChange={handleCodeChange}
				disabled={disabled}
				sx={{ minWidth: { xs: '100%', sm: 120 }, flex: { xs: '1 1 100%', sm: '0 0 auto' } }}
				InputProps={{
					startAdornment: (
						<InputAdornment position="start">
							<Box sx={{ 
								background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
								color: 'white',
								px: 0.5,
								py: 0.25,
								borderRadius: 0.5,
								fontSize: '0.7rem',
								fontWeight: 600
							}}>
								🇦🇪
							</Box>
						</InputAdornment>
					),
				}}
			>
				{DUBAI_PLATE_CODES.map((plate) => (
					<MenuItem key={plate.code} value={plate.code}>
						{plate.code}
					</MenuItem>
				))}
			</TextField>
			
			<TextField
				fullWidth={fullWidth}
				label={label}
				value={plateNumber}
				onChange={handleNumberChange}
				placeholder={placeholder}
				required={required}
				disabled={disabled}
				error={showError}
				helperText={
					showError 
						? "Enter 1-5 digits for the car number"
						: helperText || `Dubai format: ${plateCode} ${placeholder}`
				}
				InputProps={{
					startAdornment: (
						<InputAdornment position="start">
							<DriveEtaIcon color={showError ? 'error' : 'action'} />
						</InputAdornment>
					),
				}}
				inputProps={{
					maxLength: 5,
					style: { fontSize: '1.2rem', fontWeight: 600 }
				}}
			/>
		</Box>
	);
};

export default DubaiCarInput;