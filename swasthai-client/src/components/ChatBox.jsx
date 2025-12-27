import { useState, useRef, useEffect } from "react"
import { sendMessage } from "../api/chat"

export default function ChatBox({ language }) {
    const [msg, setMsg] = useState("")
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, loading])

    const askAI = async () => {
        if (!msg.trim()) return

        const userMsg = msg
        setMsg("")
        setMessages(prev => [...prev, { type: 'user', text: userMsg }])
        setLoading(true)

        try {
            const res = await sendMessage(userMsg, language)
            setMessages(prev => [...prev, { type: 'ai', text: res }])
        } catch (error) {
            setMessages(prev => [...prev, { type: 'error', text: "Sorry, I encountered an error. Please try again." }])
        } finally {
            setLoading(false)
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            askAI()
        }
    }

    return (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col h-[80vh] border border-white/20">
            {/* Header */}
            <div className="bg-emerald-600 p-4 shadow-sm z-10">
                <h2 className="text-white text-xl font-bold flex items-center gap-2">
                    <span className="text-2xl">🌿</span> SwasthAI Assistant
                </h2>
                <p className="text-emerald-100 text-sm mt-1">Your personal rural health companion</p>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                {messages.length === 0 && (
                    <div className="text-center text-gray-400 mt-10">
                        <p className="text-4xl mb-3">👋</p>
                        <p>Namaste! details about your symptoms.</p>
                    </div>
                )}

                {messages.map((m, index) => (
                    <div key={index} className={`flex ${m.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
              max-w-[80%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed
              ${m.type === 'user'
                                ? 'bg-emerald-600 text-white rounded-br-none'
                                : m.type === 'error'
                                    ? 'bg-red-50 text-red-600 border border-red-100'
                                    : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                            }
            `}>
                            {m.text}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex gap-2">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
                <div className="flex gap-2">
                    <textarea
                        className="flex-1 border border-gray-200 rounded-xl p-3 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all resize-none h-[50px] min-h-[50px] max-h-[120px]"
                        placeholder="Type your symptoms here..."
                        value={msg}
                        onChange={(e) => setMsg(e.target.value)}
                        onKeyDown={handleKeyPress}
                    />
                    <button
                        onClick={askAI}
                        disabled={loading || !msg.trim()}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-xl transition-colors font-medium shadow-md shadow-emerald-200 hover:shadow-lg"
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    )
}
