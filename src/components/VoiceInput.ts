import { getState, setState } from '../core/StateManager';

export interface VoiceInputCallbacks {
  onResult: (text: string) => void;
}

export class VoiceInput {
  private container: HTMLElement;
  private callbacks: VoiceInputCallbacks;
  private recognition: SpeechRecognition | null = null;
  private listening = false;
  private canvasEl!: HTMLCanvasElement;
  private analyser: AnalyserNode | null = null;
  private audioCtx: AudioContext | null = null;
  private animationId = 0;

  constructor(container: HTMLElement, callbacks: VoiceInputCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.build();
    this.initSpeech();
  }

  private build(): void {
    this.container.innerHTML = `
      <div class="voice-input-wrap">
        <canvas class="voice-visualizer" id="voice-viz" width="200" height="60"></canvas>
        <button class="voice-mic-btn" id="voice-mic" title="点击提问">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
            <path d="M19 10v1a7 7 0 0 1-14 0v-1"/>
            <line x1="12" y1="19" x2="12" y2="23"/>
          </svg>
        </button>
        <span class="voice-status" id="voice-status">点击麦克风提问</span>
        <label class="voice-mode-toggle">
          <input type="checkbox" id="voice-mode" ${getState().demoMode === 'live' ? 'checked' : ''}>
          <span>实时语音</span>
        </label>
      </div>
    `;

    this.canvasEl = this.container.querySelector('#voice-viz')!;

    this.container.querySelector('#voice-mic')?.addEventListener('click', () => {
      if (getState().demoMode === 'live') {
        this.toggleListening();
      } else {
        this.simulateVoice();
      }
    });

    this.container.querySelector('#voice-mode')?.addEventListener('change', (e) => {
      const mode = (e.target as HTMLInputElement).checked ? 'live' : 'simulation';
      setState({ demoMode: mode });
      const status = this.container.querySelector('#voice-status')!;
      status.textContent = mode === 'live' ? '实时语音模式（需要浏览器授权麦克风）' : '模拟模式（点击麦克风演示）';
    });
  }

  private initSpeech(): void {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'zh-CN';
    this.recognition.continuous = false;
    this.recognition.interimResults = true;

    this.recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      const status = this.container.querySelector('#voice-status')!;
      if (final) {
        status.textContent = `"${final}"`;
        this.callbacks.onResult(final);
      } else if (interim) {
        status.textContent = `正在识别: ${interim}`;
      }
    };

    this.recognition.onerror = () => {
      this.stopListening();
      const status = this.container.querySelector('#voice-status')!;
      status.textContent = '识别失败，请重试（或切换到模拟模式）';
    };

    this.recognition.onend = () => {
      this.stopListening();
    };
  }

  private async toggleListening(): Promise<void> {
    if (this.listening) {
      this.stopListening();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.startListening(stream);
    } catch {
      const status = this.container.querySelector('#voice-status')!;
      status.textContent = '无法访问麦克风，请使用模拟模式';
    }
  }

  private startListening(stream: MediaStream): void {
    this.listening = true;
    const micBtn = this.container.querySelector('#voice-mic')!;
    micBtn.classList.add('listening');

    // Audio visualization
    this.audioCtx = new AudioContext();
    const source = this.audioCtx.createMediaStreamSource(stream);
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 64;
    source.connect(this.analyser);
    this.drawVisualizer();

    this.recognition?.start();
    const status = this.container.querySelector('#voice-status')!;
    status.textContent = '正在聆听...';
  }

  private stopListening(): void {
    this.listening = false;
    const micBtn = this.container.querySelector('#voice-mic')!;
    micBtn.classList.remove('listening');
    this.recognition?.stop();
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.audioCtx?.close();
    this.audioCtx = null;
    this.analyser = null;
    this.drawIdleLine();
  }

  private drawVisualizer(): void {
    if (!this.analyser) return;
    const ctx = this.canvasEl.getContext('2d')!;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    const draw = () => {
      this.animationId = requestAnimationFrame(draw);
      this.analyser!.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
      const barWidth = 3;
      const gap = 2;
      const total = barWidth + gap;
      const startX = (this.canvasEl.width - dataArray.length * total) / 2;
      dataArray.forEach((v, i) => {
        const h = (v / 255) * 40;
        ctx.fillStyle = `rgba(0, 180, 216, ${0.3 + v / 255 * 0.7})`;
        ctx.fillRect(startX + i * total, (this.canvasEl.height - h) / 2, barWidth, Math.max(h, 1));
      });
    };
    draw();
  }

  private drawIdleLine(): void {
    const ctx = this.canvasEl.getContext('2d')!;
    ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
    ctx.beginPath();
    ctx.moveTo(0, this.canvasEl.height / 2);
    ctx.lineTo(this.canvasEl.width, this.canvasEl.height / 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.stroke();
  }

  private simulateVoice(): void {
    const status = this.container.querySelector('#voice-status')!;
    const micBtn = this.container.querySelector('#voice-mic')!;
    micBtn.classList.add('listening');
    status.textContent = '正在聆听...（模拟）';

    const questions = [
      '古贤水库当前库容是多少？',
      '未来48小时来水风险如何？',
      '当前风险等级最高的区域是哪里？',
    ];
    const question = questions[Math.floor(Math.random() * questions.length)];

    // Simulate recognition with typing effect
    let i = 0;
    const tick = () => {
      if (i < question.length) {
        i++;
        status.textContent = `正在识别: ${question.substring(0, i)}`;
        setTimeout(tick, 80);
      } else {
        status.textContent = `"${question}"`;
        micBtn.classList.remove('listening');
        this.callbacks.onResult(question);
      }
    };
    setTimeout(tick, 400);
  }
}

// Inject voice styles
export function injectVoiceStyles(): void {
  if (document.getElementById('voice-styles')) return;
  const style = document.createElement('style');
  style.id = 'voice-styles';
  style.textContent = `
    .voice-input-wrap {
      display: flex; align-items: center; gap: 1rem;
      padding: 0.8rem 1.2rem;
      background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px;
    }
    .voice-visualizer {
      width: 120px; height: 40px;
      border-radius: 8px;
      background: rgba(0,0,0,0.2);
    }
    .voice-mic-btn {
      width: 48px; height: 48px;
      border-radius: 50%;
      border: 2px solid var(--accent-dim);
      background: transparent;
      color: var(--accent);
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.3s ease;
      flex-shrink: 0;
    }
    .voice-mic-btn:hover {
      border-color: var(--accent);
      box-shadow: 0 0 20px rgba(0,180,216,0.3);
    }
    .voice-mic-btn.listening {
      background: rgba(0,180,216,0.15);
      border-color: var(--accent);
      box-shadow: 0 0 30px rgba(0,180,216,0.5);
      animation: pulse-glow 2s ease-in-out infinite;
    }
    .voice-status {
      font-size: 0.9rem; color: var(--text-secondary);
      flex: 1; min-width: 0;
    }
    .voice-mode-toggle {
      display: flex; align-items: center; gap: 0.3rem;
      font-size: 0.75rem; color: var(--text-dim);
      cursor: pointer; flex-shrink: 0;
    }
    .voice-mode-toggle input {
      accent-color: var(--accent);
    }
  `;
  document.head.appendChild(style);
}
