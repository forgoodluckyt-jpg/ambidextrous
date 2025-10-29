
import React, { useState, useEffect } from 'react';
import { Profile } from '../App';
import { MicrophoneIcon, MicOffIcon, VideoIcon, VideoOffIcon, EndCallIcon } from './icons';

interface CallViewProps {
    currentUser: Profile;
    partner: Profile;
    onEndCall: () => void;
}

const CallView: React.FC<CallViewProps> = ({ currentUser, partner, onEndCall }) => {
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setDuration(prev => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="fixed inset-0 z-[100] call-view-bg flex flex-col page-fade-in">
            {/* Partner's Video (Main View) */}
            <div className="relative flex-grow flex items-center justify-center overflow-hidden">
                <img src={partner.picture} alt={partner.name} className="absolute w-full h-full object-cover blur-md scale-110 opacity-50" />
                <div className="relative text-center text-white">
                    <img src={partner.picture} alt={partner.name} className="w-40 h-40 rounded-full object-cover border-4 border-white/20 shadow-2xl" />
                    <h2 className="mt-4 text-3xl font-bold">{partner.name}</h2>
                    <p className="text-lg opacity-80">{formatDuration(duration)}</p>
                </div>
            </div>

            {/* Current User's Video (PiP) */}
            <div className={`absolute bottom-24 right-6 w-32 h-48 md:w-48 md:h-64 rounded-xl overflow-hidden aura-glass transition-opacity duration-300 ${isCameraOff ? 'opacity-50' : 'opacity-100'}`}>
                <img src={currentUser.picture} alt={currentUser.name} className={`w-full h-full object-cover transition-all duration-300 ${isCameraOff ? 'blur-md' : 'blur-none'}`} />
                {isCameraOff && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><VideoOffIcon className="w-8 h-8 text-white"/></div>}
                <div className="absolute bottom-2 left-2 text-sm text-white bg-black/30 px-2 py-0.5 rounded">You</div>
            </div>

            {/* Controls */}
            <div className="flex-shrink-0 flex justify-center items-center gap-6 p-6">
                <button onClick={() => setIsMuted(!isMuted)} className="call-control-btn text-white" title={isMuted ? "Unmute" : "Mute"}>
                    {isMuted ? <MicOffIcon className="w-6 h-6"/> : <MicrophoneIcon className="w-6 h-6"/>}
                </button>
                <button onClick={() => setIsCameraOff(!isCameraOff)} className="call-control-btn text-white" title={isCameraOff ? "Turn Camera On" : "Turn Camera Off"}>
                    {isCameraOff ? <VideoOffIcon className="w-6 h-6"/> : <VideoIcon className="w-6 h-6"/>}
                </button>
                <button onClick={onEndCall} className="call-control-btn bg-red-500 hover:bg-red-600 text-white" title="End Call">
                    <EndCallIcon className="w-8 h-8" />
                </button>
            </div>
        </div>
    );
};

export default CallView;
