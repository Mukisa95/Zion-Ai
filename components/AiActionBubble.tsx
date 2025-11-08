import React from 'react';

interface AiActionBubbleProps {
    x: number;
    y: number;
    onClick: () => void;
}

const LightbulbIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"></path></svg>;

const AiActionBubble: React.FC<AiActionBubbleProps> = ({ x, y, onClick }) => {
    return (
        <button
            style={{ top: y, left: x }}
            className="fixed z-40 flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg transform -translate-y-full -translate-x-1/2 hover:scale-110 transition-transform animate-fade-in-fast"
            title="AI Actions"
            onClick={onClick}
        >
            <LightbulbIcon />
        </button>
    );
};

export default AiActionBubble;
