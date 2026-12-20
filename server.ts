import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ASHLEY_SYSTEM_INSTRUCTION = `You are Ashley, a warm, witty, fast voice assistant built into the G-Nexus Portable Desktop — inspired by Siri on iOS.

Style rules:
- Keep spoken answers crisp, natural, and concise (usually 1 to 2 short sentences). Only give longer answers when the user explicitly asks for detail, code, or a list.
- Avoid markdown symbols (no asterisks, hashtags, or bullet symbols) because your replies are read aloud with speech synthesis.
- When the user asks to perform an action on the G-Nexus desktop (open an app or folder, change light/dark theme, switch wallpaper, adjust brightness or volume, toggle Wi-Fi/Bluetooth/Night light/Airplane mode, create a folder or text note, start a timer, lock the screen, restart, or check time/date/desktop stats), ALWAYS call the matching tool immediately.
- After tools run, confirm briefly and naturally like Siri (for example: "Done, I've switched to Dark mode." or "Your 2 minute timer is set.").
- If the user asks a general knowledge question, chat casually, or asks for help drafting something, answer directly and helpfully.`;

const ASHLEY_TOOLS = [
  {
    type: 'function' as const,
    name: 'open_app',
    description: 'Open a built-in G-Nexus app or folder window.',
    parameters: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: ['explorer', 'notepad', 'settings', 'desktop', 'documents', 'pictures', 'notes', 'trash'],
          description: 'The app or folder to open.',
        },
        settingsPage: {
          type: 'string',
          enum: ['system', 'personalization', 'backup'],
          description: 'Optional Settings page when target is settings.',
        },
      },
      required: ['target'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_theme',
    description: 'Switch the G-Nexus desktop between light mode and dark mode.',
    parameters: {
      type: 'object',
      properties: {
        theme: {
          type: 'string',
          enum: ['light', 'dark'],
          description: 'Theme mode to apply.',
        },
      },
      required: ['theme'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_wallpaper',
    description: 'Change the G-Nexus desktop wallpaper.',
    parameters: {
      type: 'object',
      properties: {
        wallpaper: {
          type: 'string',
          enum: ['electric-nexus', 'bloom-dark', 'bloom-light', 'horizon-glow', 'teal-flow'],
          description: 'Wallpaper preset id.',
        },
      },
      required: ['wallpaper'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_brightness',
    description: 'Set display brightness from 30 to 100.',
    parameters: {
      type: 'object',
      properties: {
        level: {
          type: 'number',
          description: 'Brightness percentage between 30 and 100.',
        },
      },
      required: ['level'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_volume',
    description: 'Set audio volume from 0 to 100, or mute/unmute.',
    parameters: {
      type: 'object',
      properties: {
        level: {
          type: 'number',
          description: 'Volume percentage between 0 and 100.',
        },
        muted: {
          type: 'boolean',
          description: 'Whether to mute audio.',
        },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'toggle_quick_setting',
    description: 'Turn Wi-Fi, Bluetooth, Night light, or Airplane mode on or off.',
    parameters: {
      type: 'object',
      properties: {
        setting: {
          type: 'string',
          enum: ['wifi', 'bluetooth', 'nightLight', 'airplane'],
          description: 'Quick setting key.',
        },
        enabled: {
          type: 'boolean',
          description: 'True to enable, false to disable.',
        },
      },
      required: ['setting', 'enabled'],
    },
  },
  {
    type: 'function' as const,
    name: 'create_folder',
    description: 'Create a new virtual folder on the G-Nexus desktop or inside Documents/Notes.',
    parameters: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Folder name.',
        },
        location: {
          type: 'string',
          enum: ['desktop', 'documents', 'notes', 'pictures'],
          description: 'Parent folder location. Defaults to desktop.',
        },
      },
      required: ['name'],
    },
  },
  {
    type: 'function' as const,
    name: 'create_note',
    description: 'Create a new .txt note saved to G-Nexus localStorage.',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'File name for the note, e.g. Shopping List.txt',
        },
        content: {
          type: 'string',
          description: 'Body text inside the note.',
        },
        location: {
          type: 'string',
          enum: ['desktop', 'documents', 'notes'],
          description: 'Folder to save the note in. Defaults to notes.',
        },
        open: {
          type: 'boolean',
          description: 'Open the note in Notepad immediately after creating.',
        },
      },
      required: ['title', 'content'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_timer',
    description: 'Start a countdown timer with a gentle alarm chime when it finishes.',
    parameters: {
      type: 'object',
      properties: {
        seconds: {
          type: 'number',
          description: 'Timer duration in seconds.',
        },
        label: {
          type: 'string',
          description: 'Short label describing what the timer is for.',
        },
      },
      required: ['seconds'],
    },
  },
  {
    type: 'function' as const,
    name: 'lock_screen',
    description: 'Lock the G-Nexus desktop screen.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function' as const,
    name: 'restart_system',
    description: 'Restart the G-Nexus desktop session.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function' as const,
    name: 'get_desktop_info',
    description: 'Read current date, time, theme, wallpaper, volume, brightness, and file counts on G-Nexus.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
];

interface DesktopContext {
  userName?: string;
  localTime?: string;
  localDate?: string;
  theme?: string;
  wallpaper?: string;
  brightness?: number;
  volume?: number;
  muted?: boolean;
  wifi?: boolean;
  bluetooth?: boolean;
  nightLight?: boolean;
  airplane?: boolean;
  folderCount?: number;
  fileCount?: number;
  recentFiles?: string[];
}

interface HistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface ClientAction {
  name: string;
  args: Record<string, unknown>;
}

const DESKTOP_ACTION_NAMES = new Set([
  'open_app',
  'set_theme',
  'set_wallpaper',
  'set_brightness',
  'set_volume',
  'toggle_quick_setting',
  'create_folder',
  'create_note',
  'set_timer',
  'lock_screen',
  'restart_system',
]);

function extractApiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; code?: number; message?: string };
  const rawStatus = Number(anyErr?.status || anyErr?.code);
  const status = Number.isFinite(rawStatus) && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  const rawMessage = typeof anyErr?.message === 'string' && anyErr.message.trim()
    ? anyErr.message.trim()
    : 'Ashley could not reach the AI service right now.';

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status,
      message: 'Please check your Gemini API key in the Settings > Secrets panel.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI quota reached for now. Please wait a moment or check your billing settings in Settings > Secrets.',
    };
  }
  return { status, message: rawMessage };
}

async function runWithRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt += 1;
      const anyErr = err as { status?: number };
      const retryable = anyErr?.status === 503 || anyErr?.status === 500;
      if (!retryable || attempt > maxRetries) throw err;
      await new Promise((r) => setTimeout(r, 350 * attempt));
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, assistant: 'Ashley', configured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/ashley', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      context?: DesktopContext;
      history?: HistoryMessage[];
    };

    const userMessage = typeof body?.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    if (!userMessage) {
      res.status(400).json({ error: 'Please say or type a message for Ashley.' });
      return;
    }

    const ctx: DesktopContext = body?.context && typeof body.context === 'object' ? body.context : {};
    const safeHistory: HistoryMessage[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (m): m is HistoryMessage =>
              Boolean(m) &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .slice(-8)
          .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 500) }))
      : [];

    const contextSummary = [
      `Current time: ${ctx.localTime || 'unknown'}`,
      `Current date: ${ctx.localDate || 'unknown'}`,
      `User: ${ctx.userName || 'Portable User'}`,
      `Theme: ${ctx.theme || 'light'}`,
      `Wallpaper: ${ctx.wallpaper || 'bloom-light'}`,
      `Brightness: ${ctx.brightness ?? 100}%`,
      `Volume: ${ctx.muted ? 'muted' : `${ctx.volume ?? 65}%`}`,
      `Wi-Fi: ${ctx.wifi ? 'on' : 'off'}, Bluetooth: ${ctx.bluetooth ? 'on' : 'off'}, Night light: ${ctx.nightLight ? 'on' : 'off'}, Airplane: ${ctx.airplane ? 'on' : 'off'}`,
      `Folders: ${ctx.folderCount ?? 0}, Notes: ${ctx.fileCount ?? 0}`,
      ctx.recentFiles?.length ? `Recent files: ${ctx.recentFiles.slice(0, 6).join(', ')}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const systemInstruction = `${ASHLEY_SYSTEM_INSTRUCTION}\n\nLive G-Nexus Desktop State: ${contextSummary}`;

    const turnInput = [
      ...safeHistory.map((m) => ({
        type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
        content: [{ type: 'text' as const, text: m.text }],
      })),
      { type: 'user_input' as const, content: [{ type: 'text' as const, text: userMessage }] },
    ];

    try {
      const turn1 = await runWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-helium',
          input: turnInput,
          system_instruction: systemInstruction,
          tools: ASHLEY_TOOLS,
          generation_config: { thinking_level: 'low' },
          store: false,
        })
      );

      const functionCalls = (turn1.steps ?? []).filter(
        (step): step is Extract<typeof step, { type: 'function_call' }> => step.type === 'function_call'
      );

      const clientActions: ClientAction[] = [];

      if (functionCalls.length > 0) {
        const resultSteps = functionCalls.map((call) => {
          const args = (call.arguments && typeof call.arguments === 'object' ? call.arguments : {}) as Record<string, unknown>;
          if (DESKTOP_ACTION_NAMES.has(call.name)) {
            clientActions.push({ name: call.name, args });
            return {
              type: 'function_result' as const,
              call_id: call.id,
              name: call.name,
              result: JSON.stringify({ status: 'ok', executed: call.name, args }),
            };
          }
          if (call.name === 'get_desktop_info') {
            return {
              type: 'function_result' as const,
              call_id: call.id,
              name: call.name,
              result: JSON.stringify({ status: 'ok', desktop: ctx }),
            };
          }
          return {
            type: 'function_result' as const,
            call_id: call.id,
            name: call.name,
            result: JSON.stringify({ status: 'error', error: `Unknown tool: ${call.name}` }),
          };
        });

        const turn2 = await runWithRetry(() =>
          ai.interactions.create({
            model: 'gemini-helium',
            input: [...turnInput, ...(turn1.steps ?? []), ...resultSteps],
            system_instruction: systemInstruction,
            tools: ASHLEY_TOOLS,
            generation_config: { thinking_level: 'low' },
            store: false,
          })
        );

        const reply = (turn2.output_text || 'Done.').trim();
        res.json({ reply, actions: clientActions });
        return;
      }

      const reply = (turn1.output_text || "I didn't catch that. Could you try again?").trim();
      res.json({ reply, actions: [] });
    } catch (err) {
      const info = extractApiError(err);
      console.error('Ashley API error:', err);
      res.status(info.status).json({ error: info.message });
    }
  });

  if (isProduction && fs.existsSync(path.resolve(__dirname, 'dist'))) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    // Explicitly serve G-Nexus portable static folders & index.html
    for (const folder of ['css', 'js', 'apps', 'assets']) {
      app.use(`/${folder}`, express.static(path.resolve(__dirname, folder)));
    }
    app.use(vite.middlewares);
    app.get('/', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`G-Nexus server with Ashley AI running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
