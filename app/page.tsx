'use client'

import React, { useState, useEffect, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { FiGlobe, FiZap, FiShield, FiSend, FiMonitor, FiSmartphone, FiCpu, FiCloud, FiDatabase, FiLayers, FiCode, FiWifi, FiServer, FiActivity, FiMessageCircle, FiUser, FiLoader } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'
import { BiBot } from 'react-icons/bi'

const AGENT_ID = '6998e33a6e8320193957717c'

const THEME_VARS = {
  '--background': '205 100% 6%',
  '--foreground': '193 100% 92%',
  '--card': '203 100% 10%',
  '--card-foreground': '193 100% 92%',
  '--primary': '191 100% 50%',
  '--primary-foreground': '205 100% 6%',
  '--secondary': '203 100% 14%',
  '--secondary-foreground': '193 100% 85%',
  '--muted': '203 60% 15%',
  '--muted-foreground': '193 40% 60%',
  '--accent': '191 100% 85%',
  '--accent-foreground': '205 100% 6%',
  '--border': '193 40% 20%',
  '--input': '203 50% 15%',
  '--ring': '191 100% 50%',
} as React.CSSProperties

interface ServiceItem {
  name: string
  price: string
  description: string
  icon: React.ReactNode
}

const SERVICES: ServiceItem[] = [
  { name: 'Web Development', price: '450', description: 'Custom responsive websites with modern frameworks and clean architecture.', icon: <FiCode className="w-6 h-6" /> },
  { name: 'Mobile App Development', price: '750', description: 'Cross-platform mobile apps for iOS and Android with native performance.', icon: <FiSmartphone className="w-6 h-6" /> },
  { name: 'Domain & Hosting', price: '320', description: 'Reliable domain registration and fast SSD hosting with 99.9% uptime.', icon: <FiGlobe className="w-6 h-6" /> },
  { name: 'Enterprise Solutions', price: '1,391', description: 'Full-scale enterprise software with custom integrations and support.', icon: <FiServer className="w-6 h-6" /> },
  { name: 'Digital Marketing', price: '580', description: 'SEO, social media management, and targeted ad campaigns for growth.', icon: <FiZap className="w-6 h-6" /> },
  { name: 'Basic IT Support', price: '192', description: 'Essential technical support and troubleshooting for small businesses.', icon: <FiMonitor className="w-6 h-6" /> },
  { name: 'Cloud Infrastructure', price: '890', description: 'Scalable cloud setup, migration, and managed cloud services.', icon: <FiCloud className="w-6 h-6" /> },
  { name: 'Database Management', price: '1,050', description: 'Database design, optimization, backup, and real-time analytics.', icon: <FiDatabase className="w-6 h-6" /> },
  { name: 'UI/UX Design', price: '670', description: 'User-centered design with wireframing, prototyping, and testing.', icon: <FiLayers className="w-6 h-6" /> },
  { name: 'Cybersecurity', price: '425', description: 'Security audits, vulnerability assessments, and threat protection.', icon: <FiShield className="w-6 h-6" /> },
  { name: 'AI & Automation', price: '960', description: 'AI-powered automation, chatbots, and intelligent workflow systems.', icon: <FiCpu className="w-6 h-6" /> },
  { name: 'Network Solutions', price: '815', description: 'Network architecture, WiFi setup, and connectivity optimization.', icon: <FiWifi className="w-6 h-6" /> },
]

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  serviceRecommendation?: string
  category?: string
  timestamp: string
}

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: 'sample-1',
    role: 'user',
    content: 'What services do you offer for small businesses?',
    timestamp: '10:30 AM',
  },
  {
    id: 'sample-2',
    role: 'assistant',
    content: 'We offer a comprehensive range of digital services tailored for small businesses in Bangladesh. Our most popular packages include:\n\n- **Basic IT Support** starting at just 192 BDT\n- **Web Development** for 450 BDT to establish your online presence\n- **Domain & Hosting** at 320 BDT for reliable web hosting\n- **Digital Marketing** at 580 BDT to grow your customer base\n\nEach service is designed to be affordable while maintaining premium quality. Would you like more details about any specific service?',
    serviceRecommendation: 'We recommend starting with our Basic IT Support (192 BDT) combined with Web Development (450 BDT) for a complete small business digital foundation.',
    category: 'service_inquiry',
    timestamp: '10:31 AM',
  },
  {
    id: 'sample-3',
    role: 'user',
    content: 'How much does your cybersecurity service cost?',
    timestamp: '10:33 AM',
  },
  {
    id: 'sample-4',
    role: 'assistant',
    content: 'Our **Cybersecurity** service is priced at **425 BDT**. This includes:\n\n- Comprehensive security audits\n- Vulnerability assessments\n- Threat detection and protection\n- Regular security reports\n\nFor enterprise-level security needs, we can also bundle it with our Enterprise Solutions package at 1,391 BDT for maximum protection.',
    serviceRecommendation: 'Cybersecurity at 425 BDT -- ideal for protecting your business from digital threats.',
    category: 'pricing',
    timestamp: '10:33 AM',
  },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <div className="group relative rounded-xl border border-[hsl(193,40%,20%)] bg-[hsl(203,100%,10%)]/80 backdrop-blur-md p-5 transition-all duration-300 hover:border-[hsl(191,100%,50%)]/40 hover:shadow-[0_0_25px_rgba(0,213,255,0.15)] hover:translate-y-[-2px]">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[hsl(191,100%,50%)]/10 text-[hsl(191,100%,50%)] group-hover:bg-[hsl(191,100%,50%)]/20 transition-colors duration-300">
          {service.icon}
        </div>
        <span className="text-lg font-bold text-[hsl(191,100%,50%)]">
          {service.price} BDT
        </span>
      </div>
      <h3 className="text-base font-semibold text-[hsl(193,100%,92%)] mb-2">{service.name}</h3>
      <p className="text-sm text-[hsl(193,40%,60%)] leading-relaxed">{service.description}</p>
    </div>
  )
}

function AgentStatusIndicator({ isActive, agentName }: { isActive: boolean; agentName: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[hsl(193,40%,20%)] bg-[hsl(203,100%,10%)]/60 backdrop-blur-sm text-xs">
      <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-[hsl(191,100%,50%)] shadow-[0_0_6px_rgba(0,213,255,0.6)] animate-pulse' : 'bg-[hsl(193,40%,30%)]'}`} />
      <span className="text-[hsl(193,40%,60%)]">{agentName}</span>
      {isActive && <span className="text-[hsl(191,100%,50%)]">Processing...</span>}
    </div>
  )
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState('')
  const chatEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSessionId('session_' + Date.now().toString())
  }, [])

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, showSampleData])

  const displayMessages = showSampleData && messages.length === 0 ? SAMPLE_MESSAGES : messages

  const handleSendMessage = async () => {
    const trimmed = inputValue.trim()
    if (!trimmed || isLoading) return

    const userMsg: ChatMessage = {
      id: 'user-' + Date.now().toString(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages(prev => [...prev, userMsg])
    setInputValue('')
    setIsLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(trimmed, AGENT_ID, {
        user_id: 'user',
        session_id: sessionId,
      })

      const aiResponse = result?.response?.result?.response ?? result?.response?.message ?? 'I received your message but could not generate a detailed response. Please try again.'
      const recommendation = result?.response?.result?.service_recommendation ?? ''
      const category = result?.response?.result?.category ?? ''

      const assistantMsg: ChatMessage = {
        id: 'assistant-' + Date.now().toString(),
        role: 'assistant',
        content: typeof aiResponse === 'string' ? aiResponse : JSON.stringify(aiResponse),
        serviceRecommendation: typeof recommendation === 'string' ? recommendation : '',
        category: typeof category === 'string' ? category : '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }

      setMessages(prev => [...prev, assistantMsg])
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: 'error-' + Date.now().toString(),
        role: 'assistant',
        content: 'Sorry, something went wrong while processing your request. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-gradient-to-b from-[#00111f] via-[#002d46] to-[#00395c] text-[hsl(193,100%,92%)]">
        {/* Top Bar */}
        <div className="sticky top-0 z-50 border-b border-[hsl(193,40%,20%)]/60 bg-[#00111f]/80 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00d5ff] to-[#00e6ff] flex items-center justify-center">
                <FiGlobe className="w-4 h-4 text-[#00111f]" />
              </div>
              <span className="font-bold text-sm sm:text-base text-[hsl(193,100%,92%)]">Union Digital Service</span>
            </div>
            <div className="flex items-center gap-3">
              <AgentStatusIndicator isActive={!!activeAgentId} agentName="AI Assistant" />
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-[hsl(193,40%,60%)] hidden sm:inline">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                  className="data-[state=checked]:bg-[hsl(191,100%,50%)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#00d5ff]/5 blur-[120px]" />
            <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-[#00e6ff]/3 blur-[80px]" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[hsl(191,100%,50%)]/20 bg-[hsl(191,100%,50%)]/5 text-[hsl(191,100%,50%)] text-xs font-medium mb-6">
              <FiZap className="w-3 h-3" />
              Smart Digital Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
              <span className="text-[hsl(193,100%,92%)]">Union </span>
              <span className="bg-gradient-to-r from-[#00d5ff] to-[#00e6ff] bg-clip-text text-transparent">Digital Service</span>
            </h1>
            <p className="text-lg sm:text-xl text-[hsl(193,40%,60%)] max-w-2xl mx-auto mb-8">
              Smart Digital Platform for Modern Bangladesh
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-[hsl(193,40%,60%)]">
              <div className="flex items-center gap-2">
                <FiShield className="w-4 h-4 text-[hsl(191,100%,50%)]" />
                <span>Secure & Reliable</span>
              </div>
              <div className="flex items-center gap-2">
                <FiZap className="w-4 h-4 text-[hsl(191,100%,50%)]" />
                <span>12 Premium Services</span>
              </div>
              <div className="flex items-center gap-2">
                <FiActivity className="w-4 h-4 text-[hsl(191,100%,50%)]" />
                <span>AI-Powered Support</span>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[hsl(193,100%,92%)] mb-3">Our Services</h2>
            <p className="text-sm text-[hsl(193,40%,60%)] max-w-xl mx-auto">
              Premium digital solutions starting from just 192 BDT. Quality you can trust, prices you can afford.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {SERVICES.map((service, idx) => (
              <ServiceCard key={idx} service={service} />
            ))}
          </div>
        </section>

        <Separator className="max-w-7xl mx-auto bg-[hsl(193,40%,20%)]/40" />

        {/* Chat Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[hsl(191,100%,50%)]/20 bg-[hsl(191,100%,50%)]/5 text-[hsl(191,100%,50%)] text-xs font-medium mb-4">
              <BiBot className="w-3.5 h-3.5" />
              AI Assistant
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[hsl(193,100%,92%)] mb-2">How can we help you?</h2>
            <p className="text-sm text-[hsl(193,40%,60%)]">
              Ask about our services, pricing, or get personalized recommendations.
            </p>
          </div>

          <div className="rounded-xl border border-[hsl(193,40%,20%)] bg-[hsl(203,100%,10%)]/60 backdrop-blur-md overflow-hidden shadow-[0_0_40px_rgba(0,213,255,0.06)]">
            {/* Chat Messages */}
            <div ref={chatContainerRef} className="h-[420px] overflow-y-auto p-4 sm:p-6 space-y-4">
              {displayMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[hsl(191,100%,50%)]/10 flex items-center justify-center mb-4">
                    <FiMessageCircle className="w-8 h-8 text-[hsl(191,100%,50%)]" />
                  </div>
                  <h3 className="text-base font-semibold text-[hsl(193,100%,92%)] mb-2">Start a Conversation</h3>
                  <p className="text-sm text-[hsl(193,40%,60%)] max-w-sm">
                    Ask about our digital services, pricing, or request a personalized recommendation for your business needs.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4 justify-center">
                    {['What services do you offer?', 'Show me pricing', 'I need cybersecurity help'].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => {
                          setInputValue(suggestion)
                        }}
                        className="px-3 py-1.5 rounded-full border border-[hsl(193,40%,20%)] bg-[hsl(203,100%,10%)]/40 text-xs text-[hsl(193,40%,60%)] hover:text-[hsl(191,100%,50%)] hover:border-[hsl(191,100%,50%)]/30 transition-colors duration-200"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {displayMessages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] sm:max-w-[75%] ${msg.role === 'user' ? 'order-1' : 'order-1'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      {msg.role === 'assistant' && (
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#00d5ff] to-[#00e6ff] flex items-center justify-center flex-shrink-0">
                          <BiBot className="w-3 h-3 text-[#00111f]" />
                        </div>
                      )}
                      <span className="text-[10px] text-[hsl(193,40%,50%)]">{msg.timestamp}</span>
                      {msg.role === 'user' && (
                        <div className="w-5 h-5 rounded-full bg-[hsl(193,40%,25%)] flex items-center justify-center flex-shrink-0">
                          <FiUser className="w-3 h-3 text-[hsl(193,100%,92%)]" />
                        </div>
                      )}
                    </div>
                    <div
                      className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-[#00d5ff]/20 to-[#00e6ff]/10 border border-[#00d5ff]/20 text-[hsl(193,100%,92%)]'
                          : 'bg-[hsl(203,60%,12%)] border border-[hsl(193,40%,18%)] text-[hsl(193,100%,88%)]'
                      }`}
                    >
                      {msg.role === 'assistant' ? renderMarkdown(msg.content) : <p>{msg.content}</p>}
                    </div>

                    {/* Category Badge */}
                    {msg.role === 'assistant' && msg.category && msg.category.length > 0 && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px] py-0 px-2 border-[hsl(191,100%,50%)]/25 text-[hsl(191,100%,50%)] bg-[hsl(191,100%,50%)]/5">
                          {msg.category.replace('_', ' ')}
                        </Badge>
                      </div>
                    )}

                    {/* Service Recommendation */}
                    {msg.role === 'assistant' && msg.serviceRecommendation && msg.serviceRecommendation.length > 0 && (
                      <div className="mt-2 rounded-lg border border-[hsl(191,100%,50%)]/25 bg-[hsl(191,100%,50%)]/5 p-3">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <HiOutlineSparkles className="w-3.5 h-3.5 text-[hsl(191,100%,50%)]" />
                          <span className="text-[11px] font-semibold text-[hsl(191,100%,50%)]">Recommendation</span>
                        </div>
                        <p className="text-xs text-[hsl(193,100%,85%)] leading-relaxed">{msg.serviceRecommendation}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[75%]">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#00d5ff] to-[#00e6ff] flex items-center justify-center">
                        <BiBot className="w-3 h-3 text-[#00111f]" />
                      </div>
                      <span className="text-[10px] text-[hsl(193,40%,50%)]">typing...</span>
                    </div>
                    <div className="rounded-xl px-4 py-3 bg-[hsl(203,60%,12%)] border border-[hsl(193,40%,18%)]">
                      <div className="flex items-center gap-2">
                        <FiLoader className="w-4 h-4 text-[hsl(191,100%,50%)] animate-spin" />
                        <span className="text-sm text-[hsl(193,40%,60%)]">Thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="border-t border-[hsl(193,40%,20%)]/60 p-3 sm:p-4 bg-[hsl(203,100%,8%)]/60">
              <div className="flex items-center gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about our services, pricing, or get a recommendation..."
                  disabled={isLoading}
                  className="flex-1 bg-[hsl(203,60%,12%)] border-[hsl(193,40%,20%)] text-[hsl(193,100%,92%)] placeholder:text-[hsl(193,40%,40%)] focus-visible:ring-[hsl(191,100%,50%)]/30 focus-visible:border-[hsl(191,100%,50%)]/40"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-gradient-to-r from-[#00d5ff] to-[#00e6ff] text-[#00111f] hover:from-[#00e6ff] hover:to-[#00d5ff] shadow-[0_0_15px_rgba(0,213,255,0.2)] disabled:opacity-40 disabled:shadow-none px-4"
                >
                  {isLoading ? (
                    <FiLoader className="w-4 h-4 animate-spin" />
                  ) : (
                    <FiSend className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Agent Info Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="rounded-lg border border-[hsl(193,40%,20%)]/40 bg-[hsl(203,100%,10%)]/40 backdrop-blur-sm p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[hsl(191,100%,50%)]/10 flex items-center justify-center">
                  <FiCpu className="w-4 h-4 text-[hsl(191,100%,50%)]" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[hsl(193,100%,92%)]">Union Digital Service Assistant</p>
                  <p className="text-[10px] text-[hsl(193,40%,50%)]">AI-powered customer support and service discovery</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-[hsl(191,100%,50%)] shadow-[0_0_6px_rgba(0,213,255,0.6)] animate-pulse' : 'bg-green-500'}`} />
                <span className="text-[10px] text-[hsl(193,40%,60%)]">{activeAgentId ? 'Processing' : 'Ready'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[hsl(193,40%,20%)]/30 bg-[#00111f]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#00d5ff] to-[#00e6ff] flex items-center justify-center">
                  <FiGlobe className="w-3 h-3 text-[#00111f]" />
                </div>
                <span className="text-xs font-medium text-[hsl(193,100%,92%)]">Union Digital Service</span>
              </div>
              <p className="text-[11px] text-[hsl(193,40%,50%)]">
                2026 Union Digital Service | All Rights Reserved
              </p>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
