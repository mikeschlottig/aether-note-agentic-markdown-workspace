# Cloudflare AI Chat Agent Template

[![[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mikeschlottig/aether-note-agentic-markdown-workspace)]](https://developers.cloudflare.com/workers/)

A production-ready full-stack chat application built on Cloudflare Workers. Features persistent multi-session conversations powered by Durable Objects, AI integration via Cloudflare AI Gateway (Gemini models), tool calling (web search, weather, extensible MCP tools), real-time streaming responses, and a modern React frontend with shadcn/ui.

Perfect for building AI-powered chatbots, assistants, or customer support apps with seamless edge deployment.

## ✨ Key Features

- **Multi-Session Chat**: Create, list, rename, and delete persistent chat sessions
- **AI-Powered Conversations**: Integrated with Cloudflare AI Gateway (supports Gemini 2.5 Flash/Pro)
- **Tool Calling**: Built-in web search (SerpAPI), weather lookup, and extensible Model Context Protocol (MCP) tools
- **Real-Time Streaming**: Server-sent events for instant response streaming
- **Modern UI**: React 18, Tailwind CSS, shadcn/ui components, dark mode, responsive design
- **Session Management**: Global session control plane with activity tracking
- **Type-Safe**: Full TypeScript support across frontend and Workers backend
- **Production-Ready**: Error handling, logging, CORS, health checks, client error reporting

## 🛠️ Tech Stack

- **Backend**: Cloudflare Workers, Durable Objects, Hono, OpenAI SDK, Agents SDK
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Tanstack Query, React Router
- **AI**: Cloudflare AI Gateway, Gemini models, Tool Calling
- **Tools**: SerpAPI (web search), MCP (extensible tools)
- **Build**: Bun, Wrangler, Vitest
- **UI/UX**: Lucide icons, Framer Motion, Sonner toasts

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)
- Cloudflare account with AI Gateway setup
- Optional: SerpAPI key for web search

### Installation

1. Clone the repo and navigate to the project directory
2. Install dependencies:
   ```
   bun install
   ```
3. Generate Worker types:
   ```
   bun run cf-typegen
   ```

### Local Development

1. Start the dev server:
   ```
   bun dev
   ```
   - Frontend: http://localhost:3000 (Vite)
   - Worker: Routed automatically via Vite proxy

2. Open http://localhost:3000 in your browser

### Configure Environment

Update `wrangler.jsonc` with your credentials:

```json
{
  "vars": {
    "CF_AI_BASE_URL": "https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/openai",
    "CF_AI_API_KEY": "{your_ai_gateway_token}",
    "SERPAPI_KEY": "{optional_serpapi_key}"
  }
}
```

## 📖 Usage

### Chat Sessions API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/sessions` | GET | List all sessions |
| `/api/sessions` | POST | Create new session `{title?, sessionId?, firstMessage?}` |
| `/api/sessions/:id` | DELETE | Delete session |
| `/api/sessions/:id/title` | PUT | Update title `{title}` |
| `/api/sessions/stats` | GET | Session stats |
| `/api/sessions` | DELETE | Clear all sessions |
| `/api/chat/:sessionId/chat` | POST | Send message `{message, model?, stream?}` |
| `/api/chat/:sessionId/messages` | GET | Get session state |
| `/api/chat/:sessionId/clear` | DELETE | Clear messages |
| `/api/chat/:sessionId/model` | POST | Update model `{model}` |

### Frontend Hooks

- `chatService.sendMessage()`: Send messages (streaming supported)
- `chatService.listSessions()`: Manage sessions
- Built-in error boundaries and client error reporting

## 🔧 Development

### Scripts

```bash
bun dev          # Development server
bun build        # Build for production
bun lint         # Lint codebase
bun preview      # Preview production build
bun run deploy   # Deploy to Cloudflare
```

### Project Structure

```
├── src/              # React frontend (Vite)
├── worker/           # Cloudflare Workers backend (Hono + Durable Objects)
├── shared/           # Shared types/utils (future)
├── tailwind.config.js # Styling config
└── wrangler.jsonc    # Worker deployment config
```

### Extending

- **Add Tools**: Extend `worker/tools.ts` or configure MCP servers in `worker/mcp-client.ts`
- **Custom Routes**: Add to `worker/userRoutes.ts`
- **UI Components**: Use shadcn/ui (`npx shadcn-ui@latest add <component>`)
- **AI Models**: Update `MODELS` in `src/lib/chat.ts`

## ☁️ Deployment

1. Configure `wrangler.jsonc` with your vars
2. Build and deploy:
   ```
   bun run deploy
   ```
3. Your app will be live at `https://{your-worker}.{account}.workers.dev`

**[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mikeschlottig/aether-note-agentic-markdown-workspace)**

### Custom Domain

```bash
wrangler deploy --env production
wrangler pages publish dist --project-name=your-app
```

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`bun dev`)
3. Commit changes (`bun lint`)
4. Push and open a PR

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

## 🙌 Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)
- [shadcn/ui](https://ui.shadcn.com/)

Built with ❤️ for the Cloudflare developer community.