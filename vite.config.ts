import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		port: 5177,
		host: '0.0.0.0',
		open: false,
		strictPort: true,
		https: false,
		cors: true,
		watch: {
			usePolling: true // For Docker compatibility
		}
	},
	preview: {
		port: 5177,
		host: '0.0.0.0'
	}
});



