import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		port: 5173,
		host: '0.0.0.0',
		open: true,
		allowedHosts: ['00ad125499b4.ngrok-free.app'],
		https: false,
		cors: true,
		// Removed restrictive CORS headers that block Google Maps API
	},
});



