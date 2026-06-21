import { ParsedItem, ParseResult, TaskType } from '../types';

// In production, this should hit YOUR backend, which holds the API key.
// Hardcoding the key in the app exposes it to anyone who decompiles the binary.
const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY ?? '';

const SYSTEM_PROMPT = `You are a parser that extracts structured tasks from voice transcripts.

Given a user's voice note, identify each distinct actionable item and return a JSON array.

For each item, classify it as one of:
- "todo": A general task with no specific time
- "event": A calendar event with a specific date/time (meetings, appointments)
- "remind": A reminder tied to a specific time/deadline

Return ONLY valid JSON. No markdown, no prose, no code fences. Format:
{
  "items": [
    {
      "type": "todo" | "event" | "remind",
      "title": "Short imperative phrase, max 50 chars",
      "detail": "Human-readable summary including date/time if any",
      "dueDate": "ISO 8601 datetime if applicable, else null",
      "reminderTime": "ISO 8601 datetime for remind type, else null",
      "startTime": "ISO 8601 datetime for event type, else null",
      "endTime": "ISO 8601 datetime for event type, else null"
    }
  ]
}

Rules:
- Resolve relative dates ("tomorrow", "next Tuesday") using the provided current date
- If no time given for a reminder, default to a sensible time (e.g. morning = 9 AM, evening = 6 PM)
- Keep titles concise and action-oriented
- If something is ambiguous, prefer "todo"`;

export async function parseTranscript(transcript: string): Promise<ParseResult> {
  if (!transcript || transcript.trim().length === 0) {
    return { items: [], rawTranscript: transcript };
  }

  const now = new Date().toISOString();

  // If no API key set, fall back to local heuristic parsing
  if (!ANTHROPIC_API_KEY) {
    console.warn('[AI] No API key set, using fallback parser');
    return fallbackParse(transcript);
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: `Current datetime: ${now}\n\nTranscript: "${transcript}"`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`API error ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    // Strip any accidental code fences just in case
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      items: parsed.items || [],
      rawTranscript: transcript,
    };
  } catch (err) {
    console.error('[AI] Parse failed, falling back:', err);
    return fallbackParse(transcript);
  }
}

/** Extract a specific clock time from text, e.g. "2:35 PM", "14:35", "3pm" */
function extractClockTime(text: string): { hours: number; minutes: number } | null {
  // "2:35 PM" or "2:35pm"
  const hhmm = text.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)\b/i);
  if (hhmm) {
    let h = parseInt(hhmm[1], 10);
    const m = parseInt(hhmm[2], 10);
    const ampm = hhmm[3].toLowerCase();
    if (ampm === 'pm' && h !== 12) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
    return { hours: h, minutes: m };
  }
  // "3 PM" or "3pm"
  const hOnly = text.match(/\b(\d{1,2})\s*(am|pm)\b/i);
  if (hOnly) {
    let h = parseInt(hOnly[1], 10);
    const ampm = hOnly[2].toLowerCase();
    if (ampm === 'pm' && h !== 12) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
    return { hours: h, minutes: 0 };
  }
  // 24h "14:35"
  const h24 = text.match(/\b([01]\d|2[0-3]):([0-5]\d)\b/);
  if (h24) {
    return { hours: parseInt(h24[1], 10), minutes: parseInt(h24[2], 10) };
  }
  return null;
}

/**
 * Heuristic fallback when API is unavailable.
 * Splits on common task delimiters, detects type, and resolves basic relative dates/times.
 */
function fallbackParse(transcript: string): ParseResult {
  const segments = transcript
    .split(/(?:,\s*and\s+|,\s*oh and\s+|,\s*also\s+|\.\s+|;\s+)/i)
    .map(s => s.trim())
    .filter(s => s.length > 3);

  const items: ParsedItem[] = segments.map(segment => {
    const lower = segment.toLowerCase();
    let type: TaskType = 'todo';
    let dueDate: string | undefined;
    let reminderTime: string | undefined;
    let startTime: string | undefined;

    const now = new Date();
    const hasToday = /\btoday\b|\btonight\b|\bthis evening\b/.test(lower);
    const hasTomorrow = /\btomorrow\b/.test(lower);
    const baseDay = hasTomorrow
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      : hasToday
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
      : null;

    let resolvedDate: Date | undefined;
    if (baseDay) {
      const clock = extractClockTime(segment);
      if (clock) {
        baseDay.setHours(clock.hours, clock.minutes, 0, 0);
      } else {
        // default: morning for events, evening for reminders
        const isEvening = /\btonight\b|\bevening\b/.test(lower);
        baseDay.setHours(isEvening ? 18 : 9, 0, 0, 0);
      }
      resolvedDate = baseDay;
    }

    if (/\bremind\b|\bdon't forget\b/.test(lower)) {
      type = 'remind';
      reminderTime = resolvedDate?.toISOString();
    } else if (/\bappointment\b|\bmeeting\b|\bbook\b|\bschedule\b|\bevent\b|\bcalendar\b/.test(lower)) {
      type = 'event';
      startTime = resolvedDate?.toISOString();
      dueDate = resolvedDate?.toISOString();
    }

    const typeLabel = type === 'remind' ? 'Reminder' : type === 'event' ? 'Calendar' : 'Todo';
    const dateLabel = resolvedDate
      ? resolvedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
        ' · ' + resolvedDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      : 'No date';

    const title = segment
      .replace(/^(remind me to\s+|don't forget to\s+|and\s+|oh and\s+|also\s+)/i, '')
      .replace(/^(book|schedule|create|add|set up)\s+(an?\s+)?/i, '')
      .trim()
      .slice(0, 80);

    return {
      type,
      title: title.charAt(0).toUpperCase() + title.slice(1),
      detail: `${typeLabel} · ${dateLabel}`,
      dueDate,
      reminderTime,
      startTime,
    };
  });

  return { items, rawTranscript: transcript };
}
