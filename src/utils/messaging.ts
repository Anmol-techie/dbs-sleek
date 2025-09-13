// WhatsApp and SMS messaging utilities for Dubai operations
import { apiClient } from '../api/client';

export const formatPhoneForWhatsApp = (phone: string): string => {
	// Remove all non-numeric characters
	const cleaned = phone.replace(/\D/g, '');
	
	// If it starts with 971, keep as is
	if (cleaned.startsWith('971')) {
		return cleaned;
	}
	
	// If it starts with 0, replace with 971
	if (cleaned.startsWith('0')) {
		return '971' + cleaned.substring(1);
	}
	
	// If it starts with UAE mobile prefixes (50, 52, 54, 55, 56, 58), add 971
	if (/^(50|52|54|55|56|58)/.test(cleaned) && cleaned.length === 9) {
		return '971' + cleaned;
	}
	
	return cleaned;
};

export const sendWhatsAppMessage = async (phone: string, message: string, guestId?: string, driverId?: string): Promise<void> => {
	const formattedPhone = formatPhoneForWhatsApp(phone);
	const encodedMessage = encodeURIComponent(message);
	const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
	
	// Save message to database
	try {
		await apiClient.messages.create({
			content: message,
			type: 'whatsapp',
			status: 'sent',
			guestId: guestId || null,
			driverId: driverId || null,
			phone: formattedPhone,
			createdAt: new Date().toISOString()
		});
	} catch (error) {
		console.error('Failed to save WhatsApp message to database:', error);
	}
	
	// Open WhatsApp in a new window/tab
	window.open(whatsappUrl, '_blank');
};

export const sendSMSMessage = async (phone: string, message: string, guestId?: string, driverId?: string): Promise<void> => {
	const formattedPhone = formatPhoneForWhatsApp(phone);
	const encodedMessage = encodeURIComponent(message);
	
	// Save message to database
	try {
		await apiClient.messages.create({
			content: message,
			type: 'sms',
			status: 'sent',
			guestId: guestId || null,
			driverId: driverId || null,
			phone: formattedPhone,
			createdAt: new Date().toISOString()
		});
	} catch (error) {
		console.error('Failed to save SMS message to database:', error);
	}
	
	// Try to use the SMS protocol first (works on mobile devices)
	const smsUrl = `sms:+${formattedPhone}?body=${encodedMessage}`;
	
	// For mobile devices, try to open the SMS app
	if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
		window.location.href = smsUrl;
	} else {
		// For desktop, show a fallback dialog
		const fallbackMessage = `SMS not available on desktop. Please manually send this message to +${formattedPhone}:\n\n${message}`;
		alert(fallbackMessage);
	}
};

export const getMessageTemplates = () => ({
	tripConfirmation: (data: {
		guestName: string;
		tripName: string;
		date: string;
		time: string;
		pickup: string;
		destination: string;
		busNumber: string;
		busType: string;
		driverName: string;
	}) => `Hi ${data.guestName}! 🚌

Your trip "${data.tripName}" is confirmed!

📅 Date: ${data.date}
🕕 Departure: ${data.time}
🚏 Pickup: ${data.pickup}
🎯 Destination: ${data.destination}
🚌 Bus: #${data.busNumber} (${data.busType})
👨‍✈️ Driver: ${data.driverName}

Please be ready 15 minutes before departure time. Show this message to board the bus.

Thank you! 🙏`,

	driverAssignment: (data: {
		tripName: string;
		date: string;
		time: string;
		passengerName: string;
		passengerPhone: string;
		pickup: string;
		destination: string;
		busNumber: string;
	}) => `New Assignment! 🚌

Trip: ${data.tripName}
Date: ${data.date}
Departure: ${data.time}

👤 Passenger: ${data.passengerName} (${data.passengerPhone})
🚏 Pickup: ${data.pickup}
🎯 Destination: ${data.destination}
🚌 Vehicle: Bus #${data.busNumber}

Please arrive at pickup location 30 minutes early.

Safe travels! 🛣️`,

	tripReminder: (data: {
		guestName: string;
		tripName: string;
		time: string;
		pickup: string;
		busNumber: string;
	}) => `🔔 Trip Reminder

Hi ${data.guestName}!

Your trip "${data.tripName}" departs in 1 hour at ${data.time}.

📍 Pickup: ${data.pickup}
🚌 Bus: #${data.busNumber}

Please be ready 15 minutes before departure.

Safe travels! 🛣️`,

	tripCancellation: (data: {
		guestName: string;
		tripName: string;
		date: string;
		reason?: string;
	}) => `❌ Trip Cancelled

Hi ${data.guestName},

Unfortunately, your trip "${data.tripName}" scheduled for ${data.date} has been cancelled.

${data.reason ? `Reason: ${data.reason}` : ''}

We apologize for the inconvenience. Please contact us for rebooking or refund.

Thank you for your understanding.`,
});

export const validateUAEPhoneNumber = (phone: string): boolean => {
	const cleaned = phone.replace(/\D/g, '');
	
	// UAE numbers should be 12 digits total (971 + 9 digits)
	// or 9 digits starting with mobile prefixes
	if (cleaned.startsWith('971') && cleaned.length === 12) {
		const mobile = cleaned.substring(3);
		return /^(50|52|54|55|56|58)/.test(mobile);
	}
	
	if (cleaned.length === 9 && /^(50|52|54|55|56|58)/.test(cleaned)) {
		return true;
	}
	
	return false;
};

export const formatDisplayPhone = (phone: string): string => {
	const cleaned = phone.replace(/\D/g, '');
	
	if (cleaned.startsWith('971') && cleaned.length === 12) {
		const mobile = cleaned.substring(3);
		return `+971 ${mobile.substring(0, 2)} ${mobile.substring(2, 5)} ${mobile.substring(5)}`;
	}
	
	if (cleaned.length === 9) {
		return `+971 ${cleaned.substring(0, 2)} ${cleaned.substring(2, 5)} ${cleaned.substring(5)}`;
	}
	
	return phone;
};