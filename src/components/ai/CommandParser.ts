/* ─────────────────────────────────────────────
 *  CommandParser — AI command parser module.
 *  Sends natural language to OpenRouter,
 *  returns structured JSON commands.
 *  This is NOT a React component.
 * ───────────────────────────────────────────── */

/* ── Types ── */

export type AIActionType =
  | 'highlight'
  | 'remove-highlight'
  | 'zoom'
  | 'label'
  | 'arrow'
  | 'polygon'
  | 'city-marker'
  | 'camera'
  | 'fade-out'
  | 'change-color';

export interface AICommand {
  action: AIActionType;
  target?: string;
  color?: string;
  opacity?: number;
  text?: string;
  from?: string;
  to?: string;
  style?: string;
  zoom?: number;
  rotation?: number;
  pitch?: number;
  time?: number;
}

/* ── System Prompt ── */

const SYSTEM_PROMPT = `You are a map command parser for MapLore, a cinematic map animation editor.
Parse the user's natural language command into structured JSON.

Available actions and their JSON format:

1. highlight: { action: "highlight", target: "COUNTRY_NAME", color: "#HEX", opacity: 0.7 }
2. remove-highlight: { action: "remove-highlight", target: "COUNTRY_NAME" }
3. zoom: { action: "zoom", target: "REGION/COUNTRY", zoom: NUMBER }
4. label: { action: "label", text: "LABEL_TEXT", target: "LOCATION_NAME" }
5. arrow: { action: "arrow", from: "LOCATION_A", to: "LOCATION_B", style: "straight|dashed|dotted" }
6. polygon: { action: "polygon", target: "AREA_DESCRIPTION", color: "#HEX" }
7. city-marker: { action: "city-marker", target: "CITY_NAME" }
8. camera: { action: "camera", rotation: NUMBER, pitch: NUMBER }
9. fade-out: { action: "fade-out", target: "ELEMENT_NAME", time: SECONDS }
10. change-color: { action: "change-color", target: "ELEMENT_NAME", color: "#HEX" }

Color name to hex mapping: red=#e74c3c, blue=#3498db, green=#2ecc71, orange=#f39c12, purple=#9b59b6, yellow=#f1c40f, pink=#e91e63, cyan=#1abc9c, white=#ffffff, black=#000000

Return ONLY valid JSON: { "commands": [...] }
Multiple commands are allowed in one response.
Always return a commands array even for single commands.`;

/* ── Constants ── */

const MAX_RETRIES = 2;
const TIMEOUT_MS = 15000;
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

/* ── Parse Command ── */

export async function parseCommand(userInput: string): Promise<AICommand[]> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      'OpenRouter API key not found. Set NEXT_PUBLIC_OPENROUTER_API_KEY in your .env.local'
    );
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://maplore.io',
          'X-Title': 'MapLore',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userInput },
          ],
          temperature: 0.1,
          max_tokens: 1024,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errBody = await response.text().catch(() => 'Unknown error');
        throw new Error(
          `OpenRouter API error (${response.status}): ${errBody}`
        );
      }

      const data = await response.json();

      // Validate response structure
      if (
        !data.choices ||
        !Array.isArray(data.choices) ||
        data.choices.length === 0
      ) {
        throw new Error('Invalid API response: no choices returned');
      }

      const content = data.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Invalid API response: empty content');
      }

      // Parse JSON content
      let parsed: { commands?: AICommand[] };
      try {
        parsed = JSON.parse(content);
      } catch {
        // Try to extract JSON from markdown code blocks
        const jsonMatch = content.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[1]);
        } else {
          throw new Error('Failed to parse AI response as JSON');
        }
      }

      // Validate commands array
      if (!parsed.commands || !Array.isArray(parsed.commands)) {
        throw new Error('AI response missing "commands" array');
      }

      // Validate each command has an action
      const validCommands = parsed.commands.filter(
        (cmd): cmd is AICommand =>
          cmd !== null &&
          typeof cmd === 'object' &&
          typeof cmd.action === 'string'
      );

      if (validCommands.length === 0) {
        throw new Error('No valid commands found in AI response');
      }

      return validCommands;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      // Don't retry on abort (timeout) or auth errors
      if (
        lastError.name === 'AbortError' ||
        lastError.message.includes('401') ||
        lastError.message.includes('403')
      ) {
        break;
      }

      // Wait before retry (exponential backoff)
      if (attempt < MAX_RETRIES) {
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * Math.pow(2, attempt))
        );
      }
    }
  }

  throw lastError || new Error('Failed to parse command');
}

/* ── Fallback: Simple local parser for common commands ── */

export function parseCommandLocal(input: string): AICommand[] {
  const lower = input.toLowerCase().trim();
  const commands: AICommand[] = [];

  const colorMap: Record<string, string> = {
    red: '#e74c3c',
    blue: '#3498db',
    green: '#2ecc71',
    orange: '#f39c12',
    purple: '#9b59b6',
    yellow: '#f1c40f',
    pink: '#e91e63',
    cyan: '#1abc9c',
    white: '#ffffff',
    black: '#000000',
  };

  // "highlight X in COLOR"
  const highlightMatch = lower.match(
    /highlight\s+(.+?)\s+in\s+(red|blue|green|orange|purple|yellow|pink|cyan|white|black|#[0-9a-f]{3,6})/i
  );
  if (highlightMatch) {
    const color = colorMap[highlightMatch[2]] || highlightMatch[2];
    commands.push({
      action: 'highlight',
      target: highlightMatch[1].trim(),
      color,
      opacity: 0.7,
    });
  }

  // "zoom to X"
  const zoomMatch = lower.match(/zoom\s+to\s+(.+)/);
  if (zoomMatch) {
    commands.push({
      action: 'zoom',
      target: zoomMatch[1].trim(),
      zoom: 5,
    });
  }

  // "add label X at Y"
  const labelMatch = lower.match(
    /add\s+label\s+[\"']?(.+?)[\"']?\s+at\s+(.+)/i
  );
  if (labelMatch) {
    commands.push({
      action: 'label',
      text: labelMatch[1].trim(),
      target: labelMatch[2].trim(),
    });
  }

  // "draw arrow from X to Y"
  const arrowMatch = lower.match(
    /draw\s+arrow\s+from\s+(.+?)\s+to\s+(.+)/i
  );
  if (arrowMatch) {
    commands.push({
      action: 'arrow',
      from: arrowMatch[1].trim(),
      to: arrowMatch[2].trim(),
      style: 'straight',
    });
  }

  if (commands.length === 0) {
    throw new Error(
      'Could not parse command locally. Please try rephrasing or check your API key for AI parsing.'
    );
  }

  return commands;
}
