import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./TrailPage.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface Trail {
  id: number;
  tags?: {
    name?: string;
    highway?: string;
    foot?: string;
    surface?: string;
    route?: string;
  };
  geometry?: Array<{ lat: number; lon: number }>;
}

export default function Trails() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { lat: number; lon: number } | null;

  const latitude = state?.lat;
  const longitude = state?.lon;

  const [trails, setTrails] = useState<Trail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const fetchTrails = async () => {
      try {
        const query = `[out:json];
          (
            way(around:5000,${latitude},${longitude})
              ["highway"~"path|footway"]
              ["footway"!="sidewalk"]
              ["access"!="private"];
            relation(around:5000,${latitude},${longitude})
              ["route"="hiking"]
              ["name"];
          );
          out body geom;
          >;
          out skel qt;`.replace(/\s+/g, " ");

        const encodedQuery = encodeURIComponent(query);
        const response = await fetch(
          `https://overpass-api.de/api/interpreter?data=${encodedQuery}`
        );

        if (!response.ok) throw new Error("Failed to fetch trails");

        const data = await response.json();

        const filteredTrails = data.elements.filter((trail: Trail) => {
          return trail.geometry && trail.geometry.length * 0.1 > 2;
        });

        setTrails(filteredTrails);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load trails");
      } finally {
        setLoading(false);
      }
    };

    if (latitude && longitude) {
      fetchTrails();
    }
  }, [latitude, longitude]);

  useEffect(() => {
    if (!loading && latitude && longitude && trails.length > 0) {
      if (mapRef.current) return; // 🛑 Prevent reusing the container

      const map = L.map("trailMap").setView([latitude, longitude], 13);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      L.marker([latitude, longitude])
        .addTo(map)
        .bindPopup("Searched Location")
        .openPopup();

      trails.forEach((trail) => {
        if (trail.geometry) {
          const latlngs = trail.geometry.map(
            (point) => [point.lat, point.lon] as [number, number]
          );

          const trailName = trail.tags?.name || "Unnamed Trail";
          const surfaceInfo = trail.tags?.surface
            ? `<br/><em>Surface: ${trail.tags.surface}</em>`
            : "";
          const popupContent = `<strong>${trailName}</strong>${surfaceInfo}`;

          L.polyline(latlngs, {
            color: "blue",
            weight: 4,
            opacity: 0.8,
          })
            .addTo(map)
            .bindPopup(popupContent);
        }
      });
    }
  }, [loading, trails, latitude, longitude]);

  if (!latitude || !longitude) {
    return (
      <div className="trails-page">
        <h1>🚶 Trails Feature Page</h1>
        <div className="error">Location data not available</div>
        <button className="back-button" onClick={() => navigate("/")}>
          ⬅ Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="trails-page">
      <h1>🚶 Trails Map</h1>
      <p>View nearby hiking and walking trails on the map below:</p>

      {loading ? (
        <div className="loading-container">Loading trails...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : (
        <div
          id="trailMap"
          style={{ height: "500px", width: "100%", borderRadius: "12px" }}
        ></div>
      )}

      <div className="top-buttons">
        <button
          className="back-button"
          onClick={() => navigate("/searchFeature")}
        >
          🔍 Search
        </button>
        <button className="back-button" onClick={() => navigate("/")}>
          ⬅ Home
        </button>
      </div>
    </div>
  );
}
