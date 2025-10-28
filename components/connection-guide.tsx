"use client"

import { Check, Copy, Monitor, Smartphone, Wifi } from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function ConnectionGuide() {
  const [localIP, setLocalIP] = useState<string>("Detectando...")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    // Get local IP from window location
    const hostname = window.location.hostname
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      setLocalIP("192.168.0.8")
    } else {
      setLocalIP(hostname)
    }
  }, [])

  const connectionURL = `http://${localIP}:2424`

  const copyToClipboard = () => {
    navigator.clipboard.writeText(connectionURL)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="p-6 space-y-6 bg-gradient-to-br from-primary/5 via-background to-background border-primary/20">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Wifi className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">Instrucciones de Conexión</h3>
        </div>
        <p className="text-sm text-muted-foreground">Comparte esta URL con otros dispositivos en la misma red WiFi</p>
      </div>

      {/* Connection URL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Tu IP Local</span>
          <Badge variant="secondary" className="font-mono">
            {localIP}
          </Badge>
        </div>

        <div className="p-4 bg-muted rounded-lg space-y-3">
          <div className="flex items-center justify-between gap-2">
            <code className="text-sm font-mono flex-1 break-all">{connectionURL}</code>
            <Button size="sm" variant="ghost" onClick={copyToClipboard} className="flex-shrink-0">
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Step by step */}
      <div className="space-y-4 pt-4 border-t">
        <h4 className="text-sm font-semibold">Pasos para conectar otros dispositivos:</h4>

        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
              1
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Conectate a una red</p>
              <p className="text-xs text-muted-foreground">
                No hace falta que los dispositivos esten en la misma red: <span className="font-mono">fibertel.com.ar</span>
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
              2
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Abre el navegador</p>
              <p className="text-xs text-muted-foreground">Chrome, Safari, Firefox, o cualquier navegador moderno</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
              3
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Ingresa la URL</p>
              <p className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded mt-1">{connectionURL}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
              4
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Únete al chat</p>
              <p className="text-xs text-muted-foreground">Ingresa tu nombre y comienza a chatear</p>
            </div>
          </div>
        </div>
      </div>

      {/* Device compatibility */}
      <div className="pt-4 border-t">
        <p className="text-xs text-muted-foreground mb-3">Compatible con:</p>
        <div className="flex gap-2">
          <Badge variant="outline" className="gap-1.5">
            <Monitor className="w-3 h-3" />
            PC / Laptop
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <Smartphone className="w-3 h-3" />
            Celular / Tablet
          </Badge>
        </div>
      </div>

      {/* Network info */}
      <div className="pt-4 border-t bg-muted/50 -mx-6 -mb-6 px-6 py-4 rounded-b-lg">
        <p className="text-xs font-medium mb-2">Configuración de Red Actual:</p>
        <div className="space-y-1 text-xs text-muted-foreground font-mono">
          <div className="flex justify-between">
            <span>IP Local:</span>
            <span className="text-foreground">192.168.0.8</span>
          </div>
          <div className="flex justify-between">
            <span>Gateway:</span>
            <span className="text-foreground">192.168.0.1</span>
          </div>
          <div className="flex justify-between">
            <span>Puerto:</span>
            <span className="text-foreground">2424</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
