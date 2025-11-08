import React from 'react';
import { AppView } from '../types';

const TranscribeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);
const NewDocumentIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);
const ToolsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.096 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

interface HomeScreenProps {
    onNavigate: (view: AppView) => void;
    onNewDocument: () => void;
}

const FeatureButton: React.FC<{ onClick: () => void; children: React.ReactNode; colorClasses: string }> = ({ onClick, children, colorClasses }) => (
    <button
        onClick={onClick}
        className={`
            group relative flex items-center gap-3 px-6 py-3 font-semibold text-white 
            overflow-hidden rounded-full shadow-lg 
            transition-all duration-300 transform hover:-translate-y-1 
            ${colorClasses}
        `}
    >
        {/* Subtle inner shine for a glassy effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-1/2 bg-white/20 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
        <div className="relative z-10 flex items-center gap-3">
             {children}
        </div>
    </button>
);


const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, onNewDocument }) => {
    return (
        <div className="text-center min-h-[calc(100vh-150px)] flex flex-col items-center justify-center">
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-16 bg-gradient-to-r from-sky-400 to-emerald-400 text-transparent bg-clip-text">
                EduScribe AI
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
                <FeatureButton 
                    onClick={() => onNavigate(AppView.TRANSCRIBE)}
                    colorClasses="bg-gradient-to-br from-sky-500 to-indigo-600 hover:shadow-2xl hover:shadow-indigo-500/40"
                >
                    <TranscribeIcon />
                    <span>Transcribe</span>
                </FeatureButton>

                <FeatureButton 
                    onClick={onNewDocument}
                    colorClasses="bg-gradient-to-br from-emerald-500 to-teal-600 hover:shadow-2xl hover:shadow-teal-500/40"
                >
                    <NewDocumentIcon />
                    <span>New Document</span>
                </FeatureButton>

                <FeatureButton 
                    onClick={() => onNavigate(AppView.OTHER_TOOLS)}
                    colorClasses="bg-gradient-to-br from-amber-500 to-orange-600 hover:shadow-2xl hover:shadow-orange-500/40"
                >
                    <ToolsIcon />
                    <span>Study Tools</span>
                </FeatureButton>
            </div>
        </div>
    );
};

export default HomeScreen;