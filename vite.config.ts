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
		headers: {
			// Use credentialless to avoid CORP requirement on third-party resources like Google Maps
			'Cross-Origin-Embedder-Policy': 'credentialless',
			'Cross-Origin-Opener-Policy': 'same-origin',
			// Allow cross-origin resources; this is safer with COEP: credentialless
			'Cross-Origin-Resource-Policy': 'cross-origin',
		},
	},
	build: {
		outDir: 'dist',
		sourcemap: false,
	},
	define: {
		'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
	},
});



