
export enum AppView {
    HOME = 'HOME',
    TRANSCRIBE = 'TRANSCRIBE',
    EDITOR = 'EDITOR',
    CHAT = 'CHAT',
    OTHER_TOOLS = 'OTHER_TOOLS',
}

export interface TranscriptionError {
    id: string;
    original: string;
    suggestion: string;
}

export interface UploadedFile {
    id:string;
    file: File;
    preview: string;
    order: number;
    type: 'image' | 'pdf';
}

export type TranscriptionOption = 'original' | 'correct' | 'organize' | 'summarize';

export interface ChatMessageFile {
    name: string;
    type: string;
    preview: string; // Data URL for images, placeholder for others
}

export interface ChatMessage {
    sender: 'user' | 'ai';
    content: string;
    isStreaming?: boolean;
    files?: ChatMessageFile[];
}

export type Theme = 'light' | 'dark' | 'black' | 'device';
