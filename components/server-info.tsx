import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Server, Network, Database } from "lucide-react"

export function ServerInfo() {
  return (
    <Card className="p-6 space-y-4">
      <h3 className="font-semibold text-lg flex items-center gap-2">
        <Server className="w-5 h-5" />
        Información del Servidor
      </h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Puerto Local</span>
          <Badge variant="secondary">3000</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Protocolo</span>
          <Badge variant="secondary">WebSocket</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Estado</span>
          <Badge className="bg-green-500">Activo</Badge>
        </div>
      </div>

      <div className="pt-4 border-t space-y-2">
        <div className="flex items-start gap-2">
          <Network className="w-4 h-4 mt-0.5 text-muted-foreground" />
          <div className="flex-1">
            <p className="text-sm font-medium">Port Forwarding</p>
            <p className="text-xs text-muted-foreground">Configurar en router: Puerto externo 3000 → IP local</p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Database className="w-4 h-4 mt-0.5 text-muted-foreground" />
          <div className="flex-1">
            <p className="text-sm font-medium">Almacenamiento</p>
            <p className="text-xs text-muted-foreground">Archivos compartidos en memoria (demo)</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
