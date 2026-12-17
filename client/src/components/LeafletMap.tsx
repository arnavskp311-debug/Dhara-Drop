import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Spring, Report } from '../types';
import { Layers } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface LeafletMapProps {
  springs?: Spring[];
  reports?: Report[];
  selectedSpring?: Spring | null;
  onSelectSpring?: (spring: Spring) => void;
  // Manual Coordinate Picker Mode
  pickerMode?: boolean;
  pickerLat?: number;
  pickerLng?: number;
  onPickCoordinates?: (lat: number, lng: number) => void;
  height?: string;
  zoom?: number;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  springs = [],
  selectedSpring,
  onSelectSpring,
  pickerMode = false,
  pickerLat,
  pickerLng,
  onPickCoordinates,
  height = '500px',
  zoom = 8
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  const { language } = useLanguage();
  const isHi = language === 'hi';
  const [satelliteMode, setSatelliteMode] = useState(false);
  const onPickCoordinatesRef = useRef(onPickCoordinates);

  useEffect(() => {
    onPickCoordinatesRef.current = onPickCoordinates;
  }, [onPickCoordinates]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Uttarakhand Himalayas (between Garhwal & Kumaon)
    const uttarakhandCenter: L.LatLngExpression = [30.0668, 79.0193];

    const map = L.map(mapContainerRef.current, {
      center: uttarakhandCenter,
      zoom: zoom || 8,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    // Street layer with OpenStreetMap (100% Free, Zero API Key required)
    const streetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Dhara-Drop',
      maxZoom: 19,
    });

    streetLayer.addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Immediately schedule size recalculations so container is never blank or gray
    const invalidate = () => {
      try {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      } catch {
        // ignore
      }
    };
    setTimeout(invalidate, 100);
    setTimeout(invalidate, 400);
    setTimeout(invalidate, 1000);

    const resizeObserver = new ResizeObserver(() => {
      invalidate();
    });
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    // Handle map clicks in picker mode
    map.on('click', (e: L.LeafletMouseEvent) => {
      onPickCoordinatesRef.current?.(e.latlng.lat, e.latlng.lng);
    });

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Tile switch (Street vs Satellite Terrain)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    if (satelliteMode) {
      // ESRI World Imagery
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
        maxZoom: 18
      }).addTo(map);
    } else {
      // Standard OpenStreetMap (100% Free, Zero API Key Required)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Dhara-Drop',
        maxZoom: 19
      }).addTo(map);
    }
  }, [satelliteMode]);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const markersGroup = markersLayerRef.current;
    markersGroup.clearLayers();

    // 1. In manual coordinate picker mode
    if (pickerMode && pickerLat && pickerLng) {
      if (pickerMarkerRef.current) {
        markersGroup.removeLayer(pickerMarkerRef.current);
      }

      const pickerIcon = L.divIcon({
        className: 'custom-picker-pin',
        html: `
          <div style="background-color: #0284c7; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); animation: bounce 1s infinite alternate;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const marker = L.marker([pickerLat, pickerLng], { icon: pickerIcon, draggable: true });
      marker.on('dragend', (e) => {
        const target = e.target;
        const pos = target.getLatLng();
        if (onPickCoordinates) {
          onPickCoordinates(pos.lat, pos.lng);
        }
      });
      marker.addTo(markersGroup);
      pickerMarkerRef.current = marker;
      return;
    }

    // 2. Display Spring Markers
    springs.forEach((spring) => {
      if (!spring.latitude || !spring.longitude) return;

      const color = spring.markerColor || 'grey';
      let pinHex = '#64748b'; // grey
      if (color === 'green') pinHex = '#16a34a';
      else if (color === 'yellow') pinHex = '#ca8a04';
      else if (color === 'red') pinHex = '#dc2626';

      const customIcon = L.divIcon({
        className: 'custom-marker-pin',
        html: `
          <div style="background-color: ${pinHex}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 2.5px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.35);">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      const marker = L.marker([spring.latitude, spring.longitude], { icon: customIcon });

      // Rich popup content matching section 5 specification
      const flowText = isHi
        ? (spring.latest_flow_status === 'Normal' ? 'सामान्य' : spring.latest_flow_status === 'Trickling' ? 'कम बहाव' : spring.latest_flow_status === 'Completely Dried' ? 'सूखा' : 'डेटा नहीं')
        : (spring.latest_flow_status || 'No data');

      const reviewText = isHi
        ? (spring.latest_review_status === 'Verified' ? 'सत्यापित' : spring.latest_review_status === 'Awaiting Verification' ? 'सत्यापन प्रतीक्षित' : 'अपुष्ट')
        : (spring.latest_review_status || 'Unverified');

      const popupHtml = `
        <div style="font-family: Inter, system-ui, sans-serif; font-size: 12px; min-width: 240px; color: #1e293b;">
          <div style="font-weight: 700; font-size: 14px; color: #0f172a; margin-bottom: 2px;">
            ${spring.name}
          </div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 8px;">
            📍 ${spring.village}, ${spring.district} • ${spring.source_type}
          </div>

          <div style="display: flex; gap: 6px; margin-bottom: 8px;">
            <span style="background-color: ${pinHex}20; color: ${pinHex}; font-weight: 700; font-size: 10px; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;">
              ${isHi ? 'प्रवाह' : 'Flow'}: ${flowText}
            </span>
            <span style="background-color: #f1f5f9; color: #475569; font-weight: 600; font-size: 10px; padding: 2px 6px; border-radius: 4px;">
              ${reviewText}
            </span>
          </div>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 8px; font-size: 11px; margin-bottom: 8px;">
            <div style="color: #64748b; font-size: 10px; text-transform: uppercase; font-weight: 600;">${isHi ? 'स्थिति कारण' : 'Status Rationale'}</div>
            <div style="color: #334155; line-height: 1.3;">${spring.markerReason || (isHi ? 'अभिलेख में दर्ज प्रेक्षण' : 'Observation on record')}</div>
          </div>

          <div style="font-size: 10px; color: #94a3b8; display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span>${isHi ? 'प्रेक्षण' : 'Obs'}: ${spring.latest_observation_timestamp ? new Date(spring.latest_observation_timestamp).toLocaleDateString() : 'N/A'}</span>
            <span>${spring.daysSinceLastObservation !== null && spring.daysSinceLastObservation !== undefined ? (isHi ? `${spring.daysSinceLastObservation} दिन पहले` : `${spring.daysSinceLastObservation}d ago`) : ''}</span>
          </div>

          <div style="font-size: 10px; color: #64748b; margin-bottom: 8px;">
            ${isHi ? 'निर्देशांक गोपनीयता:' : 'Coordinate privacy:'} <span style="font-weight: 600;">${isHi ? 'सार्वजनिक अनुमानित (~1.1 किमी)' : 'Public Approximate (~1.1km)'}</span>
          </div>

          <button id="view-spring-${spring.id}" style="width: 100%; background: #0284c7; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-weight: 600; font-size: 11px; cursor: pointer; text-align: center;">
            ${isHi ? 'पूर्ण विवरण व इतिहास देखें →' : 'View Spring Details & History →'}
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`view-spring-${spring.id}`);
        if (btn) {
          btn.onclick = () => {
            if (onSelectSpring) onSelectSpring(spring);
          };
        }
      });

      marker.addTo(markersGroup);
    });

  }, [springs, pickerMode, pickerLat, pickerLng, onSelectSpring, onPickCoordinates]);

  // Handle Map Pan if selectedSpring changes
  useEffect(() => {
    if (selectedSpring && mapInstanceRef.current && selectedSpring.latitude && selectedSpring.longitude) {
      mapInstanceRef.current.flyTo([selectedSpring.latitude, selectedSpring.longitude], 12, { duration: 1.2 });
    }
  }, [selectedSpring]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm" style={{ height }}>
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Map Layer Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end space-y-1 bg-white/95 backdrop-blur-md p-1.5 rounded-xl shadow-md border border-slate-200 text-xs">
        <button
          onClick={() => setSatelliteMode(!satelliteMode)}
          className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1.5 font-medium transition ${
            satelliteMode ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-100'
          }`}
          title="Toggle Satellite / Terrain Imagery"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{satelliteMode ? (isHi ? 'उपग्रह (Satellite)' : 'Satellite') : (isHi ? 'मानचित्र (Street)' : 'Street')}</span>
        </button>
        <span className="text-[9px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-200">
          {isHi ? 'ओपन जीआईएस (मुक्त मानचित्र)' : 'Open GIS (No API Key Required)'}
        </span>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-md p-2.5 rounded-xl shadow-md border border-slate-200 text-[11px] max-w-xs hidden sm:block">
        <div className="font-bold text-slate-800 mb-1.5 text-xs">
          {isHi ? 'जल स्रोत स्वास्थ्य स्थिति' : 'Spring Health Status'}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-600 flex-shrink-0" />
            <span className="text-slate-700">{isHi ? 'सत्यापित सामान्य' : 'Verified Normal'}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 flex-shrink-0" />
            <span className="text-slate-700">{isHi ? 'कम बहाव / समीक्षा' : 'Trickle / Review'}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-red-600 flex-shrink-0" />
            <span className="text-slate-700">{isHi ? 'सूखा स्रोत / संकट' : 'Dried / Urgent'}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-slate-500 flex-shrink-0" />
            <span className="text-slate-700">{isHi ? 'पुराना / अज्ञात' : 'Stale / Unknown'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
