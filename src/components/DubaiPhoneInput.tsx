import React from 'react';
import { TextField, InputAdornment, Box, Typography } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';

interface DubaiPhoneInputProps {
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

const DubaiPhoneInput: React.FC<DubaiPhoneInputProps> = ({
	value,
	onChange,
	label = "Phone Number",
	placeholder = "50 123 4567",
	error = false,
	helperText,
	required = false,
	disabled = false,
	fullWidth = false
}) => {
	const formatPhone = (input: string) => {
		const numbers = input.replace(/\D/g, '');
		
		if (numbers.startsWith('971')) {
			const phoneNumber = numbers.substring(3);
			if (phoneNumber.length <= 2) return `+971 ${phoneNumber}`;
			if (phoneNumber.length <= 5) return `+971 ${phoneNumber.slice(0, 2)} ${phoneNumber.slice(2)}`;
			return `+971 ${phoneNumber.slice(0, 2)} ${phoneNumber.slice(2, 5)} ${phoneNumber.slice(5, 9)}`;
		}
		
		if (numbers.length <= 2) return `+971 ${numbers}`;
		if (numbers.length <= 5) return `+971 ${numbers.slice(0, 2)} ${numbers.slice(2)}`;
		return `+971 ${numbers.slice(0, 2)} ${numbers.slice(2, 5)} ${numbers.slice(5, 9)}`;
	};

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const input = event.target.value;
		
		if (input.startsWith('+971 ') || input === '+971' || input === '') {
			const formatted = formatPhone(input);
			onChange(formatted);
		} else if (/^\d/.test(input)) {
			const formatted = formatPhone(input);
			onChange(formatted);
		}
	};

	const validatePhone = (phone: string) => {
		const numbers = phone.replace(/\D/g, '');
		return numbers.length >= 12 && numbers.startsWith('971');
	};

	const isValid = validatePhone(value);
	const showError = error || (value && !isValid && value !== '+971 ');

	return (
		<TextField
			fullWidth={fullWidth}
			label={label}
			value={value}
			onChange={handleChange}
			placeholder={`+971 ${placeholder}`}
			required={required}
			disabled={disabled}
			error={showError}
			helperText={
				showError 
					? "Please enter a valid UAE phone number (e.g., +971 50 123 4567)"
					: helperText || "Format: +971 XX XXX XXXX"
			}
			InputProps={{
				startAdornment: (
					<InputAdornment position="start">
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
							<PhoneIcon color={showError ? 'error' : 'action'} />
							<Box sx={{ 
								background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
								color: 'white',
								px: 1,
								py: 0.5,
								borderRadius: 1,
								fontSize: '0.75rem',
								fontWeight: 600
							}}>
								🇦🇪 UAE
							</Box>
						</Box>
					</InputAdornment>
				),
			}}
		/>
	);
};

export default DubaiPhoneInput;