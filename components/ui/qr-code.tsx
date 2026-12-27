"use client"

import { useEffect, useState } from "react"
import { encode } from "uqr"
import { url } from "@/lib/url"

const isLocal = (host: string) => host === "localhost" || host.startsWith("127.") || host === "[::1]"

/** QR code of a page of this site, dark on white with the required margin. */
export function QrCode({ path, note = true, className }: { path: string; note?: boolean; className?: string }) {
  // The address is known only in the browser.
  const [address, setAddress] = useState<{ href: string; local: boolean } | null>(null)
  useEffect(() => {
    setAddress({ href: window.location.origin + url(path), local: isLocal(window.location.hostname) })
  }, [path])

  if (!address) return <div className={className} />
  const { data, size } = encode(address.href, { border: 4 })
  const squares = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : []))).join("")

  return (
    <figure className={className} data-address={address.href}>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR-Code zu ${address.href}`} className="block w-full rounded-lg bg-white" shapeRendering="crispEdges">
        <path d={squares} fill="#000" />
      </svg>
      {note && address.local && (
        <figcaption className="mt-2 text-sm leading-5 print:hidden">
          Dieser Code zeigt auf {window.location.hostname} und klappt nur auf diesem Gerät. Öffne die Seite unter ihrer Netzwerkadresse, damit er für alle funktioniert.
        </figcaption>
      )}
    </figure>
  )
}
