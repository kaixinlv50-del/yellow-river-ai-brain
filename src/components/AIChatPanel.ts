import { matchScenario, getSuggestedQuestions } from '../data/chat-scenarios';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export class AIChatPanel {
  private container: HTMLElement;
  private messagesEl!: HTMLElement;
  private inputEl!: HTMLInputElement;
  private suggestEl!: HTMLElement;
  private messages: Message[] = [];
  private role: string;
  private typing = false;

  constructor(container: HTMLElement, role: string = 'leader') {
    this.container = container;
    this.role = role;
    this.build();
  }

  setRole(role: string): void {
    this.role = role;
    this.updateSuggestions();
  }

  private build(): void {
    this.container.innerHTML = `
      <div class="chat-panel scrollable">
        <div class="chat-messages" id="chat-messages">
          <div class="chat-welcome">
            <div class="chat-avatar">🤖</div>
            <p>您好！我是水利智能助手。请提出您的问题。</p>
          </div>
        </div>
        <div class="chat-suggestions" id="chat-suggestions"></div>
        <div class="chat-input-row">
          <input type="text" class="chat-input" id="chat-input"
                 placeholder="输入您的问题..." autocomplete="off" />
          <button class="btn primary chat-send" id="chat-send">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 8l12-6L8 14l-2-6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    this.messagesEl = this.container.querySelector('#chat-messages')!;
    this.inputEl = this.container.querySelector('#chat-input')! as HTMLInputElement;
    this.suggestEl = this.container.querySelector('#chat-suggestions')!;

    this.updateSuggestions();
    this.bindEvents();
  }

  private bindEvents(): void {
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    this.container.querySelector('#chat-send')?.addEventListener('click', () => {
      this.sendMessage();
    });

    this.suggestEl.addEventListener('click', (e) => {
      const chip = (e.target as HTMLElement).closest('.chat-chip') as HTMLElement;
      if (chip) {
        this.inputEl.value = chip.textContent || '';
        this.sendMessage();
      }
    });
  }

  private updateSuggestions(): void {
    const questions = getSuggestedQuestions(this.role);
    this.suggestEl.innerHTML = questions.map(q =>
      `<button class="chat-chip">${q}</button>`
    ).join('');
  }

  sendMessage(text?: string): void {
    if (this.typing) return;
    const input = text || this.inputEl.value.trim();
    if (!input) return;

    this.inputEl.value = '';
    this.addMessage({ role: 'user', text: input });

    const result = matchScenario(input, this.role);
    this.typing = true;

    this.showTyping();
    setTimeout(() => {
      this.removeTyping();
      this.addMessage({ role: 'assistant', text: result!.response });
      this.typing = false;
    }, 800 + Math.random() * 600);
  }

  private addMessage(msg: Message): void {
    this.messages.push(msg);
    const el = document.createElement('div');
    el.className = `chat-message chat-${msg.role}`;
    el.innerHTML = `
      <div class="chat-bubble">${this.formatText(msg.text)}</div>
    `;
    this.messagesEl.appendChild(el);
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;

    // Typewriter effect for assistant messages
    if (msg.role === 'assistant') {
      this.typewriter(el.querySelector('.chat-bubble')!);
    }
  }

  private formatText(text: string): string {
    return text
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  }

  private typewriter(el: HTMLElement): void {
    const fullText = el.innerHTML;
    const plainText = el.textContent || '';
    el.innerHTML = '';
    el.classList.add('typing');

    let i = 0;
    const speed = 30; // chars per tick
    const tick = () => {
      if (i < fullText.length) {
        i += speed;
        el.innerHTML = fullText.substring(0, i);
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        requestAnimationFrame(() => setTimeout(tick, 16));
      } else {
        el.classList.remove('typing');
      }
    };
    tick();
  }

  private showTyping(): void {
    const el = document.createElement('div');
    el.className = 'chat-message chat-assistant';
    el.id = 'typing-indicator';
    el.innerHTML = `<div class="chat-bubble typing-dots"><span></span><span></span><span></span></div>`;
    this.messagesEl.appendChild(el);
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
  }

  private removeTyping(): void {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }
}

// Inject chat styles
export function injectChatStyles(): void {
  if (document.getElementById('chat-styles')) return;
  const style = document.createElement('style');
  style.id = 'chat-styles';
  style.textContent = `
    .chat-panel {
      display: flex; flex-direction: column;
      height: 520px; max-height: 70vh;
      background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px;
      overflow: hidden;
    }
    .chat-messages {
      flex: 1; overflow-y: auto; padding: 1.2rem;
      display: flex; flex-direction: column; gap: 0.8rem;
    }
    .chat-welcome {
      text-align: center; color: var(--text-secondary);
      padding: 2rem 1rem;
    }
    .chat-avatar { font-size: 2.5rem; margin-bottom: 0.5rem; }
    .chat-message {
      display: flex; max-width: 85%;
    }
    .chat-user {
      align-self: flex-end;
    }
    .chat-assistant {
      align-self: flex-start;
    }
    .chat-bubble {
      padding: 0.7rem 1rem;
      border-radius: 12px;
      font-size: 0.9rem; line-height: 1.6;
      white-space: pre-line;
    }
    .chat-user .chat-bubble {
      background: rgba(0,180,216,0.15);
      border: 1px solid rgba(0,180,216,0.2);
      border-bottom-right-radius: 4px;
      color: var(--text-primary);
    }
    .chat-assistant .chat-bubble {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-bottom-left-radius: 4px;
      color: var(--text-primary);
    }
    .chat-bubble.typing::after {
      content: '▎'; animation: typewriter-cursor 0.8s infinite;
      color: var(--accent);
    }
    .typing-dots {
      display: flex; gap: 4px; padding: 0.8rem 1.2rem;
    }
    .typing-dots span {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--text-dim);
      animation: float 1.4s ease-in-out infinite;
    }
    .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
    .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
    .chat-suggestions {
      display: flex; flex-wrap: wrap; gap: 0.5rem;
      padding: 0.6rem 1rem; border-top: 1px solid rgba(255,255,255,0.04);
    }
    .chat-chip {
      padding: 0.35rem 0.9rem;
      border-radius: 16px;
      font-size: 0.8rem;
      background: rgba(0,180,216,0.08);
      border: 1px solid rgba(0,180,216,0.15);
      color: var(--accent);
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
      white-space: nowrap;
    }
    .chat-chip:hover {
      background: rgba(0,180,216,0.16);
      border-color: rgba(0,180,216,0.35);
    }
    .chat-input-row {
      display: flex; gap: 0.5rem;
      padding: 0.8rem 1rem;
      border-top: 1px solid rgba(255,255,255,0.06);
      background: rgba(0,0,0,0.15);
    }
    .chat-input {
      flex: 1;
      padding: 0.6rem 1rem;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.04);
      color: var(--text-primary);
      font-size: 0.9rem;
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s ease;
    }
    .chat-input:focus {
      border-color: var(--accent);
    }
    .chat-input::placeholder {
      color: var(--text-dim);
    }
    .chat-send {
      padding: 0.5rem 1rem;
    }
  `;
  document.head.appendChild(style);
}
