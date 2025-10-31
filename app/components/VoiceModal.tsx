"use client"

import { useEffect, useState, useRef } from "react"
import { Mic } from "lucide-react"

// SpeechRecognition 타입 정의 (브라우저 호환성)
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

interface VoiceModalProps {
  isOpen: boolean
  onClose: () => void
  onFinalTranscript: (transcript: string) => void
}

export default function VoiceModal({ isOpen, onClose, onFinalTranscript }: VoiceModalProps) {
  const [transcript, setTranscript] = useState("라비에게 말씀해주세요...")
  const [status, setStatus] = useState<"idle" | "listening" | "processing">("idle")
  const recognitionRef = useRef<any>(null) // SpeechRecognition 인스턴스

  useEffect(() => {
    if (!isOpen) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert("이 브라우저는 음성 인식을 지원하지 않습니다.")
      onClose()
      return
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition()
      recognition.lang = "ko-KR"
      recognition.continuous = false
      recognition.interimResults = true

      recognition.onstart = () => {
        setStatus("listening")
        setTranscript("듣고 있어요...")
      }

      recognition.onresult = (event: any) => {
        let interimTranscript = ""
        let finalTranscript = ""

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          } else {
            interimTranscript += event.results[i][0].transcript
          }
        }

        setTranscript(interimTranscript || finalTranscript || "...")

        if (finalTranscript) {
          setStatus("processing")
          onFinalTranscript(finalTranscript.trim())
          onClose()
        }
      }

      recognition.onend = () => {
        setStatus("idle")
        onClose()
      }

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error)
        setTranscript("오류가 발생했습니다. 다시 시도해주세요.")
        setStatus("idle")
      }

      recognitionRef.current = recognition
    }

    try {
      recognitionRef.current.start()
    } catch (e) {
      console.error("Speech recognition already active:", e)
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
        recognitionRef.current = null
      }
    }
  }, [isOpen, onFinalTranscript, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
      <div className="flex flex-col items-center justify-center">
        {/* 첨부된 이미지를 참고한 '몽글몽글한' UI 
          - radial-gradient로 하늘/구름 느낌 구현
          - blur와 다중첩으로 '몽글몽글한' 효과 생성
        */}
        <div className="relative flex h-64 w-64 items-center justify-center">
          {/* 하늘 배경 (파란색 원) */}
          <div
            className="absolute h-full w-full rounded-full"
            style={{
              backgroundImage: "radial-gradient(circle at 50% 50%, #3b82f6 0%, #2563eb 100%)",
            }}
          />
          {/* 몽글몽글한 구름 1 (흐릿하게) */}
          <div
            className="absolute h-48 w-48 rounded-full bg-white opacity-60"
            style={{
              filter: "blur(40px)",
              transform: "translate(-20px, -20px)",
            }}
          />
          {/* 몽글몽글한 구름 2 (흐릿하게) */}
          <div
            className="absolute h-40 w-40 rounded-full bg-white opacity-40"
            style={{
              filter: "blur(30px)",
              transform: "translate(30px, 20px)",
            }}
          />

          {/* 듣고있다는 신호 (subtle pulse) */}
          {status === "listening" && (
            <div
              className="absolute h-full w-full animate-pulse rounded-full border-4 border-white/50"
              style={{ animationDuration: "1.5s" }}
            />
          )}

          {/* 마이크 아이콘 (중앙) */}
          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <Mic className="h-12 w-12 text-white" />
          </div>
        </div>

        {/* 실시간 스크립트 */}
        <p className="mt-12 max-w-md text-center text-2xl font-medium text-white">{transcript}</p>

        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="mt-16 rounded-full bg-white/20 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/30"
        >
          취소
        </button>
      </div>
    </div>
  )
}
