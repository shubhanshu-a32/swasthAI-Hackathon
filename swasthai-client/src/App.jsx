import { useState } from "react"
import ChatBox from "./components/ChatBox"

export default function App() {
  const [lang, setLang] = useState("en")

  return (
    <div className="min-h-screen bg-green-100">
      {/* Top Bar */}
      <div className="flex justify-end p-4">
        <button
          onClick={() => setLang(lang === "en" ? "hi" : "en")}
          className="bg-white px-3 py-1 rounded shadow text-black font-bold"
        >
          {lang === "en" ? "हिंदी" : "English"}
        </button>
      </div>

      <div className="flex justify-center">
        <ChatBox language={lang} />
      </div>
    </div>
  )
}
