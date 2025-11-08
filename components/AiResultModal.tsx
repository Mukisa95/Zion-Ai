import React, { useState, useRef, useEffect } from 'react';

// Icons
const ReplaceIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 16.875h3.375m0 0h3.375m-3.375 0V13.5m0 3.375v3.375M6 10.5h2.25a2.25 2.25 0 002.25-2.25V6a2.25 2.25 0 00-2.25-2.25H6A2.25 2.25 0 003.75 6v2.25A2.25 2.25 0 006 10.5zm0 9.75h2.25A2.25 2.25 0 0010.5 18v-2.25a2.25 2.25 0 00-2.25-2.25H6a2.25 2.25 0 00-2.25 2.25V18A2.25 2.25 0 006 20.25z" /></svg>;
const AfterIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>;
const RetakeIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.667 0l3.181-3.183m-4.991-2.691L7.985 5.644m0 0l-3.182 3.182m3.182-3.182l4.992 4.992" /></svg>;
const PromptIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 22.5l-.648-1.938a3.375 3.375 0 00-2.672-2.672L11.25 18l1.938-.648a3.375 3.375 0 002.672-2.672L16.25 13.5l.648 1.938a3.375 3.375 0 002.672 2.672L21 18.75l-1.938.648a3.375 3.375 0 00-2.672 2.672z" /></svg>;
const CloseIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
const SendIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>;

const loadingMessages = [
    "Analyzing your request...", "Consulting with the digital muses...", "Crafting the perfect response...", "Gathering insights from the knowledge base...", "Polishing the words...", "Just a moment, weaving some magic...", "Running your text through our linguistic models...", "Putting on my thinking cap...", "This is a good one, let me think...", "Working on a brilliant response for you...", "Synthesizing information...", "Formulating the suggestion...", "Almost there, just adding the final touches..."
];

const DynamicLoader: React.FC = () => {
    const [message, setMessage] = useState(loadingMessages[0]);
    useEffect(() => {
        const shuffledMessages = [...loadingMessages].sort(() => 0.5 - Math.random());
        let currentIndex = 0;
        setMessage(shuffledMessages[currentIndex]);
        const interval = setInterval(() => {
            currentIndex = (currentIndex + 1) % shuffledMessages.length;
            setMessage(shuffledMessages[currentIndex]);
        }, 2500);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="flex flex-col justify-center items-center p-8 text-center">
            <svg className="animate-spin h-8 w-8 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <p className="mt-4 text-xs text-text-secondary transition-opacity duration-500">{message}</p>
        </div>
    );
};

const TypingResult: React.FC<{ htmlContent: string }> = ({ htmlContent }) => {
    const [displayedHtml, setDisplayedHtml] = useState('');
    const [isTyping, setIsTyping] = useState(true);

    useEffect(() => {
        setIsTyping(true);
        setDisplayedHtml('');
        let isMounted = true;
        let currentContent = '';
        let i = 0;

        const typeCharacter = () => {
            if (!isMounted) return;
            if (i >= htmlContent.length) {
                setIsTyping(false);
                return;
            }

            const char = htmlContent[i];
            let delay = 10; // Typing speed in ms

            if (char === '<') {
                const tagEndIndex = htmlContent.indexOf('>', i);
                if (tagEndIndex !== -1) {
                    currentContent += htmlContent.substring(i, tagEndIndex + 1);
                    i = tagEndIndex + 1;
                    delay = 0; // Add tags instantly
                } else { // Malformed tag, just append char
                    currentContent += char;
                    i++;
                }
            } else {
                currentContent += char;
                i++;
            }
            
            setDisplayedHtml(currentContent);
            setTimeout(typeCharacter, delay);
        };

        const startTimeout = setTimeout(typeCharacter, 100);

        return () => {
            isMounted = false;
            clearTimeout(startTimeout);
        };
    }, [htmlContent]);
    
    const cursor = isTyping ? '<span class="inline-block w-2 h-4 bg-accent animate-pulse ml-0.5" style="margin-bottom: -4px;"></span>' : '';

    return <div dangerouslySetInnerHTML={{ __html: displayedHtml + cursor }} />;
};


interface AiResultModalProps {
    result: string; isLoading: boolean; error: string | null;
    onReplace: () => void; onInsertAfter: () => void; onRetake: () => void; onRefine: (p: string) => void; onClose: () => void;
}

const AiResultModal: React.FC<AiResultModalProps> = ({ result, isLoading, error, onReplace, onInsertAfter, onRetake, onRefine, onClose }) => {
    const [showPrompt, setShowPrompt] = useState(false);
    const [prompt, setPrompt] = useState('');
    const modalRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => {
            window.removeEventListener('keydown', handleEsc);
        };
    }, [onClose]);

    const handleRefineSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim() && !isLoading) {
            onRefine(prompt);
            setPrompt('');
            setShowPrompt(false);
        }
    };

    const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; title: string; disabled?: boolean;}> = ({ onClick, children, title, disabled = false }) => (
        <button onClick={onClick} title={title} disabled={disabled} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-md bg-primary border border-border-color hover:bg-border-color disabled:opacity-50 disabled:cursor-wait transition-colors">
            {children}
        </button>
    );

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/30 backdrop-blur-sm animate-fade-in-fast"
            onClick={onClose}
        >
            <div 
                ref={modalRef}
                onClick={e => e.stopPropagation()}
                className="w-full max-w-2xl bg-secondary/95 backdrop-blur-lg border border-border-color rounded-xl shadow-2xl text-text-primary text-sm font-medium flex flex-col"
            >
                <header className="flex items-center justify-between p-2 border-b border-border-color flex-shrink-0">
                    <h3 className="font-semibold text-xs ml-2 text-text-secondary">{error ? 'Error' : isLoading ? 'Generating...' : 'AI Suggestion'}</h3>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-border-color"><CloseIcon /></button>
                </header>
                
                <div className="p-3 prose prose-sm max-w-none prose-p:text-text-primary prose-li:text-text-primary prose-headings:text-text-primary overflow-y-auto max-h-[40vh] flex-grow">
                    {isLoading ? <DynamicLoader /> : (
                        <>
                            {error && <div className="bg-danger/10 border border-danger text-danger px-3 py-2 rounded-lg text-xs mb-2">{error}</div>}
                            {result && <TypingResult htmlContent={result} />}
                        </>
                    )}
                </div>

                <footer className="p-2 border-t border-border-color flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <ActionButton onClick={onReplace} title="Replace selection" disabled={isLoading || !result}><ReplaceIcon /> Replace</ActionButton>
                        <ActionButton onClick={onInsertAfter} title="Insert after selection" disabled={isLoading || !result}><AfterIcon /> After</ActionButton>
                        <ActionButton onClick={onRetake} title="Generate new suggestion" disabled={isLoading}><RetakeIcon /> Retake</ActionButton>
                        <ActionButton onClick={() => setShowPrompt(p => !p)} title="Refine with a prompt" disabled={isLoading || !result}><PromptIcon /> Prompt</ActionButton>
                    </div>
                    {showPrompt && (
                        <form onSubmit={handleRefineSubmit} className="mt-2 relative">
                            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g., Make it more formal" rows={2} className="w-full text-xs p-2 pr-10 bg-primary border border-border-color rounded-lg focus:outline-none focus:ring-1 focus:ring-accent/50 resize-none" />
                            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-text-secondary hover:text-accent disabled:opacity-50" disabled={isLoading || !prompt.trim()}><SendIcon /></button>
                        </form>
                    )}
                </footer>
            </div>
        </div>
    );
};

export default AiResultModal;