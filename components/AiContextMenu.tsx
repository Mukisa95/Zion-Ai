import React, { useState, useLayoutEffect, useRef } from 'react';

// Icons
const BackIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>;
const CloseIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
const MinimizeIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" /></svg>;


type MenuKey = 'main' | 'answer' | 'summarize' | 'explain' | 'improve' | 'style' | 'tone';

interface AiContextMenuProps {
    x: number;
    y: number;
    onClose: () => void;
    onMinimize: () => void;
    onAction: (action: string, subAction?: string, nestedSubAction?: string, customInput?: string) => void;
}

interface MenuItem {
    label: string;
    action?: string;
    subAction?: string;
    nestedSubAction?: string;
    subMenu?: MenuKey;
    prompt?: string;
}

const AiContextMenu: React.FC<AiContextMenuProps> = ({ x, y, onClose, onMinimize, onAction }) => {
    const [currentMenu, setCurrentMenu] = useState<MenuKey>('main');
    const [history, setHistory] = useState<MenuKey[]>([]);
    const [position, setPosition] = useState({ top: -9999, left: -9999 });
    const menuRef = useRef<HTMLDivElement>(null);

    const menuStructure: Record<MenuKey, { title: string; items: MenuItem[] }> = {
        main: {
            title: 'AI Actions',
            items: [
                { label: 'Answer Question(s)', subMenu: 'answer' },
                { label: 'Summarize', subMenu: 'summarize' },
                { label: 'Explain', subMenu: 'explain' },
                { label: 'Improve Writing', subMenu: 'improve' },
                { label: 'Expand', action: 'Expand' },
                { label: 'Find Alternatives', action: 'Find Alternatives' },
                { label: 'Continue Writing', action: 'Continue Writing' },
            ],
        },
        answer: { title: 'Answer Question(s)', items: [ { label: 'Direct', action: 'Answer Question(s)', subAction: 'Direct' }, { label: 'Options', action: 'Answer Question(s)', subAction: 'Options' }, { label: 'Explanation', action: 'Answer Question(s)', subAction: 'Explanation' }, { label: 'Key Points', action: 'Answer Question(s)', subAction: 'Key Points' }, ], },
        summarize: { title: 'Summarize', items: [ { label: 'As Bullets', action: 'Summarize', subAction: 'As Bullets' }, { label: 'As a Paragraph', action: 'Summarize', subAction: 'As a Paragraph' }, { label: 'A Few Sentences', action: 'Summarize', subAction: 'A Few Sentences' }, { label: 'As an ELI5', action: 'Summarize', subAction: 'As an ELI5' }, ], },
        explain: { title: 'Explain', items: [ { label: 'Simply', action: 'Explain', subAction: 'Explain Simply' }, { label: 'With Analysis & Examples', action: 'Explain', subAction: 'With Analysis & Examples' }, { label: 'Step-by-Step', action: 'Explain', subAction: 'Step-by-Step' }, { label: 'Key Concepts', action: 'Explain', subAction: 'Key Concepts' }, ], },
        improve: { title: 'Improve Writing', items: [ { label: 'Style Changes', subMenu: 'style' }, { label: 'Tone Adjustments', subMenu: 'tone' }, ], },
        style: { title: 'Style Changes', items: [ { label: 'Academic', action: 'Improve Writing', subAction: 'Style Changes', nestedSubAction: 'Academic' }, { label: 'Formal', action: 'Improve Writing', subAction: 'Style Changes', nestedSubAction: 'Formal' }, { label: 'Casual', action: 'Improve Writing', subAction: 'Style Changes', nestedSubAction: 'Casual' }, { label: 'Custom Style...', action: 'Improve Writing', subAction: 'Style Changes', prompt: 'Enter custom style (e.g., "like a pirate")' }, ], },
        tone: { title: 'Tone Adjustments', items: [ { label: 'Confident', action: 'Improve Writing', subAction: 'Tone Adjustments', nestedSubAction: 'Confident' }, { label: 'Friendly', action: 'Improve Writing', subAction: 'Tone Adjustments', nestedSubAction: 'Friendly' }, { label: 'Professional', action: 'Improve Writing', subAction: 'Tone Adjustments', nestedSubAction: 'Professional' }, { label: 'Custom Tone...', action: 'Improve Writing', subAction: 'Tone Adjustments', prompt: 'Enter custom tone (e.g., "urgent but reassuring")' }, ], },
    };

    useLayoutEffect(() => {
        if (!menuRef.current) return;

        const menuRect = menuRef.current.getBoundingClientRect();
        const BUBBLE_HEIGHT = 32; // h-8 class
        const GAP = 8;
        
        const selectionYBottom = y;
        
        // Default position: below the selection
        let top = selectionYBottom + GAP;
        let left = x - menuRect.width / 2;

        // If it overflows the bottom, place it above where the bubble was
        if (top + menuRect.height > window.innerHeight - 10) {
            const bubbleYTop = selectionYBottom - BUBBLE_HEIGHT;
            top = bubbleYTop - menuRect.height - GAP;
        }

        // Clamp to window edges
        if (left < 10) left = 10;
        if (left + menuRect.width > window.innerWidth - 10) {
            left = window.innerWidth - menuRect.width - 10;
        }
        if (top < 10) top = 10;
            
        setPosition({ top, left });
    }, [x, y, currentMenu]);

    const handleItemClick = (item: MenuItem) => {
        if (item.subMenu) {
            setHistory([...history, currentMenu]);
            setCurrentMenu(item.subMenu);
        } else if (item.action) {
            if (item.prompt) {
                const customInput = window.prompt(item.prompt);
                if (customInput) onAction(item.action, item.subAction, item.nestedSubAction, customInput);
            } else {
                onAction(item.action, item.subAction, item.nestedSubAction);
            }
        }
    };

    const handleBack = () => {
        const prevMenu = history[history.length - 1];
        setHistory(history.slice(0, -1));
        setCurrentMenu(prevMenu || 'main');
    };

    const menuData = menuStructure[currentMenu];
    
    return (
        <div ref={menuRef} style={position} className="fixed z-50 w-64 bg-secondary/70 backdrop-blur-lg border border-border-color rounded-xl shadow-2xl text-text-primary text-sm font-medium animate-fade-in-fast">
            <div className="flex items-center justify-between p-2 border-b border-border-color">
                {currentMenu !== 'main' ? (
                    <button onClick={handleBack} className="p-1 rounded-md hover:bg-border-color"><BackIcon /></button>
                ) : <div className="w-6"></div>}
                <h4 className="font-semibold text-xs text-text-secondary">{menuData.title}</h4>
                <div className="flex items-center">
                    <button onClick={onMinimize} title="Minimize" className="p-1 rounded-md hover:bg-border-color"><MinimizeIcon /></button>
                    <button onClick={onClose} title="Close" className="p-1 rounded-md hover:bg-border-color"><CloseIcon /></button>
                </div>
            </div>
            <ul className="p-1 max-h-[50vh] overflow-y-auto">
                {menuData.items.map((item) => (
                    <li key={item.label}>
                        <button onClick={() => handleItemClick(item)} className="w-full text-left px-3 py-2 rounded-md hover:bg-border-color flex items-center justify-between transition-colors">
                            <span>{item.label}</span>
                            {item.subMenu && <span className="text-text-secondary">&rsaquo;</span>}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default AiContextMenu;