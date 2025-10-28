"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Download, Lock, LogOut, Paperclip, Send, Users, Wifi, WifiOff } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ConnectionGuide } from "@/components/connection-guide"
import { Input } from "@/components/ui/input"
import type React from "react"
import { ScrollArea } from "@/components/ui/scroll-area"

type Message = {
  id: string
  username: string
  text: string
  timestamp: string
  type: "text" | "file"
  fileName?: string
  fileUrl?: string
  fileSize?: number
}

type User = {
  id: string
  username: string
  color: string
}

export default function ChatApp() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isJoined, setIsJoined] = useState(false)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [userId] = useState(() => `user_${Date.now()}_${Math.random()}`)
  const [lastMessageTime, setLastMessageTime] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const pollingRef = useRef<NodeJS.Timeout | null>(null)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    if (!isJoined) return

    const pollServer = async () => {
      try {
        const response = await fetch(`/api/chat?since=${lastMessageTime}&userId=${userId}`)
        const data = await response.json()

        if (data.messages.length > 0) {
          setMessages((prev) => [...prev, ...data.messages])
          setLastMessageTime(data.serverTime)
        }

        setUsers(data.users)
        setIsConnected(true)
      } catch (error) {
        console.error("[v0] Error polling server:", error)
        setIsConnected(false)
      }
    }

    // Poll every 1 second
    pollServer()
    pollingRef.current = setInterval(pollServer, 1000)

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
      }
    }
  }, [isJoined, lastMessageTime, userId])

  useEffect(() => {
    if (!isJoined) return

    const heartbeat = setInterval(async () => {
      try {
        await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "heartbeat",
            userId,
          }),
        })
      } catch (error) {
        console.error("[v0] Heartbeat failed:", error)
      }
    }, 10000)

    return () => clearInterval(heartbeat)
  }, [isJoined, userId])

  const handleJoin = async () => {
    if (username.trim() && password.trim()) {
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: authMode === "register" ? "register" : "join",
            userId,
            username: username.trim(),
            password: password.trim(),
          }),
        })

        const data = await response.json()

        if (response.ok && data.success) {
          setIsJoined(true)
          setIsConnected(true)
        } else {
          alert(data.error || "Error al conectar con el servidor")
        }
      } catch (error) {
        console.error("[v0] Error joining chat:", error)
        alert("Error al conectar con el servidor")
      }
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "logout",
          userId,
        }),
      })
    } catch (error) {
      console.error("[v0] Error logging out:", error)
    }

    setIsJoined(false)
    setMessages([])
    setUsers([])
    setUsername("")
    setPassword("")
    setIsConnected(false)
  }

  const handleSendMessage = async () => {
    if (message.trim() && isConnected) {
      try {
        await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "message",
            username,
            text: message.trim(),
            type: "text",
          }),
        })
        setMessage("")
      } catch (error) {
        console.error("[v0] Error sending message:", error)
      }
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && isConnected) {
      try {
        await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "message",
            username,
            text: `Compartió un archivo: ${file.name}`,
            type: "file",
            fileName: file.name,
            fileSize: file.size,
          }),
        })
      } catch (error) {
        console.error("[v0] Error uploading file:", error)
      }
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-4">
        <div className="container mx-auto max-w-6xl py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Login/Register Card */}
            <Card className="p-8 space-y-6">
              <div className="space-y-2 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Lock className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">Chat Server</h1>
                <p className="text-muted-foreground">
                  Sistema de mensajería en tiempo real con transferencia de archivos
                </p>
              </div>

              {/* Tabs for login/register */}
              <div className="flex gap-2 p-1 bg-muted rounded-lg">
                <Button
                  variant={authMode === "login" ? "default" : "ghost"}
                  className="flex-1"
                  onClick={() => setAuthMode("login")}
                >
                  Iniciar Sesión
                </Button>
                <Button
                  variant={authMode === "register" ? "default" : "ghost"}
                  className="flex-1"
                  onClick={() => setAuthMode("register")}
                >
                  Registrarse
                </Button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nombre de usuario</label>
                  <Input
                    placeholder="Ingresa tu nombre..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && password.trim() && handleJoin()}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Contraseña</label>
                  <Input
                    type="password"
                    placeholder="Ingresa tu contraseña..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && username.trim() && handleJoin()}
                    className="h-12"
                  />
                  <p className="text-xs text-muted-foreground">
                    {authMode === "register"
                      ? "Crea una contraseña segura para tu cuenta"
                      : "Ingresa tu contraseña para acceder"}
                  </p>
                </div>

                <Button
                  onClick={handleJoin}
                  className="w-full h-12 text-base"
                  disabled={!username.trim() || !password.trim()}
                >
                  {authMode === "register" ? "Crear Cuenta" : "Iniciar Sesión"}
                </Button>
              </div>

              <div className="pt-4 border-t space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span>Puerto: 3000 (localhost)</span>
                </div>
                <div className="text-xs text-muted-foreground">Servidor activo en red local - Sin port forwarding</div>
              </div>
            </Card>

            {/* Connection Guide */}
            <ConnectionGuide />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">CS</span>
              </div>
              <div>
                <h1 className="font-bold text-lg">Chat Server</h1>
                <p className="text-xs text-muted-foreground">Puerto 3000 - Polling HTTP</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Badge variant={isConnected ? "default" : "secondary"} className="gap-1.5">
                {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {isConnected ? "Conectado" : "Desconectado"}
              </Badge>

              <div className="flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">{users.length}</span>
              </div>

              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 bg-transparent">
                <LogOut className="w-4 h-4" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-4 h-[calc(100vh-88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full">
          {/* Users Sidebar */}
          <Card className="lg:col-span-1 p-4">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Usuarios Conectados
            </h2>
            <ScrollArea className="h-[calc(100%-40px)]">
              <div className="space-y-2">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className="text-xs" style={{ backgroundColor: user.color }}>
                        {user.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user.username}</p>
                      <p className="text-xs text-muted-foreground">En línea</p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-3 flex flex-col">
            {/* Messages */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isSystem = msg.username === "Sistema"
                  const isOwn = msg.username === username

                  if (isSystem) {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <div className="bg-muted text-muted-foreground text-sm italic px-4 py-2 rounded-full">
                          {msg.text}
                        </div>
                      </div>
                    )
                  }

                  return (
                    <div key={msg.id} className={`flex gap-3 ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                          {msg.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <div className={`flex flex-col gap-1 max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-medium">{msg.username}</span>
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString("es-ES", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        {msg.type === "text" ? (
                          <div
                            className={`rounded-2xl px-4 py-2 ${
                              isOwn ? "bg-primary text-primary-foreground" : "bg-muted"
                            }`}
                          >
                            {msg.text}
                          </div>
                        ) : (
                          <div className="bg-muted rounded-2xl px-4 py-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <Paperclip className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium">{msg.fileName}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                              <span className="text-xs text-muted-foreground">
                                {msg.fileSize && formatFileSize(msg.fileSize)}
                              </span>
                              <Button size="sm" variant="ghost" className="h-7 gap-1">
                                <Download className="w-3 h-3" />
                                Descargar
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="border-t p-4">
              <div className="flex gap-2">
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isConnected}
                >
                  <Paperclip className="w-4 h-4" />
                </Button>

                <Input
                  placeholder="Escribe un mensaje..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  disabled={!isConnected}
                  className="flex-1"
                />

                <Button onClick={handleSendMessage} disabled={!message.trim() || !isConnected} className="gap-2">
                  <Send className="w-4 h-4" />
                  Enviar
                </Button>
              </div>

              <div className="mt-2 text-xs text-muted-foreground">
                Conectado como <span className="font-medium">{username}</span> • Servidor: localhost:3000
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
