# Google Places API Migration Guide

## Current Status ✅
The application currently works with a **fallback solution** using local Dubai locations database. No API calls are made, eliminating CORS/COEP issues.

## Migration to New Places API (Optional Enhancement)

### Step 1: Enable Places API (New) in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/library)
2. Select your project (ID: `318260595967`)
3. Search for "Places API (New)"
4. Click **Enable** 
5. **Important**: This is different from the old "Places API"

### Step 2: Update Google Maps Script Loading

Replace the current script loading in `src/utils/googleMaps.ts`:

```typescript
// OLD WAY (current)
const script = document.createElement('script');
script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry,places&callback=initMap`;

// NEW WAY (recommended)
const script = document.createElement('script');
script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&loading=async&callback=initMap`;

// Then in your code:
const { Place } = await google.maps.importLibrary("places");
```

### Step 3: Fix CORS/COEP Headers (Server Configuration)

Add these headers to your server response:

```nginx
# For Nginx
add_header Cross-Origin-Resource-Policy "cross-origin";
add_header Cross-Origin-Embedder-Policy "require-corp";

# For development (Vite)
# Add to vite.config.ts:
export default defineConfig({
  server: {
    headers: {
      'Cross-Origin-Resource-Policy': 'cross-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  }
})
```

### Step 4: Use Advanced Component

Replace `LocationAutocomplete` with `LocationAutocompleteAdvanced`:

```typescript
// In QuickBooking.tsx
import LocationAutocompleteAdvanced from '../components/LocationAutocompleteAdvanced';

// Replace:
<LocationAutocomplete ... />

// With:
<LocationAutocompleteAdvanced ... />
```

### Step 5: Verify Migration

The advanced component will automatically:
- ✅ Try to use New Places API if available
- ✅ Show green "Real-time data" indicator
- ✅ Fall back to local database if API fails
- ✅ Display blue "Local database" indicator for fallback

## Current Working Solution 🚀

**No migration needed!** The current implementation works perfectly:

### Features:
- **20+ Popular Dubai Locations**: Dubai Mall, Burj Khalifa, Marina, etc.
- **Instant Search**: Type "mall" → see all Dubai malls
- **Custom Addresses**: Enter any location not in database
- **GPS Location**: Current position via device GPS
- **No API Restrictions**: No CORS, rate limits, or API costs

### User Experience:
```
Type "dubai" → Shows Dubai Mall, Dubai Marina, etc.
Type "mall" → Shows Mall of Emirates, Dubai Hills Mall, etc.
Type "marina" → Shows Dubai Marina locations
Type "custom address" → Allows any location entry
```

## Troubleshooting

### If you see CORS errors:
1. Check server headers (see Step 3)
2. Ensure Places API (New) is enabled
3. Wait 5-10 minutes for changes to propagate

### If Places API returns 403:
1. Verify API key has Places API (New) enabled
2. Check billing is enabled in Google Cloud
3. Verify domain restrictions in API key settings

### Browser compatibility:
- New Places API requires modern browsers
- Fallback works in all browsers
- Component automatically detects and switches

## Cost Comparison

| Solution | Cost | Requests/Month | Features |
|----------|------|----------------|----------|
| **Current (Local DB)** | $0 | Unlimited | 20+ locations, custom entry |
| **New Places API** | ~$17/1000 | API limits | Real-time global data |

## Recommendation

**Keep current solution** unless you need:
- Real-time place data updates
- Global location coverage beyond Dubai
- Place photos and reviews
- Business hours and contact info

The local database solution provides excellent UX with zero costs and no API dependencies.