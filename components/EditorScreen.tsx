import React, { useState, useRef, useEffect, useCallback } from 'react';
import { TranscriptionError } from '../types';
import EditorRibbon from './EditorRibbon';
import AiActionBubble from './AiActionBubble';
import AiContextMenu from './AiContextMenu';
import AiResultModal from './AiResultModal';
import { performAiAction, refineAiResult } from '../services/geminiService';


interface EditorScreenProps {
    content: string;
    errors: TranscriptionError[];
    onAddPages: (currentHtml: string, currentErrors: TranscriptionError[]) => void;
    onStartNew: () => void;
    onNavigateToChat: () => void;
    onBack: () => void;
    onHome: () => void;
}

const EditorScreen: React.FC<EditorScreenProps> = ({ content, errors, onAddPages, onStartNew, onNavigateToChat, onBack, onHome }) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const [currentErrors, setCurrentErrors] = useState<TranscriptionError[]>(errors);
    const [selection, setSelection] = useState<{ x: number; y: number; text: string; range: Range } | null>(null);
    const [isBubbleVisible, setIsBubbleVisible] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiResult, setAiResult] = useState<string | null>(null);
    const [aiError, setAiError] = useState<string | null>(null);
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [lastAiActionParams, setLastAiActionParams] = useState<{
        action: string;
        subAction: string | null;
        nestedSubAction: string | null;
        text: string;
        customInput: string | null;
    } | null>(null);

    const stateRef = useRef({ isBubbleVisible, isMenuOpen, isAiModalOpen, isAiLoading });
    useEffect(() => {
        stateRef.current = { isBubbleVisible, isMenuOpen, isAiModalOpen, isAiLoading };
    });
    
    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== content) {
            editorRef.current.innerHTML = content;
        }
    }, [content]);

    useEffect(() => {
        setCurrentErrors(errors);
    }, [errors]);

    useEffect(() => {
        const handleScroll = () => {
            if (selection && (isBubbleVisible || isMenuOpen)) {
                const sel = window.getSelection();
                if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
                    const range = sel.getRangeAt(0);
                    const rects = range.getClientRects();
                    if (rects.length > 0) {
                        const lastRect = rects[rects.length - 1];
                        setSelection(prev => prev ? { ...prev, x: lastRect.right, y: lastRect.bottom } : null);
                    } else {
                        // If there are no rects, e.g., scrolled out of view, hide everything.
                        setSelection(null);
                        setIsBubbleVisible(false);
                        setIsMenuOpen(false);
                    }
                } else {
                    setSelection(null);
                    setIsBubbleVisible(false);
                    setIsMenuOpen(false);
                }
            }
        };
        window.addEventListener('scroll', handleScroll, true);
        return () => window.removeEventListener('scroll', handleScroll, true);
    }, [selection, isBubbleVisible, isMenuOpen]);
    
    const handleFormat = useCallback((command: string, value?: string) => {
        document.execCommand(command, false, value);
        editorRef.current?.focus();
    }, []);

    const handleApplyError = useCallback((errorToApply: TranscriptionError) => {
        if (editorRef.current) {
            const errorSpan = editorRef.current.querySelector(`[data-error-id="${errorToApply.id}"]`);
            if (errorSpan) {
                errorSpan.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const replacementNode = document.createElement('span');
                replacementNode.innerHTML = errorToApply.suggestion;
                errorSpan.classList.add('animate-fade-out-up');
                setTimeout(() => {
                    errorSpan.replaceWith(...Array.from(replacementNode.childNodes));
                     setCurrentErrors(prev => prev.filter(e => e.id !== errorToApply.id));
                }, 300);
            }
        }
    }, []);
    
    const handleSkipError = useCallback((errorToSkip: TranscriptionError) => {
         if (editorRef.current) {
            const errorSpan = editorRef.current.querySelector(`[data-error-id="${errorToSkip.id}"]`);
            if (errorSpan) {
                 errorSpan.scrollIntoView({ behavior: 'smooth', block: 'center' });
                 errorSpan.classList.add('animate-highlight-fade');
                 setTimeout(() => {
                    errorSpan.replaceWith(...Array.from(errorSpan.childNodes));
                    setCurrentErrors(prev => prev.filter(e => e.id !== errorToSkip.id));
                 }, 300);
            }
        }
    }, []);
    
    const handleAddPagesClick = useCallback(() => {
        if (editorRef.current) {
            onAddPages(editorRef.current.innerHTML, currentErrors);
        }
    }, [onAddPages, currentErrors]);
    
    const handleExportToDocx = useCallback(async () => {
        const htmlToDocx = (await import('html-to-docx')).default;
        if (!editorRef.current) return;

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = editorRef.current.innerHTML;

        tempDiv.querySelectorAll('span[data-error-id]').forEach(span => {
            span.replaceWith(...Array.from(span.childNodes));
        });

        const fileBuffer = await htmlToDocx(tempDiv.innerHTML, undefined, {
            footer: true,
            pageNumber: true,
        });

        const blob = new Blob([fileBuffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'document.docx';
        link.click();
    }, []);

    const handleMouseUp = useCallback(() => {
        setTimeout(() => {
            if (stateRef.current.isBubbleVisible || stateRef.current.isMenuOpen || stateRef.current.isAiModalOpen || stateRef.current.isAiLoading) {
                return;
            }

            const sel = window.getSelection();
            if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0);
                const selectedText = sel.toString().trim();
                
                if (editorRef.current && editorRef.current.contains(range.commonAncestorContainer)) {
                    if (selectedText.length > 2) { 
                        const rects = range.getClientRects();
                        if (rects.length > 0) {
                            const lastRect = rects[rects.length - 1];
                            setSelection({
                                x: lastRect.right,
                                y: lastRect.bottom,
                                text: selectedText,
                                range: range.cloneRange(),
                            });
                            setIsBubbleVisible(true);
                        } else {
                            setSelection(null);
                            setIsBubbleVisible(false);
                        }
                    } else {
                        setSelection(null);
                        setIsBubbleVisible(false);
                    }
                }
            } else {
                setSelection(null);
                setIsBubbleVisible(false);
            }
        }, 10);
    }, []);

    const handleBubbleClick = () => {
        setIsBubbleVisible(false);
        setIsMenuOpen(true);
    };

    const handleCloseContextMenu = () => {
        setIsMenuOpen(false);
        setIsBubbleVisible(true);
    };

    const handleMinimizeContextMenu = () => {
        setIsMenuOpen(false);
        setIsBubbleVisible(true);
    };

    const handleAiAction = async (action: string, subAction: string | null = null, nestedSubAction: string | null = null, customInput: string | null = null) => {
        if (!selection) return;

        setIsMenuOpen(false);
        setIsAiLoading(true);
        setAiError(null);
        setAiResult(null);
        setIsAiModalOpen(true); // Show modal immediately

        const params = { action, subAction, nestedSubAction, text: selection.text, customInput };
        setLastAiActionParams(params);

        try {
            const result = await performAiAction(params.action, params.subAction, params.nestedSubAction, params.text, params.customInput);
            setAiResult(result);
        } catch (error) {
            console.error("AI action failed:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setAiError(errorMessage);
        } finally {
            setIsAiLoading(false);
        }
    };
    

    const handleCloseAiResult = () => {
        setIsAiModalOpen(false);
        setAiResult(null);
        setSelection(null);
        setLastAiActionParams(null);
        setAiError(null);
    };

    const handleReplace = () => {
        if (!selection || aiResult === null) return;
        const sel = window.getSelection();
        if (sel) {
            sel.removeAllRanges();
            sel.addRange(selection.range);
            document.execCommand('insertHTML', false, aiResult);
        }
        handleCloseAiResult();
    };

    const handleInsertAfter = () => {
        if (!selection || aiResult === null) return;
        const sel = window.getSelection();
        if (sel) {
            const range = selection.range.cloneRange();
            range.collapse(false);
            sel.removeAllRanges();
            sel.addRange(range);
            document.execCommand('insertHTML', false, `&nbsp;${aiResult}`);
        }
        handleCloseAiResult();
    };

    const handleRetake = async () => {
        if (!lastAiActionParams) return;
        setIsAiLoading(true);
        setAiError(null);
        setAiResult(null);
        try {
            const result = await performAiAction(
                lastAiActionParams.action,
                lastAiActionParams.subAction,
                lastAiActionParams.nestedSubAction,
                lastAiActionParams.text,
                lastAiActionParams.customInput
            );
            setAiResult(result);
        } catch (error) {
            console.error("AI retake failed:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setAiError(errorMessage);
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleRefine = async (prompt: string) => {
        if (!lastAiActionParams || aiResult === null) return;
        setIsAiLoading(true);
        setAiError(null);
        
        const previousResult = aiResult;
        setAiResult(null);

        try {
            const result = await refineAiResult(
                lastAiActionParams.text,
                previousResult,
                prompt
            );
            setAiResult(result);
        } catch (error) {
            console.error("AI refine failed:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setAiError(errorMessage);
        } finally {
            setIsAiLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <EditorRibbon 
                errors={currentErrors}
                onApply={handleApplyError}
                onSkip={handleSkipError}
                onAddPages={handleAddPagesClick}
                onFormat={handleFormat}
                onNavigateToChat={onNavigateToChat}
                onExport={handleExportToDocx}
                onBack={onBack}
                onHome={onHome}
            />
            <div 
                ref={editorRef}
                className="mt-4 p-8 bg-primary rounded-xl border border-border-color min-h-[70vh] focus:outline-none prose prose-sm max-w-none prose-p:text-text-primary prose-li:text-text-primary prose-headings:text-text-primary shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.15)] break-words"
                contentEditable
                onMouseUp={handleMouseUp}
                onInput={() => {
                    if (selection) setSelection(null);
                    if (isBubbleVisible) setIsBubbleVisible(false);
                    if (isMenuOpen) setIsMenuOpen(false);
                }}
                suppressContentEditableWarning={true}
            />
            {selection && isBubbleVisible && !isMenuOpen && !isAiModalOpen && (
                <AiActionBubble 
                    x={selection.x} y={selection.y} 
                    onClick={handleBubbleClick}
                />
            )}
            {selection && isMenuOpen && !isAiModalOpen && (
                <AiContextMenu 
                    x={selection.x} y={selection.y}
                    onClose={handleCloseContextMenu}
                    onMinimize={handleMinimizeContextMenu}
                    onAction={handleAiAction}
                />
            )}
            {selection && isAiModalOpen && (
                <AiResultModal
                    result={aiResult || ''}
                    isLoading={isAiLoading}
                    error={aiError}
                    onClose={handleCloseAiResult}
                    onReplace={handleReplace}
                    onInsertAfter={handleInsertAfter}
                    onRetake={handleRetake}
                    onRefine={handleRefine}
                />
            )}
        </div>
    );
};
export default EditorScreen;