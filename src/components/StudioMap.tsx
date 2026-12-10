import { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { BUSINESS_LISTING_STATS } from '../data/siteSettings';

interface StudioLocationState {
  lat: number;
  lng: number;
  formattedAddress: string;
  displayName: string;
}

function StudioMapInner({ address }: { address: string }) {
  const placesLibrary = useMapsLibrary('places');
  const [location, setLocation] = useState<StudioLocationState | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const lastFetchedQueryRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);

  useEffect(() => {
    if (!placesLibrary || !address) return;
    if (lastFetchedQueryRef.current === address) return;

    let cancelled = false;

    const runLookup = async () => {
      try {
        const { Place } = placesLibrary;
        const { places } = await Place.searchByText({
          textQuery: address,
          fields: ['displayName', 'formattedAddress', 'location'],
          language: 'en',
          region: 'IN',
        });

        if (cancelled) return;
        const matched = places?.[0];
        if (matched?.location) {
          setLocation({
            lat: matched.location.lat(),
            lng: matched.location.lng(),
            formattedAddress: matched.formattedAddress || address,
            displayName: 'ZSFilm Production',
          });
          setStatus('ready');
        } else {
          setStatus('error');
        }
        lastFetchedQueryRef.current = address;
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        lastFetchedQueryRef.current = address;
        setStatus('error');
      } finally {
        if (inFlightRef.current?.key === address) {
          inFlightRef.current = null;
        }
      }
    };

    if (inFlightRef.current?.key === address) {
      return;
    }

    const promise = runLookup();
    inFlightRef.current = { key: address, promise };

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, address]);

  if (status === 'loading') {
    return (
      <div className="w-full h-[340px] sm:h-[380px] md:h-[420px] bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-6 h-6 text-[var(--accent-primary)] mb-3 animate-pulse" strokeWidth={1.5} />
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          Locating Regent Park Studio on Google Maps...
        </p>
      </div>
    );
  }

  if (status === 'error' || !location) {
    return (
      <div className="w-full h-[340px] sm:h-[380px] md:h-[420px] bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-7 h-7 text-[var(--text-on-dark-muted)] mb-4" strokeWidth={1.5} />
        <p className="font-editorial text-lg font-bold uppercase tracking-tight mb-2">
          ZSFilm Production · Kolkata
        </p>
        <p className="text-sm text-[var(--text-on-dark-muted)] max-w-md mb-6">{address}</p>
        <a
          href={BUSINESS_LISTING_STATS.googleMapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
        >
          <span>Open in Google Maps</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="w-full h-[340px] sm:h-[380px] md:h-[420px] relative border border-[var(--border-subtle)]">
      <GoogleMap
        defaultCenter={{ lat: location.lat, lng: location.lng }}
        defaultZoom={16}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        <AdvancedMarker
          position={{ lat: location.lat, lng: location.lng }}
          title={location.displayName}
          onClick={() => setInfoOpen((prev) => !prev)}
        >
          <Pin background="#080808" glyphColor="#FFFFFF" borderColor="#FFFFFF" />
        </AdvancedMarker>

        {infoOpen && (
          <InfoWindow
            position={{ lat: location.lat, lng: location.lng }}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 max-w-[230px] text-[#080808]">
              <p className="font-editorial text-xs font-bold uppercase tracking-[0.12em] mb-1">
                {location.displayName}
              </p>
              <p className="text-xs text-[#444444] leading-snug mb-2">
                {location.formattedAddress}
              </p>
              <a
                href={BUSINESS_LISTING_STATS.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#080808] underline"
              >
                <span>Get Directions</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

export function StudioMap({ address }: { address: string }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="w-full h-[340px] sm:h-[380px] md:h-[420px] bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] flex flex-col items-center justify-center p-8 text-center border border-[var(--border-subtle)]">
        <MapPin className="w-7 h-7 text-[var(--text-on-dark-muted)] mb-4" strokeWidth={1.5} />
        <p className="font-editorial text-lg font-bold uppercase tracking-tight mb-2">
          ZSFilm Production Studio
        </p>
        <p className="text-sm text-[var(--text-on-dark-muted)] max-w-md mb-6">{address}</p>
        <a
          href={BUSINESS_LISTING_STATS.googleMapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
        >
          <span>Get Directions on Google Maps</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en" region="IN">
      <StudioMapInner address={address} />
    </APIProvider>
  );
}
