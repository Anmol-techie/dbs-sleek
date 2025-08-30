import { createTheme } from '@mui/material/styles';

const theme = createTheme({
	breakpoints: {
		values: {
			xs: 0,
			sm: 600,
			md: 768,
			lg: 1024,
			xl: 1280,
		},
	},
	palette: {
		mode: 'light',
		primary: {
			main: '#667eea',
			light: '#8fa5f3',
			dark: '#4659d7',
			contrastText: '#ffffff',
		},
		secondary: {
			main: '#764ba2',
			light: '#9768c7',
			dark: '#5a3a7c',
			contrastText: '#ffffff',
		},
		background: {
			default: '#f8fafc',
			paper: '#ffffff',
		},
		success: {
			main: '#10b981',
			light: '#34d399',
			dark: '#059669',
		},
		warning: {
			main: '#f59e0b',
			light: '#fbbf24',
			dark: '#d97706',
		},
		error: {
			main: '#ef4444',
			light: '#f87171',
			dark: '#dc2626',
		},
		info: {
			main: '#3b82f6',
			light: '#60a5fa',
			dark: '#2563eb',
		},
		text: {
			primary: '#1f2937',
			secondary: '#6b7280',
		},
	},
	typography: {
		fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
		h1: {
			fontWeight: 700,
			fontSize: '2.5rem',
		},
		h2: {
			fontWeight: 700,
			fontSize: '2rem',
		},
		h3: {
			fontWeight: 600,
			fontSize: '1.75rem',
		},
		h4: {
			fontWeight: 600,
			fontSize: '1.5rem',
		},
		h5: {
			fontWeight: 600,
			fontSize: '1.25rem',
		},
		h6: {
			fontWeight: 600,
			fontSize: '1.125rem',
		},
		button: {
			textTransform: 'none',
			fontWeight: 500,
		},
	},
	shape: {
		borderRadius: 12,
	},
	components: {
		MuiCard: {
			styleOverrides: {
				root: {
					boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
					border: '1px solid #e5e7eb',
					transition: 'all 0.2s ease-in-out',
					'&:hover': {
						boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
						transform: 'translateY(-1px)',
					},
				},
			},
		},
		MuiButton: {
			styleOverrides: {
				root: {
					borderRadius: 8,
					padding: '12px 20px',
					minHeight: 44,
					transition: 'all 0.2s ease-in-out',
					fontSize: '1rem',
					'&:hover': {
						transform: 'translateY(-1px)',
						boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
					},
					'@media (max-width: 768px)': {
						padding: '14px 24px',
						minHeight: 48,
						fontSize: '1.1rem',
					},
				},
				contained: {
					boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
				},
			},
		},
		MuiChip: {
			styleOverrides: {
				root: {
					borderRadius: 6,
					fontWeight: 500,
				},
			},
		},
		MuiTextField: {
			styleOverrides: {
				root: {
					'& .MuiOutlinedInput-root': {
						borderRadius: 8,
						minHeight: 44,
						fontSize: '1rem',
						transition: 'all 0.2s ease-in-out',
						'&:hover': {
							'& .MuiOutlinedInput-notchedOutline': {
								borderColor: '#667eea',
							},
						},
						'&.Mui-focused': {
							'& .MuiOutlinedInput-notchedOutline': {
								borderWidth: 2,
								borderColor: '#667eea',
							},
						},
						'@media (max-width: 768px)': {
							minHeight: 48,
							fontSize: '1.1rem',
						},
					},
					'& .MuiInputLabel-root': {
						'@media (max-width: 768px)': {
							fontSize: '1.1rem',
						},
					},
				},
			},
		},
		MuiAppBar: {
			styleOverrides: {
				root: {
					backgroundColor: 'rgba(255, 255, 255, 0.95)',
					backdropFilter: 'blur(10px)',
					borderBottom: '1px solid #e5e7eb',
					boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
				},
			},
		},
		MuiDataGrid: {
			styleOverrides: {
				root: {
					border: 'none',
					borderRadius: 12,
					'& .MuiDataGrid-columnHeader': {
						backgroundColor: '#f9fafb',
						fontWeight: 600,
					},
					'& .MuiDataGrid-row': {
						'&:hover': {
							backgroundColor: '#f3f4f6',
						},
					},
				},
			},
		},
	},
});

export default theme;




