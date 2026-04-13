import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import io from 'socket.io-client'
import { motion, AnimatePresence } from 'framer-motion'
import { Send } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Chat() {
  const { user, logout } = useAuth()
  const [room, setRoom] = useState('')
  const [isJoined, setIsJoined] = useState(false)
  const [currentMessage, setCurrentMessage] = useState('')
  const [messageList, setMessageList] = useState([])
  const socketRef = useRef(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    socketRef.current = io.connect('http://localhost:3001')
    return () => {
      socketRef.current?.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!socketRef.current) return
    const socket = socketRef.current
    socket.on('receive_message', (data) => {
      setMessageList((list) => [...list, data])
    })
    return () => socket.off('receive_message')
  }, [isJoined])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messageList])

  const joinRoom = () => {
    if (room) {
      socketRef.current.emit('join_room', room)
      setIsJoined(true)
    }
  }

  const sendMessage = () => {
    if (currentMessage.trim() && socketRef.current) {
      const messageData = {
        room,
        author: user.username,
        message: currentMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      socketRef.current.emit('send_message', messageData)
      setMessageList((list) => [...list, messageData])
      setCurrentMessage('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') sendMessage()
  }

  const handleLeaveRoom = () => {
    setIsJoined(false)
    setRoom('')
    setMessageList([])
  }

  if (!isJoined) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-gray-50 to-green-50 p-5">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h2 className="text-xl font-semibold text-emerald-700 mb-2">Join a Chat Room</h2>
            <p className="text-gray-500 text-sm">Enter a room ID to start chatting</p>
          </div>
          <input
            type="text"
            placeholder="Enter Room ID"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-base outline-none transition-all focus:border-emerald-500 bg-gray-50 focus:bg-white mb-4"
          />
          <button
            onClick={joinRoom}
            className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold transition-all hover:bg-emerald-700 hover:-translate-y-0.5"
          >
            Join Room
          </button>
          <button
            onClick={logout}
            className="w-full py-3 mt-3 bg-transparent text-gray-500 border-2 border-gray-200 rounded-xl font-semibold transition-all hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-gray-50 to-green-50 p-5">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col" style={{ height: '600px' }}>
        <div className="px-4 py-3 bg-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-semibold">
              {room.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-semibold text-sm">{room}</div>
              <div className="text-xs opacity-80">Active now</div>
            </div>
          </div>
          <button
            onClick={handleLeaveRoom}
            className="px-3 py-1.5 bg-white/15 rounded text-xs transition-all hover:bg-white/25"
          >
            Leave
          </button>
        </div>

        <div
          className="flex-1 p-4 overflow-y-auto bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23e1e1e1%22%20fill-opacity%3D%220.4%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] bg-[#efe7dd] flex flex-col gap-2"
        >
          <AnimatePresence>
            {messageList.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "flex flex-col max-w-[80%]",
                  msg.author === user.username ? "items-end self-end" : "items-start self-start"
                )}>
                <div className={cn(
                  "px-3 py-2 rounded-[18px] text-sm shadow-sm",
                  msg.author === user.username
                    ? "bg-[#dcf8c6] text-gray-800 rounded-tr-sm"
                    : "bg-white text-gray-800 rounded-tl-sm"
                )}>
                  {msg.message}
                </div>
                <div className="text-[11px] text-gray-500 mt-1 flex items-center gap-1.5">
                  <span>{msg.author}</span>
                  <span>{msg.time}</span>
                  {msg.author === user.username && (
                    <span className="text-emerald-600">✓✓</span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 bg-white flex items-center gap-3 border-t border-gray-100">
          <input
            type="text"
            placeholder="Type a message..."
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 px-4 py-2.5 rounded-full border-none text-sm outline-none bg-gray-100 transition-all focus:bg-gray-200"
          />
          <button
            onClick={sendMessage}
            className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center transition-all hover:bg-emerald-700 hover:scale-105"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}