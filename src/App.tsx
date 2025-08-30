import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import SignIn from './pages/SignIn';
import Dashboard from './pages/Dashboard';
import TripBuilder from './pages/TripBuilder';
import Guests from './pages/Guests';
import AssignmentBoard from './pages/AssignmentBoard';
import Templates from './pages/Templates';
import MessageComposer from './pages/MessageComposer';
import MessageMonitor from './pages/MessageMonitor';
import RepliesInbox from './pages/RepliesInbox';
import QRPass from './pages/QRPass';
import Scanner from './pages/Scanner';
import Drivers from './pages/Drivers';
import Vehicles from './pages/Vehicles';
import BookingSystem from './pages/BookingSystem';
import Notifications from './pages/Notifications';
import QuickBooking from './pages/QuickBooking';

const App: React.FC = () => {
	return (
		<Routes>
			<Route path="/signin" element={<SignIn />} />
			<Route
				path="/"
				element={
					<MainLayout>
						<Dashboard />
					</MainLayout>
				}
			/>
			<Route
				path="/trips"
				element={
					<MainLayout>
						<TripBuilder />
					</MainLayout>
				}
			/>
			<Route
				path="/guests"
				element={
					<MainLayout>
						<Guests />
					</MainLayout>
				}
			/>
			<Route
				path="/drivers"
				element={
					<MainLayout>
						<Drivers />
					</MainLayout>
				}
			/>
			<Route
				path="/vehicles"
				element={
					<MainLayout>
						<Vehicles />
					</MainLayout>
				}
			/>
			<Route
				path="/booking"
				element={
					<MainLayout>
						<BookingSystem />
					</MainLayout>
				}
			/>
			<Route
				path="/quick-booking"
				element={
					<MainLayout>
						<QuickBooking />
					</MainLayout>
				}
			/>
			<Route
				path="/notifications"
				element={
					<MainLayout>
						<Notifications />
					</MainLayout>
				}
			/>
			<Route
				path="/assign"
				element={
					<MainLayout>
						<AssignmentBoard />
					</MainLayout>
				}
			/>
			<Route
				path="/templates"
				element={
					<MainLayout>
						<Templates />
					</MainLayout>
				}
			/>
			<Route
				path="/messages"
				element={
					<MainLayout>
						<MessageComposer />
					</MainLayout>
				}
			/>
			<Route
				path="/monitor"
				element={
					<MainLayout>
						<MessageMonitor />
					</MainLayout>
				}
			/>
			<Route
				path="/inbox"
				element={
					<MainLayout>
						<RepliesInbox />
					</MainLayout>
				}
			/>
			<Route
				path="/qr"
				element={
					<MainLayout>
						<QRPass />
					</MainLayout>
				}
			/>
			<Route
				path="/scan"
				element={
					<MainLayout>
						<Scanner />
					</MainLayout>
				}
			/>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
};

export default App;


