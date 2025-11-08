import React from 'react';

const BackIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>;
const HomeIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></svg>;

interface ScreenHeaderProps {
    onBack: () => void;
    onHome: () => void;
    children: React.ReactNode;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({ onBack, onHome, children }) => (
    <div className="flex items-center gap-2 mb-8">
         <button onClick={onBack} title="Back" className="p-2 rounded-md hover:bg-border-color text-text-secondary hover:text-text-primary transition-colors"><BackIcon /></button>
         <button onClick={onHome} title="Home" className="p-2 rounded-md hover:bg-border-color text-text-secondary hover:text-text-primary transition-colors"><HomeIcon /></button>
         <div className="text-3xl font-bold">{children}</div>
    </div>
);

export default ScreenHeader;
