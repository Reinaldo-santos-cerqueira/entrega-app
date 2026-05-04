import { Coords } from './geo';

export type RouteResult = {
  coords: Coords[];
  durationMin: number;
};

export async function getRoute(
  origin: Coords,
  destination: Coords,
): Promise<RouteResult> {
  const url = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.routes?.length > 0) {
      const route = data.routes[0];
      return {
        coords: route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => ({ latitude: lat, longitude: lng }),
        ),
        durationMin: Math.round(route.duration / 60),
      };
    }
    return { coords: [], durationMin: 0 };
  } catch {
    return { coords: [], durationMin: 0 };
  }
}
