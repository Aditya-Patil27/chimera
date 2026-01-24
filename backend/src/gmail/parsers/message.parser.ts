import { gmail_v1 } from 'googleapis';

export interface ParsedEmail {
  gmail_message_id: string;
  from_email: string;
  from_name: string;
  to_emails: string[];
  subject: string;
  body_text: string;
  body_html: string;
  timestamp: Date;
}

export interface ParsedThread {
  gmail_thread_id: string;
  subject: string;
  snippet: string;
  participants: string[];
  labels: string[];
  last_message_at: Date;
  unread: boolean;
  starred: boolean;
  messages: ParsedEmail[];
}

export function parseEmailAddress(header: string): { email: string; name: string } {
  const match = header.match(/^(?:"?([^"]*)"?\s)?<?([^>]+@[^>]+)>?$/);
  if (match) {
    return {
      name: match[1]?.trim() || '',
      email: match[2]?.trim() || header,
    };
  }
  return { email: header, name: '' };
}

export function getHeader(
  headers: gmail_v1.Schema$MessagePartHeader[] | undefined,
  name: string,
): string {
  return headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';
}

export function decodeBase64(data: string): string {
  if (!data) return '';
  // Gmail uses URL-safe base64
  const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
  try {
    return Buffer.from(base64, 'base64').toString('utf-8');
  } catch {
    return '';
  }
}

export function extractTextFromParts(
  parts: gmail_v1.Schema$MessagePart[] | undefined,
): { text: string; html: string } {
  let text = '';
  let html = '';

  if (!parts) return { text, html };

  for (const part of parts) {
    const mimeType = part.mimeType || '';

    if (mimeType === 'text/plain' && part.body?.data) {
      text += decodeBase64(part.body.data);
    } else if (mimeType === 'text/html' && part.body?.data) {
      html += decodeBase64(part.body.data);
    } else if (part.parts) {
      // Recursively extract from nested parts
      const nested = extractTextFromParts(part.parts);
      text += nested.text;
      html += nested.html;
    }
  }

  return { text, html };
}

export function parseMessage(message: gmail_v1.Schema$Message): ParsedEmail {
  const headers = message.payload?.headers;
  const fromHeader = getHeader(headers, 'From');
  const { email: from_email, name: from_name } = parseEmailAddress(fromHeader);

  const toHeader = getHeader(headers, 'To');
  const to_emails = toHeader
    .split(',')
    .map((addr) => parseEmailAddress(addr.trim()).email)
    .filter(Boolean);

  const subject = getHeader(headers, 'Subject');
  const dateHeader = getHeader(headers, 'Date');
  const timestamp = dateHeader ? new Date(dateHeader) : new Date();

  // Extract body
  let body_text = '';
  let body_html = '';

  const payload = message.payload;
  if (payload) {
    if (payload.body?.data) {
      // Simple message without parts
      const decoded = decodeBase64(payload.body.data);
      if (payload.mimeType === 'text/html') {
        body_html = decoded;
      } else {
        body_text = decoded;
      }
    } else if (payload.parts) {
      // Multipart message
      const extracted = extractTextFromParts(payload.parts);
      body_text = extracted.text;
      body_html = extracted.html;
    }
  }

  // If no plain text, strip HTML tags
  if (!body_text && body_html) {
    body_text = body_html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return {
    gmail_message_id: message.id || '',
    from_email,
    from_name,
    to_emails,
    subject,
    body_text,
    body_html,
    timestamp,
  };
}

export function parseThread(thread: gmail_v1.Schema$Thread): ParsedThread {
  const messages = (thread.messages || []).map(parseMessage);
  const participants = new Set<string>();

  messages.forEach((msg) => {
    participants.add(msg.from_email);
    msg.to_emails.forEach((email) => participants.add(email));
  });

  const lastMessage = messages[messages.length - 1];
  const firstMessage = messages[0];

  // Check labels for unread/starred
  const allLabels = thread.messages?.flatMap((m) => m.labelIds || []) || [];
  const unread = allLabels.includes('UNREAD');
  const starred = allLabels.includes('STARRED');
  const uniqueLabels = [...new Set(allLabels)];

  return {
    gmail_thread_id: thread.id || '',
    subject: firstMessage?.subject || '(No Subject)',
    snippet: thread.snippet || '',
    participants: [...participants],
    labels: uniqueLabels,
    last_message_at: lastMessage?.timestamp || new Date(),
    unread,
    starred,
    messages,
  };
}
