import React, { useState, ChangeEvent } from 'react';
import { UploadedFile, TranscriptionOption, TranscriptionError } from '../types';
// Fix: Corrected import name from transcribeImages to transcribeFiles.
import { transcribeFiles } from '../services/geminiService';
import ImageViewerModal from './ImageViewerModal';
import ScreenHeader from './ScreenHeader';

const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-text-secondary group-hover:text-accent transition-colors" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>;
const PdfFileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;

interface TranscriptionScreenProps {
    onTranscriptionComplete: (result: { html: string; errors: Omit<TranscriptionError, 'id'>[] }) => void;
    onBack: () => void;
    onHome: () => void;
}

const TranscriptionScreen: React.FC<TranscriptionScreenProps> = ({ onTranscriptionComplete, onBack, onHome }) => {
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [option, setOption] = useState<TranscriptionOption>('original');
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const newFiles: UploadedFile[] = Array.from(event.target.files).slice(0, 10 - files.length).map((file: File, index) => ({
                id: `${file.name}-${Date.now()}-${index}`, file,
                preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
                order: files.length + index + 1,
                type: file.type === 'application/pdf' ? 'pdf' : 'image',
            }));
            setFiles(prev => [...prev, ...newFiles]);
        }
    };

    const handleOrderChange = (id: string, newOrder: number) => setFiles(prev => prev.map(f => f.id === id ? { ...f, order: newOrder } : f));
    const removeFile = (id: string) => setFiles(prev => prev.filter(f => f.id !== id));

    const handleTranscribe = async () => {
        if (files.length === 0) return;
        setIsLoading(true); setApiError(null);
        try {
            const sortedFiles = [...files].sort((a, b) => a.order - b.order);
            const result = await transcribeFiles(sortedFiles.map(f => f.file), option);
            onTranscriptionComplete(result);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setApiError(`Transcription failed: ${errorMessage}`);
            setIsLoading(false);
        }
    };

    const transcriptionOptions: { id: TranscriptionOption, title: string, desc: string }[] = [
        { id: 'original', title: 'Keep Original', desc: 'Transcribe as is, highlight errors.' },
        { id: 'correct', title: 'Correct Errors', desc: 'Fix spelling and grammar mistakes.' },
        { id: 'organize', title: 'Organize', desc: 'Structure content with headings.' },
        { id: 'summarize', title: 'Summarize', desc: 'Provide a concise summary.' },
    ];

    return (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
            <ScreenHeader onBack={onBack} onHome={onHome}>
                <span className="bg-gradient-to-r from-sky-400 to-emerald-400 text-transparent bg-clip-text">Transcribe a Document</span>
            </ScreenHeader>
            <div className="space-y-6">
                <div className="bg-secondary p-4 rounded-xl border border-border-color">
                    <label htmlFor="file-upload" className="relative cursor-pointer flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border-color rounded-lg hover:border-accent group transition-colors">
                        <div className="text-center">
                            <UploadIcon />
                            <p className="mt-2 text-sm text-text-secondary"><span className="font-semibold text-accent">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-text-secondary">Images (PNG, JPG) or PDF</p>
                        </div>
                        <input id="file-upload" type="file" multiple accept="image/png, image/jpeg, image/webp, application/pdf" className="hidden" onChange={handleFileChange} disabled={files.length >= 10} />
                    </label>
                    {files.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                            {files.map(f => (
                                <div key={f.id} className="relative group aspect-square">
                                    {f.type === 'image' ? (
                                        <img src={f.preview} alt="preview" className="w-full h-full object-cover rounded-md cursor-pointer" onClick={() => setSelectedImage(f.preview)} />
                                    ) : (
                                        <div className="w-full h-full bg-primary rounded-md flex flex-col items-center justify-center p-2 text-center overflow-hidden border border-border-color">
                                            <PdfFileIcon />
                                            <p className="text-xs text-text-secondary truncate mt-1 w-full">{f.file.name}</p>
                                        </div>
                                    )}
                                    <div className="absolute top-1 right-1">
                                        <button onClick={() => removeFile(f.id)} className="p-1 bg-danger/90 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">&times;</button>
                                    </div>
                                    {files.length > 1 && (
                                        <input type="number" value={f.order} onChange={(e) => handleOrderChange(f.id, parseInt(e.target.value) || 1)} className="absolute bottom-0 left-0 w-full bg-black/70 text-white text-center text-xs p-0.5 border-none outline-none rounded-b-md" />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                
                {files.length > 0 && (
                    <div className="bg-secondary p-4 rounded-xl border border-border-color">
                        <h3 className="text-base font-semibold mb-3 text-center">Transcription Option</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                            {transcriptionOptions.map(opt => (
                                <label key={opt.id} className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 text-center shadow-sm ${option === opt.id ? 'border-accent ring-2 ring-accent/50 bg-accent/10' : 'border-border-color hover:border-accent/50 bg-primary'}`}>
                                    <input type="radio" name="option" value={opt.id} checked={option === opt.id} onChange={() => setOption(opt.id)} className="hidden" />
                                    <p className="font-semibold text-text-primary text-sm">{opt.title}</p>
                                    <p className="text-xs text-text-secondary">{opt.desc}</p>
                                </label>
                            ))}
                        </div>
                    </div>
                )}
                
                <div className="flex justify-center pt-2">
                    <button
                        onClick={handleTranscribe}
                        disabled={files.length === 0 || isLoading}
                        className="group relative w-full md:w-auto px-10 py-3 text-base font-semibold rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/40 flex items-center justify-center"
                    >
                        {/* Inner shine */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-1/2 bg-white/20 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                        {isLoading ? (
                            <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Transcribing...
                            </>
                        ) : 'Transcribe Document'}
                    </button>
                </div>

                {apiError && <div className="mt-4 bg-danger/10 border border-danger text-danger px-4 py-2 rounded-lg text-center text-sm">{apiError}</div>}
            </div>

            {selectedImage && <ImageViewerModal imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />}
        </div>
    );
};

export default TranscriptionScreen;