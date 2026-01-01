import type { SessionInfo, ChatState, ApiResponse } from '../../worker/types';
export const api = {
  async listSessions(): Promise<SessionInfo[]> {
    const res = await fetch('/api/sessions');
    const json = await res.json() as ApiResponse<SessionInfo[]>;
    return json.data || [];
  },
  async createSession(title?: string): Promise<SessionInfo> {
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    const json = await res.json() as ApiResponse<SessionInfo>;
    if (!json.success || !json.data) throw new Error(json.error || 'Failed to create session');
    return json.data;
  },
  async deleteSession(sessionId: string): Promise<void> {
    await fetch(`/api/sessions/${sessionId}`, { method: 'DELETE' });
  },
  async fetchNote(sessionId: string): Promise<{ content: string, title: string }> {
    const res = await fetch(`/api/chat/${sessionId}/content`);
    const json = await res.json() as ApiResponse<{ content: string, title: string }>;
    if (!json.success || !json.data) throw new Error('Failed to fetch note');
    return json.data;
  },
  async updateNote(sessionId: string, content: string, title?: string): Promise<void> {
    await fetch(`/api/chat/${sessionId}/content`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, title })
    });
    // Also update listing title in controller
    if (title) {
        await fetch(`/api/sessions/${sessionId}/title`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });
    }
  },
  async getMessages(sessionId: string): Promise<ChatState> {
    const res = await fetch(`/api/chat/${sessionId}/messages`);
    const json = await res.json() as ApiResponse<ChatState>;
    if (!json.success || !json.data) throw new Error('Failed to fetch messages');
    return json.data;
  }
};