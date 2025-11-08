import React, { useState, useEffect, useCallback } from 'react';
import { AppView, TranscriptionError, ChatMessage, Theme, ChatMessageFile } from './types';
import HomeScreen from './components/HomeScreen';
import TranscriptionScreen from './components/TranscriptionScreen';
import EditorScreen from './components/EditorScreen';
import ChatScreen from './components/ChatScreen';
import OtherToolsScreen from './components/OtherToolsScreen';
import { sendChatMessageStream } from './services/geminiService';
import { Content } from '@google/genai';
import { marked } from 'marked';

const App: React.FC = () => {
    const [view, setView] = useState<AppView>(AppView.HOME);
    const [transcriptionContent, setTranscriptionContent] = useState<string>('');
    const [transcriptionErrors, setTranscriptionErrors] = useState<TranscriptionError[]>([]);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isAiResponding, setIsAiResponding] = useState(false);

    useEffect(() => {
        // This effect keeps the default theme based on the FOUC script in index.html
        try {
            const theme = localStorage.getItem('theme') || 'device';
            const root = window.document.documentElement;
            const isDark = theme === 'dark' || theme === 'black' || (theme === 'device' && window.matchMedia('(prefers-color-scheme: dark)').matches);
            root.classList.remove('light', 'dark', 'black');
            if (theme === 'black') root.classList.add('black');
            else if (isDark) root.classList.add('dark');
            else root.classList.add('light');
        } catch (e) {}
    }, []);
    
    const handleNavigate = (newView: AppView) => setView(newView);

    const handleNewDocument = () => {
        setTranscriptionContent('<p>Start typing your new document here...</p>');
        setTranscriptionErrors([]);
        setChatHistory([]);
        setView(AppView.EDITOR);
    };

    const handleTranscriptionComplete = (result: { html: string; errors: Omit<TranscriptionError, 'id'>[] }) => {
        setTranscriptionContent(prev => prev ? `${prev}<hr>${result.html}` : result.html);
        const newErrors = result.errors.map(e => ({ ...e, id: `error-${Math.random().toString(36).substr(2, 9)}` }));
        setTranscriptionErrors(prev => [...prev, ...newErrors]);
        setView(AppView.EDITOR);
    };
    
    const handleAddPages = (currentHtml: string, currentErrors: TranscriptionError[]) => {
        setTranscriptionContent(currentHtml);
        setTranscriptionErrors(currentErrors);
        setView(AppView.TRANSCRIBE);
    };

    const handleGoHome = () => {
        setTranscriptionContent('');
        setTranscriptionErrors([]);
        setChatHistory([]);
        setView(AppView.HOME);
    };

    const handleBack = () => {
        if (view === AppView.CHAT) {
            setView(AppView.EDITOR);
        } else {
            handleGoHome();
        }
    };

    const handleSendMessage = useCallback(async (message: string, files: File[]) => {
        if (isAiResponding) return;
        setIsAiResponding(true);

        const filePromises = files.map(file => new Promise<ChatMessageFile>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ name: file.name, type: file.type, preview: reader.result as string });
            reader.readAsDataURL(file);
        }));

        const attachedFiles = await Promise.all(filePromises);
        const userMessage: ChatMessage = { sender: 'user', content: message, files: attachedFiles };
        
        setChatHistory(prev => [...prev, userMessage]);
        
        const aiMessageTemplate: ChatMessage = { sender: 'ai', content: '', isStreaming: true };
        setChatHistory(prev => [...prev, aiMessageTemplate]);
        
        const geminiHistory: Content[] = chatHistory.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content.replace(/<[^>]*>?/gm, '') }],
        }));

        try {
            const stream = sendChatMessageStream(geminiHistory, message, files);
            let fullResponse = '';
            for await (const chunk of stream) {
                fullResponse += chunk;
                const parsedContent = await marked.parse(fullResponse);
                setChatHistory(prev => {
                    const updatedHistory = [...prev];
                    const lastMessage = updatedHistory[updatedHistory.length - 1];
                    if (lastMessage && lastMessage.sender === 'ai') {
                         lastMessage.content = parsedContent as string;
                    }
                    return updatedHistory;
                });
            }
        } catch (error) {
            console.error("Chat API error:", error);
            const errorMessage = { sender: 'ai' as const, content: 'Sorry, I encountered an error. Please try again.' };
             setChatHistory(prev => {
                const updatedHistory = [...prev];
                 updatedHistory[updatedHistory.length - 1] = errorMessage;
                return updatedHistory;
             });
        } finally {
            setIsAiResponding(false);
            setChatHistory(prev => {
                const updatedHistory = [...prev];
                const lastMessage = updatedHistory[updatedHistory.length - 1];
                if (lastMessage && lastMessage.sender === 'ai') {
                    lastMessage.isStreaming = false;
                }
                return updatedHistory;
            });
        }
    }, [chatHistory, isAiResponding]);

    const handleInsertIntoDocument = (textToInsert: string) => {
        setTranscriptionContent(prev => `${prev}<hr>${textToInsert}`);
        setView(AppView.EDITOR);
    };

    const renderContent = () => {
        switch (view) {
            case AppView.TRANSCRIBE:
                return <TranscriptionScreen 
                    onTranscriptionComplete={handleTranscriptionComplete} 
                    onBack={handleBack} 
                    onHome={handleGoHome} 
                />;
            case AppView.EDITOR:
                return <EditorScreen 
                    content={transcriptionContent} 
                    errors={transcriptionErrors}
                    onAddPages={handleAddPages}
                    onStartNew={handleGoHome}
                    onNavigateToChat={() => setView(AppView.CHAT)}
                    onBack={handleBack}
                    onHome={handleGoHome}
                />;
            case AppView.CHAT:
                return <ChatScreen 
                    chatHistory={chatHistory}
                    isAiResponding={isAiResponding}
                    onSendMessage={handleSendMessage}
                    onInsertIntoDocument={handleInsertIntoDocument}
                    onBack={handleBack}
                    onHome={handleGoHome}
                />;
            case AppView.OTHER_TOOLS:
                return <OtherToolsScreen 
                    onResult={handleInsertIntoDocument} 
                    onBack={handleBack} 
                    onHome={handleGoHome}
                />;
            case AppView.HOME:
            default:
                return <HomeScreen onNavigate={handleNavigate} onNewDocument={handleNewDocument} />;
        }
    };

    return (
        <div className="bg-primary text-text-primary min-h-screen font-sans">
            <main>
                {renderContent()}
            </main>
        </div>
    );
};

export default App;