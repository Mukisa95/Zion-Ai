import React, { useState, useRef, useEffect } from 'react';
import { TranscriptionError } from '../types';

// Icons
const BackIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>;
const HomeIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></svg>;
const BoldIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path></svg>;
const ItalicIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 4L10 4M14 20L5 20M15 4L9 20"></path></svg>;
const UnderlineIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3 M4 21h16"></path></svg>;
const AlignLeftIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 4h18v2H3V4zm0 15h12v2H3v-2zm0-5h18v2H3v-2zm0-5h12v2H3V9z"></path></svg>;
const AlignCenterIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 4h18v2H3V4zm3 15h12v2H6v-2zm-3-5h18v2H3v-2zm3-5h12v2H6V9z"></path></svg>;
const AlignRightIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 4h18v2H3V4zm6 15h12v2H9v-2zm-6-5h18v2H3v-2zm6-5h12v2H9V9z"></path></svg>;
const ChatIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>;
const LightbulbIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"></path></svg>;
const PlusIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"></path></svg>;
const DownloadIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"></path></svg>;
const MoreIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"></path></svg>;

interface EditorRibbonProps {
    errors: TranscriptionError[]; onApply: (e: TranscriptionError) => void; onSkip: (e: TranscriptionError) => void;
    onAddPages: () => void; onFormat: (c: string, v?: string) => void; onNavigateToChat: () => void; 
    onExport: () => void; onBack: () => void; onHome: () => void;
}

const ToolButton = React.forwardRef<HTMLButtonElement, {
    onClick?: () => void;
    children: React.ReactNode;
    title: string;
    isActive?: boolean;
    className?: string;
    disabled?: boolean;
}>(({ onClick, children, title, isActive = false, className = '', disabled = false }, ref) => (
    <button
        ref={ref}
        title={title}
        onClick={onClick}
        disabled={disabled}
        className={`
            p-2 w-9 h-9 flex items-center justify-center rounded-full
            text-text-secondary hover:text-text-primary
            transition-all duration-200 ease-in-out
            transform hover:scale-110 hover:bg-border-color/60 active:scale-95
            disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:bg-transparent
            ${isActive ? 'bg-accent/20 text-accent' : ''}
            ${className}
        `}
    >
        {children}
    </button>
));
ToolButton.displayName = 'ToolButton';


const EditorRibbon: React.FC<EditorRibbonProps> = ({ errors, onApply, onSkip, onAddPages, onFormat, onNavigateToChat, onExport, onBack, onHome }) => {
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showAlignOptions, setShowAlignOptions] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    const suggestionsPopoverRef = useRef<HTMLDivElement>(null);
    const suggestionsButtonRef = useRef<HTMLButtonElement>(null);
    const alignPopoverRef = useRef<HTMLDivElement>(null);
    const alignButtonRef = useRef<HTMLButtonElement>(null);
    const mobileMenuPopoverRef = useRef<HTMLDivElement>(null);
    const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (suggestionsPopoverRef.current && !suggestionsPopoverRef.current.contains(e.target as Node) && suggestionsButtonRef.current && !suggestionsButtonRef.current.contains(e.target as Node)) {
                setShowSuggestions(false);
            }
            if (alignPopoverRef.current && !alignPopoverRef.current.contains(e.target as Node) && alignButtonRef.current && !alignButtonRef.current.contains(e.target as Node)) {
                setShowAlignOptions(false);
            }
            if (mobileMenuPopoverRef.current && !mobileMenuPopoverRef.current.contains(e.target as Node) && mobileMenuButtonRef.current && !mobileMenuButtonRef.current.contains(e.target as Node)) {
                setShowMobileMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSuggestionAction = (error: TranscriptionError, action: 'apply' | 'skip') => {
        action === 'apply' ? onApply(error) : onSkip(error);
        if (errors.length <= 1) {
            setShowSuggestions(false);
        }
    };
    
    const handleAlignment = (command: string) => {
        onFormat(command);
        setShowAlignOptions(false);
    };

    const SuggestionsPanel = () => (
        <>
           <div className="p-2 border-b border-border-color"><h3 className="font-semibold text-text-primary text-sm">Suggested Edits</h3></div>
           {errors.length > 0 ? (
                <ul className="space-y-1 p-1.5 max-h-60 overflow-y-auto">
                    {errors.map(error => (
                        <li key={error.id} className="text-xs p-2 bg-primary rounded-md">
                            <p className="text-danger line-through">{error.original}</p>
                            <p className="text-highlight">{error.suggestion}</p>
                            <div className="mt-1.5 flex justify-end space-x-1.5">
                                <button onClick={() => handleSuggestionAction(error, 'skip')} className="px-2 py-0.5 text-xs font-medium rounded-full bg-secondary border border-border-color hover:bg-border-color transition-colors">Skip</button>
                                <button onClick={() => handleSuggestionAction(error, 'apply')} className="px-2 py-0.5 text-xs font-medium rounded-full bg-highlight/90 text-white hover:bg-highlight transition-colors">Apply</button>
                            </div>
                        </li>
                    ))}
                </ul>
           ) : <p className="p-3 text-xs text-text-secondary">No suggestions left.</p>}
        </>
    );

    const MobileMenuPanel = () => (
        <div className="w-64">
            <div className="p-2 border-b border-border-color">
                <h3 className="font-semibold text-text-primary text-sm text-center">Tools</h3>
            </div>
            
            <div className="p-1.5 border-b border-border-color">
                 <div className="flex items-center justify-around">
                    <ToolButton title="Bold" onClick={() => onFormat('bold')}><BoldIcon /></ToolButton>
                    <ToolButton title="Italic" onClick={() => onFormat('italic')}><ItalicIcon /></ToolButton>
                    <ToolButton title="Underline" onClick={() => onFormat('underline')}><UnderlineIcon /></ToolButton>
                 </div>
                 <div className="flex items-center justify-around mt-1">
                    <ToolButton title="Align Left" onClick={() => handleAlignment('justifyLeft')}><AlignLeftIcon /></ToolButton>
                    <ToolButton title="Align Center" onClick={() => handleAlignment('justifyCenter')}><AlignCenterIcon /></ToolButton>
                    <ToolButton title="Align Right" onClick={() => handleAlignment('justifyRight')}><AlignRightIcon /></ToolButton>
                 </div>
            </div>

            <div className="p-1.5 border-b border-border-color space-y-1">
                <button onClick={() => { onNavigateToChat(); setShowMobileMenu(false); }} className="w-full text-left px-3 py-2 rounded-md hover:bg-border-color flex items-center gap-2 transition-colors text-sm"><ChatIcon /> Chat Assistant</button>
                <button onClick={() => { onAddPages(); setShowMobileMenu(false); }} className="w-full text-left px-3 py-2 rounded-md hover:bg-border-color flex items-center gap-2 transition-colors text-sm"><PlusIcon /> Add Pages</button>
                <button onClick={() => { onExport(); setShowMobileMenu(false); }} className="w-full text-left px-3 py-2 rounded-md hover:bg-border-color flex items-center gap-2 transition-colors text-sm"><DownloadIcon /> Export to DOCX</button>
            </div>
            
            {errors.length > 0 && <SuggestionsPanel />}
        </div>
    );

    return (
        <div className="bg-secondary/80 backdrop-blur-md p-2 rounded-xl border border-border-color flex items-center justify-between gap-4 shadow-lg animate-fade-in-fast sticky top-4 z-20">
            <div className="flex items-center gap-1">
                <ToolButton title="Back" onClick={onBack}><BackIcon /></ToolButton>
                <ToolButton title="Home" onClick={onHome}><HomeIcon /></ToolButton>
            </div>

            <div className="hidden md:flex items-center gap-0.5">
                <ToolButton title="Bold" onClick={() => onFormat('bold')}><BoldIcon /></ToolButton>
                <ToolButton title="Italic" onClick={() => onFormat('italic')}><ItalicIcon /></ToolButton>
                <ToolButton title="Underline" onClick={() => onFormat('underline')}><UnderlineIcon /></ToolButton>
                <div className="relative">
                    <ToolButton ref={alignButtonRef} title="Alignment" onClick={() => setShowAlignOptions(p => !p)} isActive={showAlignOptions}><AlignLeftIcon /></ToolButton>
                    {showAlignOptions && (
                        <div ref={alignPopoverRef} className="absolute top-full left-1/2 -translate-x-1/2 mt-2 flex items-center gap-0.5 bg-secondary/95 backdrop-blur-lg border border-border-color rounded-xl shadow-2xl p-1 z-30 animate-fade-in-fast overflow-hidden">
                            <ToolButton title="Align Left" onClick={() => handleAlignment('justifyLeft')}><AlignLeftIcon /></ToolButton>
                            <ToolButton title="Align Center" onClick={() => handleAlignment('justifyCenter')}><AlignCenterIcon /></ToolButton>
                            <ToolButton title="Align Right" onClick={() => handleAlignment('justifyRight')}><AlignRightIcon /></ToolButton>
                        </div>
                    )}
                </div>
            </div>

            <div className="hidden md:flex items-center gap-1">
                <div className="relative">
                    <ToolButton ref={suggestionsButtonRef} title="Suggestions" onClick={() => setShowSuggestions(p => !p)} disabled={errors.length === 0} isActive={showSuggestions}>
                        <LightbulbIcon />
                        {errors.length > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-highlight text-white text-xs font-bold">{errors.length}</span>}
                    </ToolButton>
                    {showSuggestions && (
                        <div ref={suggestionsPopoverRef} className="absolute top-full right-0 mt-2 w-72 bg-secondary/95 backdrop-blur-lg border border-border-color rounded-xl shadow-2xl z-30 animate-fade-in-fast overflow-hidden">
                            <SuggestionsPanel />
                        </div>
                    )}
                </div>
                <ToolButton title="Chat Assistant" onClick={onNavigateToChat}><ChatIcon /></ToolButton>
                <ToolButton title="Add Pages" onClick={onAddPages}><PlusIcon /></ToolButton>
                <ToolButton title="Export to DOCX" onClick={onExport}><DownloadIcon /></ToolButton>
            </div>
            
            <div className="relative md:hidden">
                <ToolButton ref={mobileMenuButtonRef} title="More Tools" onClick={() => setShowMobileMenu(p => !p)} isActive={showMobileMenu}>
                    <MoreIcon />
                    {errors.length > 0 && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-highlight ring-2 ring-secondary"></span>}
                </ToolButton>
                {showMobileMenu && (
                    <div ref={mobileMenuPopoverRef} className="absolute top-full right-0 mt-2 bg-secondary backdrop-blur-lg border border-border-color rounded-xl shadow-2xl z-30 animate-fade-in-fast overflow-hidden">
                        <MobileMenuPanel />
                    </div>
                )}
            </div>
        </div>
    );
};

export default EditorRibbon;