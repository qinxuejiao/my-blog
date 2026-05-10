export interface Message {
  id: string,
  content: string,
  role: 'user' | 'assistant' | 'system',
  timestamp: number,
  isStreaming?: boolean,
  metadata?: {
    containsCode?: boolean,
    containsMath?: boolean,
    language?: string
  }
}

export interface ChatSession {
  id: string,
  title: string,
  message: Message[],
  createAt: number,
  updateAt: number
}

export interface AIResponse {
  content: string,
  type: 'text' | 'code' | 'math',
  isFinished: boolean,
  tokens?: number
}