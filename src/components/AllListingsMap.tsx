import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { Listing } from '../types';
import { useNavigate } from 'react-router-dom';
import { Navigation, Layers, Crosshair } from 'lucide-react';
import { SSU_BULAN_CAMPUS, ensureInlandBulanCoordinate } from '../utils/bulanLocations';

interface AllListingsMapProps {
  listings: Listing[];
  selectedListingId?: string;
}

export const AllListingsMap: React.FC<AllListingsMapProps> = ({ listings, selectedListingId }) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<{ [id: string]: L.Marker }>({});
  const [mapLayer, setMapLayer] = useState<'standard' | 'satellite'>('standard');
  const navigate = useNavigate();

  // Verified SSU Bulan Campus coordinates
  const ssuLat = SSU_BULAN_CAMPUS.lat;
  const ssuLng = SSU_BULAN_CAMPUS.lng;

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        center: [ssuLat, ssuLng],
        zoom: 15,
        scrollWheelZoom: false,
        keyboard: true
      });

      const tileUrls: Record<'standard' | 'satellite', { url: string; attribution: string }> = {
        standard: {
          url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          attribution: '&copy; OpenStreetMap contributors'
        },
        satellite: {
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          attribution: 'Tiles &copy; Esri'
        }
      };

      const selectedTile = tileUrls[mapLayer];
      const layer = L.tileLayer(selectedTile.url, {
        attribution: selectedTile.attribution
      }).addTo(map);

      tileLayerRef.current = layer;

      // SSU Campus Marker (Blue/Gold)
      const ssuIcon = L.divIcon({
        className: 'custom-ssu-marker',
        html: `<div style="background-color: #2563eb; color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white; box-shadow: 0 4px 8px rgba(0,0,0,0.3); font-size: 11px;">SSU</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      L.marker([ssuLat, ssuLng], { icon: ssuIcon })
        .addTo(map)
        .bindPopup(`<b>Sorsogon State University – Bulan Campus</b><br/>Main Campus Gate (Reference Center)`);

      // Marker Cluster Group for Boarding Houses
      const markerClusterGroup = L.markerClusterGroup({
        maxClusterRadius: 40,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true
      });

      // Boarding House Marker Icon (Maroon/Amber)
      const bhIcon = L.divIcon({
        className: 'custom-bh-marker',
        html: `<div style="background-color: #800000; color: #fde047; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.2); font-size: 10px;">BH</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const boundsPoints: L.LatLngExpression[] = [[ssuLat, ssuLng]];

      listings.forEach(listing => {
        const safeCoords = ensureInlandBulanCoordinate(listing.latitude, listing.longitude, listing.address, listing.id);
        boundsPoints.push([safeCoords.lat, safeCoords.lng]);
        const passedChecklist =
          (listing.status === 'VERIFIED' || listing.status === 'RESERVED' || listing.status === 'TAKEN') &&
          (!listing.verification_checklist ||
            (listing.verification_checklist.price_checked &&
              listing.verification_checklist.photos_checked &&
              listing.verification_checklist.availability_checked));
        const popupContent = document.createElement('div');
        popupContent.className = 'space-y-2 p-1 max-w-xs';

        const headerDiv = document.createElement('div');
        if (passedChecklist) {
          const badge = document.createElement('span');
          badge.style.cssText = 'display: inline-flex; align-items: center; gap: 4px; background: #800000; color: #fde047; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 5px; margin-bottom: 4px; border: 1px solid rgba(251,191,36,0.6);';
          badge.textContent = '✓ Verified by SSU';
          headerDiv.appendChild(badge);
          headerDiv.appendChild(document.createElement('br'));
        }

        const titleEl = document.createElement('strong');
        titleEl.style.cssText = 'color: #800000; font-size: 13px;';
        titleEl.textContent = listing.name;
        headerDiv.appendChild(titleEl);

        const addrEl = document.createElement('p');
        addrEl.style.cssText = 'font-size: 11px; color: #52525b; margin-top: 2px;';
        addrEl.textContent = listing.address;
        headerDiv.appendChild(addrEl);

        if (listing.owner?.contact_information) {
          const contactEl = document.createElement('p');
          contactEl.style.cssText = 'font-size: 11px; color: #3f3f46; font-weight: 600; margin-top: 2px;';
          contactEl.textContent = `Contact: ${listing.owner.contact_information}`;
          headerDiv.appendChild(contactEl);
        }

        const priceEl = document.createElement('div');
        priceEl.style.cssText = 'font-size: 12px; font-weight: bold; color: #18181b; margin-top: 4px;';
        priceEl.textContent = `₱${listing.monthly_price.toLocaleString()} / month`;
        headerDiv.appendChild(priceEl);

        const viewBtn = document.createElement('button');
        viewBtn.id = `view-btn-${listing.id}`;
        viewBtn.style.cssText = 'width: 100%; background: #800000; color: #fde047; border: none; padding: 6px 10px; border-radius: 8px; font-weight: bold; font-size: 11px; cursor: pointer; margin-top: 4px;';
        viewBtn.textContent = 'View Boarding House Details';

        popupContent.appendChild(headerDiv);
        popupContent.appendChild(viewBtn);

        const marker = L.marker([safeCoords.lat, safeCoords.lng], { icon: bhIcon });
        marker.bindPopup(popupContent);
        markersRef.current[listing.id] = marker;

        marker.on('popupopen', () => {
          const btn = document.getElementById(`view-btn-${listing.id}`);
          if (btn) {
            btn.onclick = () => navigate(`/listings/${listing.id}`);
          }
        });

        markerClusterGroup.addLayer(marker);

        // Draw dashed line to SSU
        L.polyline([[ssuLat, ssuLng], [safeCoords.lat, safeCoords.lng]], {
          color: '#800000',
          weight: 2,
          dashArray: '4, 4',
          opacity: 0.4
        }).addTo(map);
      });

      map.addLayer(markerClusterGroup);
      if (boundsPoints.length > 1) {
        map.fitBounds(L.latLngBounds(boundsPoints), { padding: [55, 55], maxZoom: 16 });
      }
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [listings, navigate]);

  // Smooth flyTo animation when selectedListingId changes
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedListingId) return;
    const map = mapInstanceRef.current;
    const targetListing = listings.find(l => l.id === selectedListingId);
    if (targetListing) {
      const safeCoords = ensureInlandBulanCoordinate(targetListing.latitude, targetListing.longitude, targetListing.address, targetListing.id);
      map.flyTo([safeCoords.lat, safeCoords.lng], 17, {
        duration: 1.5,
        easeLinearity: 0.25
      });
      const marker = markersRef.current[selectedListingId];
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 1500);
      }
    }
  }, [selectedListingId, listings]);

  // Handle Map Layer Switcher
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const tileUrls: Record<'standard' | 'satellite', { url: string; attribution: string }> = {
      standard: {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors'
      },
      satellite: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri'
      }
    };

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const selectedTile = tileUrls[mapLayer];
    const newLayer = L.tileLayer(selectedTile.url, {
      attribution: selectedTile.attribution
    }).addTo(map);

    tileLayerRef.current = newLayer;
  }, [mapLayer]);

  const handleFlyToSSU = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([ssuLat, ssuLng], 16, { duration: 1.2 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    if (e.key === 'ArrowUp') {
      map.panBy([0, -60]);
    } else if (e.key === 'ArrowDown') {
      map.panBy([0, 60]);
    } else if (e.key === 'ArrowLeft') {
      map.panBy([-60, 0]);
    } else if (e.key === 'ArrowRight') {
      map.panBy([60, 0]);
    } else if (e.key === '+' || e.key === '=') {
      map.zoomIn();
    } else if (e.key === '-' || e.key === '_') {
      map.zoomOut();
    }
  };

  return (
    <div 
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Interactive clustered map of verified boarding houses near SSU Bulan Campus. Use Arrow keys to pan and + / - to zoom."
      className="relative w-full h-[500px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 shadow-sm z-10 focus:outline-none focus:ring-2 focus:ring-[#800000]"
    >
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Map Legend */}
      <div className="absolute top-4 left-4 bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-800 dark:text-zinc-200 shadow-lg z-[1000] space-y-1.5 pointer-events-none">
        <strong className="text-zinc-900 dark:text-zinc-100 block font-bold flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-[#800000] dark:text-amber-400" />
          SSU Bulan Campus Map Legend (Clustered)
        </strong>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-blue-600 inline-block border border-white"></span>
          <span>SSU Bulan Campus (Main Gate)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-[#800000] inline-block border border-white"></span>
          <span>Verified Boarding Houses ({listings.length})</span>
        </div>
        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-200 dark:border-zinc-700">
          Tip: Click any marker or card to flyTo location.
        </div>
      </div>

      {/* Center to SSU Bulan Campus Button */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <button
          onClick={handleFlyToSSU}
          className="px-3.5 py-2 bg-[#800000] hover:bg-[#660000] text-amber-300 text-xs font-bold rounded-xl shadow-lg border border-amber-400/30 flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
          title="Fly to SSU Bulan Campus Gate"
        >
          <Crosshair className="w-4 h-4 text-amber-300" />
          Fly to SSU Campus
        </button>
      </div>

      {/* Map Layer Switcher */}
      <div className="absolute top-4 right-4 bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-lg z-[1000] flex items-center gap-1">
        <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 px-2 flex items-center gap-1">
          <Layers className="w-3 h-3 text-[#800000] dark:text-amber-400" /> Layer:
        </span>
        <button
          onClick={() => setMapLayer('standard')}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${mapLayer === 'standard' ? 'bg-[#800000] text-amber-300 shadow-xs' : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'}`}
        >
          Standard
        </button>
        <button
          onClick={() => setMapLayer('satellite')}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${mapLayer === 'satellite' ? 'bg-[#800000] text-amber-300 shadow-xs' : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'}`}
        >
          Satellite
        </button>
      </div>
    </div>
  );
};
