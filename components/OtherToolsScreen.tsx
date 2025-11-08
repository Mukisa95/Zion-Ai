import React, { useState } from 'react';
import { generateStudyToolContent } from '../services/geminiService';
import ScreenHeader from './ScreenHeader';

type Tool = 'guide' | 'qa' | 'notes';

interface OtherToolsScreenProps {
    onResult: (htmlResult: string) => void;
    onBack: () => void;
    onHome: () => void;
}

const FileIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>;
const CopyIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
const InsertIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;


const OtherToolsScreen: React.FC<OtherToolsScreenProps> = ({ onResult, onBack, onHome }) => {
    const [activeTool, setActiveTool] = useState<Tool>('guide');
    const [prompt, setPrompt] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const tools: { id: Tool; name: string; placeholder: string; requiresPrompt: boolean }[] = [
        { id: 'guide', name: 'Marking Guide', placeholder: 'Enter a topic or paste questions...', requiresPrompt: true },
        { id: 'qa', name: 'Q & A', placeholder: 'Ask a question...', requiresPrompt: true },
        { id: 'notes', name: 'Note Creator', placeholder: 'Enter a topic (e.g., "Photosynthesis")...', requiresPrompt: true },
    ];

    const currentTool = tools.find(t => t.id === activeTool)!;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFiles(Array.from(e.target.files));
    };

    const handleGenerate = async () => {
        if (currentTool.requiresPrompt && !prompt.trim()) {
            setError('Please enter a prompt for this tool.');
            return;
        }
        setIsLoading(true); setError(null); setResult(null);
        try {
            const apiResult = await generateStudyToolContent(activeTool, prompt, files);
            setResult(apiResult);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        if (!result) return;
        navigator.clipboard.writeText(result.replace(/<[^>]*>?/gm, ''));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
             <ScreenHeader onBack={onBack} onHome={onHome}>
                <span className="bg-gradient-to-r from-amber-500 to-orange-600 text-transparent bg-clip-text">AI Study Tools</span>
            </ScreenHeader>

            <div className="space-y-6">
                <div className="bg-secondary p-1.5 rounded-full border border-border-color flex items-center justify-center gap-2">
                    {tools.map(tool => (
                        <button key={tool.id} onClick={() => setActiveTool(tool.id)} className={`w-full text-center px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeTool === tool.id ? 'bg-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}>
                            {tool.name}
                        </button>
                    ))}
                </div>

                <div className="bg-secondary p-4 rounded-xl border border-border-color space-y-4">
                    <textarea
                        value={prompt} onChange={(e) => setPrompt(e.target.value)}
                        placeholder={currentTool.placeholder}
                        className="w-full h-24 p-3 bg-primary border border-border-color rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                    />
                    <div className="flex items-center gap-4">
                        <label htmlFor="tool-file-upload" className="cursor-pointer flex items-center gap-2 text-sm text-text-secondary hover:text-accent font-medium">
                            <FileIcon />
                            <span>{files.length > 0 ? `${files.length} file(s) selected` : 'Attach Document(s)'}</span>
                        </label>
                        <input id="tool-file-upload" type="file" multiple onChange={handleFileChange} className="hidden" accept="image/png, image/jpeg, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
                    </div>
                </div>
                
                <div className="flex justify-center">
                    <button
                        onClick={handleGenerate} disabled={isLoading}
                        className="group relative w-full md:w-auto px-10 py-3 text-base font-semibold rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-500/40 flex items-center justify-center"
                    >
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-1/2 bg-white/20 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                        {isLoading ? 'Generating...' : 'Generate'}
                    </button>
                </div>
                
                {error && <div className="mt-4 bg-danger/10 border border-danger text-danger px-4 py-2 rounded-lg text-center text-sm">{error}</div>}

                {result && (
                    <div className="bg-secondary p-4 rounded-xl border border-border-color">
                        <div className="prose prose-sm max-w-none prose-p:text-text-primary prose-li:text-text-primary prose-headings:text-text-primary" dangerouslySetInnerHTML={{ __html: result }} />
                        <div className="mt-4 pt-4 border-t border-border-color flex items-center gap-2">
                            <button onClick={handleCopy} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary border border-border-color hover:bg-border-color flex items-center transition-colors">{copied ? 'Copied!' : <><CopyIcon />Copy</>}</button>
                            <button onClick={() => onResult(result)} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary border border-border-color hover:bg-border-color flex items-center transition-colors"><InsertIcon />Add to Document</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OtherToolsScreen;