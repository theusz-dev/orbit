import { useState, useRef, useEffect, useCallback } from 'react'
import { X, Send, Trash2, AlertCircle, Loader2, Settings } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import useStore from '../store/useStore'
import { getAiPreset, streamChatCompletion } from '../utils/ai'
import { useT } from '../hooks/useT'

export default function AIChatModal() {
  const { lang } = useT()
  const isEn = lang === 'en'

  const chatOpen = useStore((state) => state.chatOpen)
  const closeChat = useStore((state) => state.closeChat)
  const openSettings = useStore((state) => state.openSettings)
  const aiConfig = useStore((state) => state.aiConfig)
  const aiApiKey = useStore((state) => state.aiApiKey)
  const chatMessages = useStore((state) => state.chatMessages)
  const addChatMessage = useStore((state) => state.addChatMessage)
  const chatLoading = useStore((state) => state.chatLoading)
  const setChatLoading = useStore((state) => state.setChatLoading)
  const clearChat = useStore((state) => state.clearChat)
  const initialChatMessage = useStore((state) => state.initialChatMessage)
  const clearInitialChatMessage = useStore((state) => state.clearInitialChatMessage)

  const [input, setInput] = useState('')
  const [streamingMessage, setStreamingMessage] = useState('')
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)

  const preset = getAiPreset(aiConfig?.preset)
  const needsKey = preset.requiresKey && !aiApiKey?.trim()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, streamingMessage])

  useEffect(() => () => abortRef.current?.abort(), [])

  const submitPrompt = useCallback(
    async (rawText, { resetHistory = false } = {}) => {
      const content = (rawText || '').trim()
      if (!content || useStore.getState().chatLoading) return

      const state = useStore.getState()
      const currentPreset = getAiPreset(state.aiConfig?.preset)
      if (currentPreset.requiresKey && !state.aiApiKey?.trim()) {
        addChatMessage({
          role: 'assistant',
          content: isEn
            ? `Configure your ${currentPreset.name} API key in Settings > AI Chat (or switch to Ollama local).`
            : `Configure sua chave da API (${currentPreset.name}) em Configurações > Chat IA (ou use Ollama local).`,
          error: true,
        })
        return
      }

      const userMessage = { role: 'user', content }
      const history = resetHistory ? [userMessage] : [...state.chatMessages, userMessage]
      addChatMessage(userMessage)
      setChatLoading(true)
      setStreamingMessage('')

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      try {
        const fullContent = await streamChatCompletion({
          endpoint: state.aiConfig?.endpoint || currentPreset.endpoint,
          model: state.aiConfig?.model || currentPreset.model,
          apiKey: state.aiApiKey,
          messages: history,
          signal: controller.signal,
          onDelta: (partial) => setStreamingMessage(partial),
        })

        if (fullContent) {
          addChatMessage({ role: 'assistant', content: fullContent })
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          addChatMessage({
            role: 'assistant',
            content: `${isEn ? 'Error' : 'Erro'}: ${error.message}`,
            error: true,
          })
        }
      } finally {
        setChatLoading(false)
        setStreamingMessage('')
      }
    },
    [addChatMessage, setChatLoading, isEn],
  )

  useEffect(() => {
    if (!chatOpen) return
    inputRef.current?.focus()
    if (initialChatMessage) {
      const msg = initialChatMessage
      clearInitialChatMessage()
      submitPrompt(msg, { resetHistory: chatMessages.length === 0 })
    }
  }, [chatOpen, initialChatMessage, clearInitialChatMessage, submitPrompt, chatMessages.length])

  useEffect(() => {
    if (!chatOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeChat()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [chatOpen, closeChat])

  const handleSend = () => {
    if (!input.trim() || chatLoading) return
    const text = input
    setInput('')
    submitPrompt(text)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClear = () => {
    abortRef.current?.abort()
    setChatLoading(false)
    setStreamingMessage('')
    clearChat()
  }

  const handleOpenAiSettings = () => {
    closeChat()
    openSettings('ai')
  }

  if (!chatOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
      onClick={closeChat}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEn ? 'AI Chat' : 'Chat IA'}
        className="bg-card border border-border rounded-2xl w-full max-w-2xl h-[80vh] flex flex-col shadow-2xl animate-slideIn m-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold bg-[#00D4AA] text-[#05261e] shrink-0">
              AI
            </span>
            <div className="min-w-0">
              <span className="block font-medium text-text leading-tight truncate">
                {preset.name}
              </span>
              <span className="block text-[11px] text-muted truncate">
                {aiConfig?.model || preset.model}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleOpenAiSettings}
              className="p-2 text-muted hover:text-accent transition-colors"
              title={isEn ? 'Configure AI provider' : 'Configurar provedor de IA'}
              aria-label={isEn ? 'Configure AI provider' : 'Configurar provedor de IA'}
            >
              <Settings size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="p-2 text-muted hover:text-red-500 transition-colors"
              title={isEn ? 'Clear conversation' : 'Limpar conversa'}
              aria-label={isEn ? 'Clear conversation' : 'Limpar conversa'}
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={closeChat}
              className="p-2 text-muted hover:text-text transition-colors"
              aria-label={isEn ? 'Close' : 'Fechar'}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatMessages.length === 0 && (
            <div className="text-center text-muted py-8 space-y-1">
              <p className="text-sm text-text">
                {isEn ? `Chat with ${preset.name}` : `Converse com ${preset.name}`}
              </p>
              <p className="text-xs opacity-70">
                {isEn ? 'Press Enter to send · OpenAI-compatible' : 'Pressione Enter para enviar · compatível com OpenAI'}
              </p>
            </div>
          )}

          {chatMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] px-4 py-2.5 rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-accent text-bg'
                    : msg.error
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-bg border border-border text-text'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <div className="orbit-markdown text-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}

          {streamingMessage && (
            <div className="flex justify-start">
              <div className="max-w-[82%] px-4 py-2.5 rounded-2xl bg-bg border border-border text-text">
                <div className="orbit-markdown text-sm max-w-none">
                  <ReactMarkdown>{streamingMessage}</ReactMarkdown>
                  <span className="animate-pulse">▍</span>
                </div>
              </div>
            </div>
          )}

          {chatLoading && !streamingMessage && (
            <div className="flex justify-start">
              <div className="bg-bg border border-border px-4 py-2.5 rounded-2xl">
                <Loader2 size={18} data-loading className="animate-spin text-muted" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border">
          {needsKey && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 mb-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-yellow-500 text-xs">
              <span className="flex items-center gap-2 min-w-0">
                <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isEn
                    ? `Add your ${preset.name} API key or choose Ollama local`
                    : `Configure sua chave (${preset.name}) ou escolha Ollama local`}
                </span>
              </span>
              <button
                type="button"
                onClick={handleOpenAiSettings}
                className="shrink-0 font-medium underline hover:opacity-80"
              >
                {isEn ? 'Configure' : 'Configurar'}
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isEn ? 'Type your message…' : 'Digite sua mensagem…'}
              className="flex-1 px-4 py-2 bg-bg border border-border rounded-xl text-text placeholder-muted text-sm focus:border-accent transition-colors"
              disabled={chatLoading}
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!input.trim() || chatLoading}
              aria-label={isEn ? 'Send' : 'Enviar'}
              className="px-4 py-2 bg-accent text-bg rounded-xl font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
