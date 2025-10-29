

import React, { useState, useEffect, useRef } from 'react';
import { EditIcon, VerifiedBadgeIcon, CameraIcon, MessageCircleIcon, PhoneIcon, AwardIcon } from './icons';
import EditProfileModal from './EditProfileModal';
import { Profile, AppView, NFT, Theme } from '../App';
import GenerateProfilePictureModal from './GenerateProfilePictureModal';
import EIdCard from './EIdCard';

// Copied from ProdNetPage.tsx for reuse
const CircularProgress: React.FC<{ score: number, color: string }> = ({ score, color }) => {
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const [offset, setOffset] = useState(circumference);
    const ref = useRef<SVGCircleElement>(null);

    useEffect(() => {
        setOffset(circumference);
        const timer = setTimeout(() => {
            const observer = new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) {
                    setOffset(circumference - (score / 100) * circumference);
                    observer.unobserve(entry.target);
                }
            }, { threshold: 0.5 });
            if(ref.current) observer.observe(ref.current);
            return () => observer.disconnect();
        }, 100);
        return () => clearTimeout(timer);
    }, [score, circumference]);

    return (
        <div className="relative w-28 h-28">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle stroke="var(--glass-border)" strokeWidth="6" fill="transparent" r={radius} cx="50" cy="50" />
                <circle
                    ref={ref}
                    className="progress-ring-circle"
                    stroke={color} strokeWidth="6" fill="transparent"
                    r={radius} cx="50" cy="50"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    strokeLinecap="round"
                />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-orbitron font-bold text-xl text-text-primary">{score}</span>
        </div>
    );
};

interface ProfilePageProps {
  profile: Profile;
  isCurrentUser: boolean;
  onUpdateProfile: (updates: { name: string; title: string; bio: string; skills: string[]; }) => void;
  onUpdatePicture: (pictureDataUrl: string) => void;
  onNavigate: (view: AppView, profile?: Profile) => void;
  onlineUsers: Set<string>;
  onStartCall: (partner: Profile) => void;
  allUserProfiles: Profile[];
  nfts: NFT[];
  theme: Theme;
  currentUserProfile: Profile;
  onToggleFollow: (targetEmail: string) => void;
}

const formatFollowerCount = (num: number): string => {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toLocaleString();
};


const ProfilePage: React.FC<ProfilePageProps> = ({ profile, isCurrentUser, onUpdateProfile, onUpdatePicture, onNavigate, onlineUsers, onStartCall, allUserProfiles, nfts, theme, currentUserProfile, onToggleFollow }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [newPicture, setNewPicture] = useState<File | null>(null);
  const [newPicturePreview, setNewPicturePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isFollowing = currentUserProfile?.followingList?.includes(profile.email);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setNewPicture(file);
      setNewPicturePreview(URL.createObjectURL(file));
    }
  };

  const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
  });

  const handleSavePicture = async () => {
    if (newPicture) {
        const dataUrl = await fileToBase64(newPicture);
        onUpdatePicture(dataUrl);
        setNewPicture(null);
        setNewPicturePreview(null);
    }
  };

  const handleCancelPicture = () => {
    setNewPicture(null);
    setNewPicturePreview(null);
  };
  
  const handleUploadClick = () => {
      setIsGenerateModalOpen(false);
      fileInputRef.current?.click();
  };


  useEffect(() => {
    handleCancelPicture();
  }, [profile.picture]);


  return (
    <>
      <section className="py-20 sm:py-28">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl aura-glass">
              <div className="flex flex-col sm:flex-row items-center gap-8">
                <div className="relative flex-shrink-0 group">
                    <img src={newPicturePreview || profile.picture} alt={profile.name} className="w-32 h-32 rounded-full border-4 border-accent-primary object-cover shadow-lg" style={{boxShadow: '0 0 30px var(--glow-primary)'}} />
                    {isCurrentUser && (
                        <>
                            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                            <button onClick={() => setIsGenerateModalOpen(true)} className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" aria-label="Change profile picture">
                                <CameraIcon className="w-8 h-8" />
                            </button>
                        </>
                    )}
                    {onlineUsers.has(profile.email) && (
                        <div className="absolute bottom-2 right-2 w-4 h-4 bg-green-400 rounded-full border-2 border-bg-secondary" title="Online"></div>
                    )}
                    {profile.verified &&
                        <div className="absolute -bottom-1 -right-1">
                        <VerifiedBadgeIcon className="w-10 h-10" />
                        </div>
                    }
                </div>

                <div className="text-center sm:text-left w-full">
                  <h2 className="text-3xl sm:text-4xl font-bold font-orbitron text-text-primary">{profile.name}</h2>
                  <p className="mt-2 text-lg text-accent-primary font-mono">{profile.email}</p>
                  <p className="mt-1 text-md text-text-secondary">{profile.title}</p>
                  <div className="mt-4 flex items-center justify-center sm:justify-start gap-3 flex-wrap">
                      {!isCurrentUser && (
                        <button 
                            onClick={() => onToggleFollow(profile.email)}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 font-semibold rounded-lg transition-all ${isFollowing ? 'bg-accent-secondary/10 text-text-primary hover:bg-accent-secondary/20' : 'bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20'}`}
                        >
                            {isFollowing ? 'Unfollow' : 'Follow'}
                        </button>
                      )}
                      <button onClick={() => onNavigate('messages', profile)} className="inline-flex items-center gap-2 px-5 py-2.5 font-semibold text-text-primary bg-accent-primary/10 rounded-lg hover:bg-accent-primary/20 border border-transparent hover:border-accent-primary/50 transition-all">
                          <MessageCircleIcon className="w-5 h-5" />
                          Message
                      </button>
                       {!isCurrentUser && (
                         <button onClick={() => onStartCall(profile)} className="inline-flex items-center gap-2 px-5 py-2.5 font-semibold text-text-primary bg-accent-primary/10 rounded-lg hover:bg-accent-primary/20 border border-transparent hover:border-accent-primary/50 transition-all">
                            <PhoneIcon className="w-5 h-5" />
                            Call
                         </button>
                       )}
                    {isCurrentUser && !newPicturePreview && (
                      <button onClick={() => setIsEditModalOpen(true)} className="inline-flex items-center gap-2 px-5 py-2.5 font-semibold text-text-primary bg-accent-primary/10 rounded-lg hover:bg-accent-primary/20 border border-transparent hover:border-accent-primary/50 transition-all">
                          <EditIcon className="w-5 h-5" />
                          Edit
                      </button>
                    )}
                    {isCurrentUser && newPicturePreview && (
                        <div className="flex items-center gap-4">
                            <button onClick={handleSavePicture} className="px-4 py-2 text-sm font-semibold rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors">Save</button>
                            <button onClick={handleCancelPicture} className="px-4 py-2 text-sm font-semibold rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">Cancel</button>
                        </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-glass-border pt-8 text-center sm:text-left">
                  <div className="flex justify-center sm:justify-start gap-6 mb-4">
                      <div className="text-center">
                          <p className="font-bold font-orbitron text-xl text-text-primary">{formatFollowerCount(profile.followers)}</p>
                          <p className="text-sm text-text-secondary">Followers</p>
                      </div>
                      <div className="text-center">
                          <p className="font-bold font-orbitron text-xl text-text-primary">{formatFollowerCount(profile.following)}</p>
                          <p className="text-sm text-text-secondary">Following</p>
                      </div>
                      {isCurrentUser && (
                           <div className="text-center">
                            <p className="font-bold font-orbitron text-xl text-text-primary flex items-center justify-center gap-1.5"><AwardIcon className="w-5 h-5 text-accent-tertiary" />{profile.adtBalance.toLocaleString()}</p>
                            <p className="text-sm text-text-secondary">ADT Balance</p>
                          </div>
                      )}
                  </div>
                  <p className="text-text-secondary">{profile.bio}</p>
              </div>


              <div className="flex justify-around my-8 border-t border-b border-glass-border py-8">
                  <div className="flex flex-col items-center">
                      <CircularProgress score={profile.amdexScore} color="var(--accent-primary)" />
                      <p className="text-sm text-text-secondary mt-2">Amdex Score</p>
                  </div>
                  <div className="flex flex-col items-center">
                      <CircularProgress score={profile.employerCompatibility} color="var(--accent-secondary)" />
                      <p className="text-sm text-text-secondary mt-2">Employer Comp.</p>
                  </div>
              </div>
              
              {nfts.length > 0 && (
                <div className="my-8">
                    <h4 className="font-bold text-text-primary mb-4 text-center">Collectibles</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       {nfts.map(nft => (
                           <div key={nft.id} className="rounded-lg aura-glass p-2 group overflow-hidden">
                               <img src={nft.imageUrl} alt={nft.name} className="w-full aspect-square object-cover rounded-md transition-transform duration-300 group-hover:scale-105 pixelated-nft" />
                               <div className="mt-2 text-center">
                                   <p className="text-sm font-semibold truncate text-text-primary">{nft.name}</p>
                                   <p className="text-xs text-text-secondary">by {allUserProfiles.find(p=>p.email === nft.creator.email)?.name || 'Unknown'}</p>
                               </div>
                           </div>
                       ))}
                    </div>
                </div>
              )}

              <div className="text-center my-8">
                  <h4 className="font-bold text-text-primary mb-4">Top Skills</h4>
                  <div className="flex flex-wrap justify-center gap-2">
                      {profile.skills.map(s => <span key={s} className="px-3 py-1 text-sm rounded-full bg-accent-primary/10 text-accent-primary">{s}</span>)}
                  </div>
              </div>

              {isCurrentUser && <EIdCard profile={profile} theme={theme} />}
          </div>
        </div>
      </section>
      {isCurrentUser && (
        <EditProfileModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            user={profile}
            onSave={onUpdateProfile}
        />
      )}
      {isCurrentUser && (
          <GenerateProfilePictureModal
            isOpen={isGenerateModalOpen}
            onClose={() => setIsGenerateModalOpen(false)}
            onPictureGenerated={onUpdatePicture}
            onUploadClick={handleUploadClick}
          />
      )}
    </>
  );
};

export default ProfilePage;