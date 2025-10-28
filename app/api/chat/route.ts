import { type NextRequest, NextResponse } from "next/server"

type Message = {
  id: string
  username: string
  text: string
  timestamp: string
  type: "text" | "file"
  fileName?: string
  fileSize?: number
}

type User = {
  id: string
  username: string
  color: string
  lastSeen: number
}

// Global storage (in production, use a database)
const messages: Message[] = []
const users: Map<string, User> = new Map()
const userCredentials: Map<string, string> = new Map() // username -> password

// Clean up inactive users every 30 seconds
setInterval(() => {
  const now = Date.now()
  for (const [id, user] of users.entries()) {
    if (now - user.lastSeen > 30000) {
      users.delete(id)
    }
  }
}, 30000)

// GET: Fetch messages and users
export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const since = url.searchParams.get("since")
  const userId = url.searchParams.get("userId")

  // Update user's last seen
  if (userId && users.has(userId)) {
    const user = users.get(userId)!
    user.lastSeen = Date.now()
    users.set(userId, user)
  }

  // Filter messages since timestamp
  const sinceTime = since ? Number.parseInt(since) : 0
  const newMessages = messages.filter((msg) => new Date(msg.timestamp).getTime() > sinceTime)

  return NextResponse.json({
    messages: newMessages,
    users: Array.from(users.values()),
    serverTime: Date.now(),
  })
}

// POST: Send message or join chat
export async function POST(request: NextRequest) {
  const body = await request.json()

  if (body.action === "register") {
    const { userId, username, password } = body

    // Check if username already exists
    if (userCredentials.has(username)) {
      return NextResponse.json(
        { success: false, error: "El usuario ya existe. Por favor inicia sesión." },
        { status: 409 },
      )
    }

    // Register new user
    userCredentials.set(username, password)

    // Create user session
    const user: User = {
      id: userId,
      username: username,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      lastSeen: Date.now(),
    }
    users.set(user.id, user)

    // Add system message
    const systemMsg: Message = {
      id: Date.now().toString() + Math.random(),
      username: "Sistema",
      text: `${username} se ha registrado y unido al chat`,
      timestamp: new Date().toISOString(),
      type: "text",
    }
    messages.push(systemMsg)

    return NextResponse.json({ success: true, user })
  }

  if (body.action === "join") {
    const { userId, username, password } = body

    // Check if user exists
    if (!userCredentials.has(username)) {
      return NextResponse.json(
        { success: false, error: "Usuario no encontrado. Por favor regístrate primero." },
        { status: 404 },
      )
    }

    // Verify password
    if (userCredentials.get(username) !== password) {
      return NextResponse.json({ success: false, error: "Contraseña incorrecta" }, { status: 401 })
    }

    // User joining
    const user: User = {
      id: userId,
      username: username,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      lastSeen: Date.now(),
    }
    users.set(user.id, user)

    // Add system message
    const systemMsg: Message = {
      id: Date.now().toString() + Math.random(),
      username: "Sistema",
      text: `${username} se ha unido al chat`,
      timestamp: new Date().toISOString(),
      type: "text",
    }
    messages.push(systemMsg)

    return NextResponse.json({ success: true, user })
  }

  if (body.action === "logout") {
    const { userId } = body

    if (users.has(userId)) {
      const user = users.get(userId)!
      users.delete(userId)

      // Add system message
      const systemMsg: Message = {
        id: Date.now().toString() + Math.random(),
        username: "Sistema",
        text: `${user.username} ha salido del chat`,
        timestamp: new Date().toISOString(),
        type: "text",
      }
      messages.push(systemMsg)
    }

    return NextResponse.json({ success: true })
  }

  if (body.action === "message") {
    // New message
    const message: Message = {
      id: Date.now().toString() + Math.random(),
      username: body.username,
      text: body.text,
      timestamp: new Date().toISOString(),
      type: body.type || "text",
      fileName: body.fileName,
      fileSize: body.fileSize,
    }
    messages.push(message)

    // Keep only last 100 messages
    if (messages.length > 100) {
      messages.shift()
    }

    return NextResponse.json({ success: true, message })
  }

  if (body.action === "heartbeat") {
    // Keep user alive
    if (users.has(body.userId)) {
      const user = users.get(body.userId)!
      user.lastSeen = Date.now()
      users.set(body.userId, user)
    }
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 })
}
