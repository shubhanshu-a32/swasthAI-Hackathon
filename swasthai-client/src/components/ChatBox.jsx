import React, { useState, useRef, useEffect } from "react"
import { sendMessage } from "../api/chat"

export default function ChatBox({ language }) {
    const [msg, setMsg] = useState("")
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const [file, setFile] = useState(null)
    const [isListening, setIsListening] = useState(false)
    const messagesEndRef = useRef(null)
    const fileInputRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, loading])

    const speak = (text) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Your browser does not support voice input.");
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        setIsListening(true);

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setMsg(transcript);
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
    };

    const askAI = async () => {
        if (!msg.trim() && !file) return

        const userMsg = msg
        const attachedFile = file

        setMsg("")
        setFile(null)

        const userMessageObj = { type: 'user', text: userMsg }
        if (attachedFile) {
            userMessageObj.fileName = attachedFile.name
        }

        setMessages(prev => [...prev, userMessageObj])
        setLoading(true)

        try {
            const res = await sendMessage(userMsg, language, attachedFile)
            setMessages(prev => [...prev, { type: 'ai', text: res }])
            speak(res);
        } catch (error) {
            const errorMessage = "Sorry, I encountered an error. Please try again.";
            setMessages(prev => [...prev, { type: 'error', text: errorMessage }])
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

    const handleFileSelect = (e) => {
        if (e.target.files?.[0]) {
            setFile(e.target.files[0])
        }
    }

    return (
        <div className="relative w-full max-w-4xl h-[85vh] mx-auto flex flex-col font-sans">
            {/* Glass Container - Increased opacity/whiteness for better black text contrast */}
            <div className="absolute inset-0 bg-white/90 backdrop-blur-xl rounded-3xl border border-white/40 shadow-2xl overflow-hidden z-0"></div>

            {/* Header */}
            <div className="relative z-10 p-6 border-b border-gray-100 bg-white/50 backdrop-blur-sm flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-emerald-400 to-teal-600 p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
                        <span className="text-3xl">🌿</span>
                    </div>
                    <div>
                        {/* Black Text for Heading */}
                        <h2 className="text-gray-900 text-2xl font-bold tracking-wide shadow-sm">SwasthAI</h2>
                        {/* Darker Subtext */}
                        <p className="text-emerald-700 text-sm font-medium">Rural Health Companion</p>
                    </div>
                </div>
                <div className="px-4 py-1.5 bg-white rounded-full border border-gray-200 text-xs font-bold uppercase tracking-widest shadow-sm" style={{ color: '#000000' }}>
                    {language === 'hi' ? 'Hindi Mode' : 'English Mode'}
                </div>
            </div>

            {/* Messages Area */}
            <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-800 space-y-4">
                        <div className="text-6xl animate-pulse drop-shadow-md">👋</div>
                        <p className="text-xl font-semibold text-center px-4 text-gray-900">
                            Namaste! I am SwasthAI.<br />
                            <span className="text-base font-normal text-gray-600 mt-2 block">Type a symptom, say something, or upload a report.</span>
                        </p>
                    </div>
                )}

                {messages.map((m, index) => (
                    <div key={index} className={`flex ${m.type === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
                        <div className={`
                            max-w-[85%] p-5 rounded-3xl relative backdrop-blur-md shadow-lg transition-all hover:scale-[1.01]
                            ${m.type === 'user'
                                ? 'bg-emerald-100 text-gray-900 border border-emerald-200 rounded-br-none shadow-sm'
                                : m.type === 'error'
                                    ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-none'
                                    : 'bg-white text-gray-900 border border-gray-100 rounded-bl-none shadow-sm'
                            }
                        `}>
                            {m.fileName && (
                                <div className="mb-3 pb-2 border-b border-black/5 flex items-center gap-2 text-xs font-mono opacity-80 text-emerald-800">
                                    <span className="text-lg">📎</span> {m.fileName}
                                </div>
                            )}
                            <p className="leading-relaxed whitespace-pre-wrap font-medium">{m.text}</p>

                            {m.type === 'ai' && (
                                <button
                                    onClick={() => speak(m.text)}
                                    className="absolute -bottom-6 -left-2 p-2 text-gray-400 hover:text-gray-800 rounded-full transition-colors"
                                    title="Read aloud"
                                >
                                    🔊
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="flex justify-start animate-in fade-in duration-300">
                        <div className="bg-white p-4 rounded-3xl rounded-bl-none flex gap-2 items-center shadow-md border border-gray-100">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="relative z-10 p-6">
                <div className="bg-white border border-gray-200 p-2 rounded-[2rem] shadow-xl flex items-end gap-2 transition-all focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:border-emerald-500/50">

                    {/* File Attachment */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={handleFileSelect}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className={`p-4 rounded-full transition-all duration-300 ${file ? 'bg-emerald-600 text-white shadow-lg rotate-0' : 'text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rotate-90 hover:rotate-0'}`}
                        title={file ? file.name : "Attach medical report"}
                    >
                        {file ? '📄' : '📎'}
                    </button>

                    {/* Mic */}
                    <button
                        onClick={startListening}
                        className={`p-4 rounded-full transition-all duration-300 ${isListening
                            ? 'bg-red-500 text-white animate-pulse shadow-lg'
                            : 'text-gray-500 hover:text-red-500 hover:bg-red-50'
                            }`}
                        title="Voice Input"
                    >
                        {isListening ? '🛑' : '🎤'}
                    </button>

                    {/* Text Input */}
                    <textarea
                        className="flex-1 bg-transparent border-none text-gray-900 placeholder-gray-400 p-4 focus:ring-0 resize-none min-h-[56px] max-h-[150px] scrollbar-hide text-lg font-medium"
                        placeholder={isListening ? "Listening..." : (file ? `Attached: ${file.name}` : "Type specific symptoms...")}
                        value={msg}
                        onChange={(e) => setMsg(e.target.value)}
                        onKeyDown={handleKeyPress}
                        rows={1}
                    />

                    {/* Send Button */}
                    <button
                        onClick={askAI}
                        disabled={loading || (!msg.trim() && !file)}
                        className="p-4 rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 disabled:opacity-50 disabled:shadow-none transition-all hover:scale-105 active:scale-95 m-1"
                    >
                        ➤
                    </button>

                    {file && (
                        <div className="absolute -top-12 left-6 bg-white text-emerald-800 text-xs py-1 px-3 rounded-full border border-emerald-200 shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
                            <span>📄 {file.name}</span>
                            <button onClick={() => setFile(null)} className="hover:text-red-500 font-bold">✕</button>
                        </div>
                    )}
                </div>

                <div className="text-center mt-3 text-emerald-900/40 text-xs font-semibold tracking-wider">
                    Powered by Gemini AI • Voice & Vision Enabled
                </div>
            </div>
        </div>
    )
}
