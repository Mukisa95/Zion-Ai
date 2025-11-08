
import React, { useEffect } from 'react';

interface ImageViewerModalProps {
    imageUrl: string;
    onClose: () => void;
}

const ImageViewerModal: React.FC<ImageViewerModalProps> = ({ imageUrl, onClose }) => {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    return (
        <div 
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div className="relative max-w-5xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <img src={imageUrl} alt="Full view" className="block max-w-full max-h-[90vh] object-contain rounded-md shadow-2xl"/>
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 bg-danger text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold hover:opacity-90 transition-opacity"
                    aria-label="Close image viewer"
                >
                    &times;
                </button>
            </div>
        </div>
    );
};

export default ImageViewerModal;
