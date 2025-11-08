import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { ChatMessage } from '../types';

const BackIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>;
const HomeIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></svg>;
const UserIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>;
const AiIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12,2A10,10,0,0,0,2,12a10,10,0,0,0,10,10,10,10,0,0,0,10-10A10,10,0,0,0,12,2Zm5,8a3,3,0,0,1-6,0,1,1,0,0,0-2,0,5,5,0,0,0,10,0,1,1,0,0,0-2,0Zm-5,8a5,5,0,0,0,4.9-4H7.1A5,5,0,0,0,12,18Z" /></svg>;
const PaperclipIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.122 2.122l7.81-7.81" /></svg>;
const SendIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>;
const InsertIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const CopyIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
const PdfFileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;


const AIMessageActions: React.FC<{ content: string; onInsert: () => void; }> = ({ content, onInsert }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(content.replace(/<[^>]*>?/gm, ''));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <div className="mt-2 flex items-center gap-1.5">
            <button onClick={handleCopy} className="flex items-center text-xs px-2 py-1 rounded-full bg-secondary border border-border-color hover:bg-border-color transition-colors"><CopyIcon /> {copied ? 'Copied!' : 'Copy'}</button>
            <button onClick={onInsert} className="flex items-center text-xs px-2 py-1 rounded-full bg-secondary border border-border-color hover:bg-border-color transition-colors"><InsertIcon /> Insert</button>
        </div>
    );
};

interface ChatScreenProps {
    chatHistory: ChatMessage[]; isAiResponding: boolean;
    onSendMessage: (m: string, f: File[]) => void; onInsertIntoDocument: (c: string) => void;
    onBack: () => void; onHome: () => void;
}

const ChatScreen: React.FC<ChatScreenProps> = ({ chatHistory, isAiResponding, onSendMessage, onInsertIntoDocument, onBack, onHome }) => {
    const [message, setMessage] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const chatEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatHistory]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFiles(p => [...p, ...Array.from(e.target.files!).slice(0, 5 - p.length)]);
    };
    const removeFile = (fileToRemove: File) => setFiles(p => p.filter(f => f !== fileToRemove));
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if ((message.trim() || files.length > 0) && !isAiResponding) {
            onSendMessage(message, files);
            setMessage(''); setFiles([]);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto bg-secondary rounded-xl border border-border-color shadow-sm mt-8">
            <div className="p-3 border-b border-border-color flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <button onClick={onBack} title="Back" className="p-2 rounded-md hover:bg-border-color text-text-secondary hover:text-text-primary transition-colors"><BackIcon /></button>
                    <button onClick={onHome} title="Home" className="p-2 rounded-md hover:bg-border-color text-text-secondary hover:text-text-primary transition-colors"><HomeIcon /></button>
                </div>
                <h2 className="text-lg font-bold bg-gradient-to-r from-sky-400 to-emerald-400 text-transparent bg-clip-text absolute left-1/2 -translate-x-1/2">Chat Assistant</h2>
                <div />
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatHistory.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        {msg.sender === 'ai' && <div className="flex-shrink-0 w-8 h-8 mt-1 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center p-1 shadow-md"><AiIcon /></div>}
                        <div className={`max-w-lg rounded-xl px-4 py-2.5 text-sm shadow-sm ${msg.sender === 'user' ? 'bg-gradient-to-br from-sky-500 to-indigo-600 text-white' : 'bg-primary'}`}>
                             {msg.files && msg.files.length > 0 && (
                                <div className="mb-2 grid gap-2 grid-cols-3">
                                    {msg.files.map((file, fileIndex) => (
                                        <div key={fileIndex} className="relative aspect-square bg-black/20 rounded-md">
                                            {file.type.startsWith('image/') ? (
                                                <img src={file.preview} alt={file.name} className="w-full h-full object-cover rounded-md" />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center text-white">
                                                    <PdfFileIcon />
                                                    <p className="text-xs truncate mt-1 w-full">{file.name}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {msg.content && <div className="prose prose-sm prose-p:my-1 prose-ul:my-1 prose-ol:my-1 max-w-none" dangerouslySetInnerHTML={{ __html: msg.content }} />}
                            {msg.isStreaming && <span className="inline-block w-1.5 h-3 bg-text-primary animate-pulse ml-1"></span>}
                            {msg.sender === 'ai' && !msg.isStreaming && msg.content && <AIMessageActions content={msg.content} onInsert={() => onInsertIntoDocument(msg.content)} />}
                        </div>
                        {msg.sender === 'user' && <div className="flex-shrink-0 w-8 h-8 mt-1 rounded-full bg-secondary text-text-secondary flex items-center justify-center p-1 border border-border-color"><UserIcon /></div>}
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>
            <div className="p-3 border-t border-border-color">
                <form onSubmit={handleSubmit} className="relative">
                    {files.length > 0 && (
                        <div className="p-1.5 mb-2 bg-primary rounded-md flex items-center gap-2 flex-wrap text-xs">
                            {files.map(f => <div key={f.name} className="bg-border-color px-2 py-1 rounded-full flex items-center gap-2"><span>{f.name}</span><button type="button" onClick={() => removeFile(f)}>&times;</button></div>)}
                        </div>
                    )}
                    <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ask a question..." className="w-full bg-primary border border-border-color rounded-full py-2 pl-12 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" disabled={isAiResponding} />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2">
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="p-1 text-text-secondary hover:text-text-primary disabled:opacity-50" disabled={isAiResponding || files.length >= 5} title="Attach files"><PaperclipIcon /></button>
                        <input type="file" multiple ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png,image/jpeg,image/webp,application/pdf" />
                    </div>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                        <button type="submit" className="p-1.5 bg-gradient-to-br from-sky-500 to-indigo-600 text-white rounded-full disabled:opacity-50 transition-opacity" disabled={isAiResponding || (!message.trim() && files.length === 0)} title="Send message"><SendIcon /></button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChatScreen;