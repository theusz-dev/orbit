import { isSafeHttpUrl } from './url'

export const AI_PRESETS = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    endpoint: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-chat',
    requiresKey: true,
    docsUrl: 'https://platform.deepseek.com',
    docsLabel: 'platform.deepseek.com',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'google/gemma-3-27b-it:free',
    requiresKey: true,
    docsUrl: 'https://openrouter.ai/keys',
    docsLabel: 'openrouter.ai/keys',
  },
  {
    id: 'groq',
    name: 'Groq',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'llama-3.3-70b-versatile',
    requiresKey: true,
    docsUrl: 'https://console.groq.com/keys',
    docsLabel: 'console.groq.com/keys',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    requiresKey: true,
    docsUrl: 'https://platform.openai.com/api-keys',
    docsLabel: 'platform.openai.com',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: 'gemini-2.5-flash',
    requiresKey: true,
    docsUrl: 'https://aistudio.google.com/apikey',
    docsLabel: 'aistudio.google.com',
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    endpoint: 'http://localhost:11434/v1/chat/completions',
    model: 'llama3.2',
    requiresKey: false,
    docsUrl: 'https://ollama.com',
    docsLabel: 'ollama.com',
  },
  {
    id: 'custom',
    name: 'OpenAI-compatible',
    endpoint: '',
    model: '',
    requiresKey: false,
    docsUrl: '',
    docsLabel: '',
  },
]

export const DEFAULT_AI_CONFIG = {
  preset: 'deepseek',
  endpoint: AI_PRESETS[0].endpoint,
  model: AI_PRESETS[0].model,
}

export function getAiPreset(id) {
  return AI_PRESETS.find((p) => p.id === id) || AI_PRESETS[0]
}

/**
 * Faz streaming SSE para qualquer endpoint compatível com OpenAI Chat Completions.
 * Mantém buffer de linha parcial para nunca perder tokens divididos entre chunks.
 */
export async function streamChatCompletion({ endpoint, model, apiKey, messages, onDelta, signal }) {
  if (!endpoint || !isSafeHttpUrl(endpoint)) {
    throw new Error('Endpoint da API inválido.')
  }

  const headers = { 'Content-Type': 'application/json' }
  if (apiKey?.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({
      model: model?.trim() || 'deepseek-chat',
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      stream: true,
    }),
  })

  if (!response.ok) {
    let errorMsg = `Erro HTTP ${response.status}`
    try {
      const parsed = await response.json()
      errorMsg = parsed.error?.message || parsed.message || errorMsg
    } catch {
      // Ignora corpo não-JSON.
    }
    throw new Error(errorMsg)
  }

  if (!response.body) {
    const json = await response.json()
    const content = json.choices?.[0]?.message?.content || ''
    if (content) onDelta?.(content)
    return content
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullContent = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() || ''

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith('data:')) continue
      const payload = line.slice(5).trim()
      if (!payload || payload === '[DONE]') continue

      try {
        const parsed = JSON.parse(payload)
        const delta = parsed.choices?.[0]?.delta?.content || ''
        if (delta) {
          fullContent += delta
          onDelta?.(fullContent)
        }
      } catch {
        // Ignora eventos parciais/keepalive não JSON.
      }
    }
  }

  // Processa eventual último trecho restante no buffer.
  const trailing = buffer.trim()
  if (trailing.startsWith('data:')) {
    const payload = trailing.slice(5).trim()
    if (payload && payload !== '[DONE]') {
      try {
        const parsed = JSON.parse(payload)
        const delta = parsed.choices?.[0]?.delta?.content || ''
        if (delta) {
          fullContent += delta
          onDelta?.(fullContent)
        }
      } catch {}
    }
  }

  return fullContent
}
