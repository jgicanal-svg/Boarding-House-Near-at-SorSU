import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, AlertTriangle } from 'lucide-react';
import {
  SSU_BULAN_CAMPUS,
  ensureInlandBulanCoordinate,
  isCoordinateInWaterOrOcean
} from '../utils/bulanLocations';

interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  address: string;
  onChange: (lat: number, lng: number) => void;
}

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
  latitude,
  longitude,
  address,
  onChange
}) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [waterNotice, setWaterNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const initialSafe = ensureInlandBulanCoordinate(latitude, longitude, address);

    const map = L.map(mapRef.current, {
      center: [initialSafe.lat, initialSafe.lng],
      zoom: 16,
      scrollWheelZoom: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const ssuIcon = L.divIcon({
      className: 'custom-ssu-marker',
      html: `<div style="background-color: #2563eb; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 9px; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">SSU</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    L.marker([SSU_BULAN_CAMPUS.lat, SSU_BULAN_CAMPUS.lng], { icon: ssuIcon })
      .addTo(map)
      .bindPopup(`<b>${SSU_BULAN_CAMPUS.name}</b><br/>Reference Campus Gate`);

    const bhIcon = L.divIcon({
      className: 'custom-bh-picker-marker',
      html: `<div style="background-color: #800000; color: #fde047; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 11px; border: 2px solid white; box-shadow: 0 4px 8px rgba(0,0,0,0.35);">BH</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    const marker = L.marker([initialSafe.lat, initialSafe.lng], {
      icon: bhIcon,
      draggable: true
    })
      .addTo(map)
      .bindPopup('<b>Your Boarding House Pin</b><br/>Click anywhere on land or drag to adjust.');

    const handlePickedPosition = (rawLat: number, rawLng: number) => {
      if (isCoordinateInWaterOrOcean(rawLat, rawLng)) {
        const snapped = ensureInlandBulanCoordinate(rawLat, rawLng, address);
        setWaterNotice(
          'Water/ocean location blocked — automatically snapped to the nearest dry land point in Bulan.'
        );
        marker.setLatLng([snapped.lat, snapped.lng]);
        map.panTo([snapped.lat, snapped.lng]);
        onChange(snapped.lat, snapped.lng);
      } else {
        setWaterNotice(null);
        const roundedLat = Number(rawLat.toFixed(5));
        const roundedLng = Number(rawLng.toFixed(5));
        marker.setLatLng([roundedLat, roundedLng]);
        onChange(roundedLat, roundedLng);
      }
    };

    map.on('click', (e: L.LeafletMouseEvent) => {
      handlePickedPosition(e.latlng.lat, e.latlng.lng);
    });

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      handlePickedPosition(pos.lat, pos.lng);
    });

    markerRef.current = marker;
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current) return;
    const safe = ensureInlandBulanCoordinate(latitude, longitude, address);
    const current = markerRef.current.getLatLng();
    if (Math.abs(current.lat - safe.lat) > 0.00002 || Math.abs(current.lng - safe.lng) > 0.00002) {
      markerRef.current.setLatLng([safe.lat, safe.lng]);
      mapInstanceRef.current.panTo([safe.lat, safe.lng]);
    }
  }, [latitude, longitude, address]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
        <span className="flex items-center gap-1.5 font-semibold">
          <MapPin className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
          Click on the map (or drag the BH pin) to mark your exact inland location
        </span>
        <span className="font-mono text-[10px] text-zinc-500">
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </span>
      </div>

      {waterNotice && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-3 py-2 rounded-xl flex items-center gap-2 text-[11px] text-amber-900 dark:text-amber-200 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{waterNotice}</span>
        </div>
      )}

      <div className="relative w-full h-64 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 z-10">
        <div ref={mapRef} className="w-full h-full" />
      </div>
    </div>
  );
};
