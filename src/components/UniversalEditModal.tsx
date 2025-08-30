import React from 'react';
import { 
	Dialog, DialogTitle, DialogContent, DialogActions, Button, 
	Typography, Box, Stack, TextField, MenuItem, Alert, IconButton,
	Switch, FormControlLabel
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import DubaiPhoneInput from './DubaiPhoneInput';
import DubaiCarInput from './DubaiCarInput';

export interface EditField {
	key: string;
	label: string;
	type: 'text' | 'phone' | 'car' | 'select' | 'number' | 'date' | 'time' | 'switch' | 'textarea';
	value: any;
	options?: { value: string; label: string }[];
	placeholder?: string;
	required?: boolean;
	disabled?: boolean;
	helperText?: string;
	minRows?: number;
	fullWidth?: boolean;
}

interface UniversalEditModalProps {
	open: boolean;
	onClose: () => void;
	onSave: (data: Record<string, any>) => void;
	title: string;
	subtitle?: string;
	fields: EditField[];
	data: Record<string, any>;
	loading?: boolean;
	icon?: React.ReactNode;
	color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
}

const UniversalEditModal: React.FC<UniversalEditModalProps> = ({
	open,
	onClose,
	onSave,
	title,
	subtitle,
	fields,
	data,
	loading = false,
	icon = <EditIcon />,
	color = 'primary'
}) => {
	const [formData, setFormData] = React.useState<Record<string, any>>(data);

	React.useEffect(() => {
		setFormData(data);
	}, [data]);

	const handleChange = (key: string, value: any) => {
		setFormData(prev => ({ ...prev, [key]: value }));
	};

	const handleSave = () => {
		onSave(formData);
	};

	const renderField = (field: EditField) => {
		const commonProps = {
			fullWidth: field.fullWidth !== false,
			label: field.label,
			value: formData[field.key] || '',
			disabled: field.disabled || loading,
			placeholder: field.placeholder,
			helperText: field.helperText,
			required: field.required,
		};

		switch (field.type) {
			case 'phone':
				return (
					<DubaiPhoneInput
						{...commonProps}
						value={formData[field.key] || ''}
						onChange={(value) => handleChange(field.key, value)}
					/>
				);

			case 'car':
				return (
					<DubaiCarInput
						{...commonProps}
						value={formData[field.key] || ''}
						onChange={(value) => handleChange(field.key, value)}
					/>
				);

			case 'select':
				return (
					<TextField
						{...commonProps}
						select
						onChange={(e) => handleChange(field.key, e.target.value)}
					>
						{field.options?.map((option) => (
							<MenuItem key={option.value} value={option.value}>
								{option.label}
							</MenuItem>
						))}
					</TextField>
				);

			case 'number':
				return (
					<TextField
						{...commonProps}
						type="number"
						onChange={(e) => handleChange(field.key, Number(e.target.value))}
					/>
				);

			case 'date':
				return (
					<TextField
						{...commonProps}
						type="date"
						InputLabelProps={{ shrink: true }}
						onChange={(e) => handleChange(field.key, e.target.value)}
					/>
				);

			case 'time':
				return (
					<TextField
						{...commonProps}
						type="time"
						InputLabelProps={{ shrink: true }}
						onChange={(e) => handleChange(field.key, e.target.value)}
					/>
				);

			case 'switch':
				return (
					<FormControlLabel
						control={
							<Switch
								checked={Boolean(formData[field.key])}
								onChange={(e) => handleChange(field.key, e.target.checked)}
								disabled={field.disabled || loading}
							/>
						}
						label={field.label}
					/>
				);

			case 'textarea':
				return (
					<TextField
						{...commonProps}
						multiline
						minRows={field.minRows || 3}
						onChange={(e) => handleChange(field.key, e.target.value)}
					/>
				);

			case 'text':
			default:
				return (
					<TextField
						{...commonProps}
						onChange={(e) => handleChange(field.key, e.target.value)}
					/>
				);
		}
	};

	const getGradientColor = () => {
		switch (color) {
			case 'success': return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
			case 'warning': return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
			case 'error': return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
			case 'secondary': return 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)';
			default: return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
		}
	};

	const isFormValid = () => {
		return fields
			.filter(field => field.required)
			.every(field => formData[field.key] && String(formData[field.key]).trim());
	};

	return (
		<Dialog 
			open={open} 
			onClose={onClose} 
			maxWidth="md" 
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: 3,
					background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
				}
			}}
		>
			<DialogTitle sx={{ 
				background: getGradientColor(),
				color: 'white',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				py: 3
			}}>
				<Stack direction="row" spacing={2} alignItems="center">
					{icon}
					<Box>
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							{title}
						</Typography>
						{subtitle && (
							<Typography variant="body2" sx={{ opacity: 0.9 }}>
								{subtitle}
							</Typography>
						)}
					</Box>
				</Stack>
				<IconButton onClick={onClose} sx={{ color: 'white' }}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 4 }}>
				<Alert severity="info" sx={{ mb: 3 }}>
					<Typography variant="body2">
						✏️ <strong>Edit anytime!</strong> Changes are saved instantly and synchronized across the entire application.
					</Typography>
				</Alert>

				<Stack spacing={3}>
					{fields.map((field, index) => {
						// Check if this field should be in a row with the next field
						const nextField = fields[index + 1];
						const shouldGroup = field.fullWidth === false || 
							(nextField && nextField.fullWidth === false && 
							 field.type !== 'textarea' && nextField.type !== 'textarea');

						if (shouldGroup && nextField && nextField.fullWidth === false) {
							// Render two fields in a row
							const currentField = field;
							const nextFieldElement = nextField;
							
							// Skip the next field in the main loop
							fields.splice(index + 1, 1);

							return (
								<Stack key={`group-${index}`} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<Box sx={{ flex: 1 }}>
										{renderField(currentField)}
									</Box>
									<Box sx={{ flex: 1 }}>
										{renderField(nextFieldElement)}
									</Box>
								</Stack>
							);
						}

						return (
							<Box key={field.key}>
								{renderField(field)}
							</Box>
						);
					})}
				</Stack>
			</DialogContent>

			<DialogActions sx={{ p: 4, gap: 2 }}>
				<Button 
					onClick={onClose}
					disabled={loading}
					size="large"
				>
					Cancel
				</Button>
				<Button 
					variant="contained" 
					onClick={handleSave}
					startIcon={<SaveIcon />}
					disabled={!isFormValid() || loading}
					size="large"
					sx={{
						background: getGradientColor(),
						minWidth: 140,
						'&:hover': {
							opacity: 0.9,
						}
					}}
				>
					{loading ? 'Saving...' : 'Save Changes'}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default UniversalEditModal;