"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"

declare global {
  interface Window {
    google: any
  }
}

interface GoogleMapProps {
  address: string
  lat?: number
  lng?: number
  className?: string
}

export function GoogleMap({ address, lat, lng, className = "h-64 w-full" }: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Only load if API key exists
    if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
      setLoading(false)
      return
    }

    const initMap = (mapLat: number, mapLng: number) => {
      if (window.google && mapRef.current) {
        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat: mapLat, lng: mapLng },
          zoom: 15,
          mapTypeControl: false,
        })
        new window.google.maps.Marker({
          position: { lat: mapLat, lng: mapLng },
          map,
          title: address,
        })
        setLoading(false)
      }
    }

    const loadMap = () => {
      if (lat !== undefined && lng !== undefined) {
        initMap(lat, lng)
      } else if (address) {
        const geocoder = new window.google.maps.Geocoder()
        geocoder.geocode({ address }, (results: any, status: string) => {
          if (status === "OK" && results[0]) {
            initMap(results[0].geometry.location.lat(), results[0].geometry.location.lng())
          } else {
            // Fallback to center of India if geocoding fails
            initMap(20.5937, 78.9629)
          }
        })
      } else {
        initMap(20.5937, 78.9629)
      }
    }

    if (!window.google) {
      const script = document.createElement("script")
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`
      script.async = true
      script.onload = loadMap
      document.body.appendChild(script)
    } else {
      loadMap()
    }
  }, [lat, lng, address])

  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
      <div className={`flex flex-col items-center justify-center bg-muted rounded-xl ${className}`}>
        <p className="text-muted-foreground text-sm">Google Maps API Key not configured</p>
      </div>
    )
  }

  return (
    <div className={`relative rounded-xl overflow-hidden ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
    </div>
  )
}
