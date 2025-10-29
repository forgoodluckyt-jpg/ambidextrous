

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HeartIcon, MessageCircleIcon, CodeIcon, ImageIcon, ShareIcon, CopyIcon, VerifiedBadgeIcon, SearchIcon, FlameIcon, TrashIcon, BarChartIcon, CloseIcon, StorefrontIcon, PhoneIcon, AwardIcon, ClipboardListIcon } from './icons';
import { AppView, User, Profile, UniversityStory, NFT, Task } from '../App';
import StoryViewer from './StoryViewer';
import Marketplace from './Marketplace';
import TasksTab from './TasksTab';
import WalletWidget from './WalletWidget';

// --- DATA & TYPES ---
interface PostComment {
    id: number;
    author: { name: string; avatarUrl: string; };
    text: string;
    timestamp: string;
}

interface PollOption {
    text: string;
    votes: string[]; // array of user emails
}

export interface Post {
    id: number;
    author: Profile;
    timestamp: string; text: string; imageUrl?: string;
    codeSnippet?: { language: string; code: string; };
    poll?: {
        question: string;
        options: PollOption[];
    };
    homework?: {
        subject: string;
        dueDate: string;
    };
    likes: number;
    likedBy: string[];
    comments: PostComment[];
}

const POST_HISTORY_KEY = 'ambidextrous_post_history_v3';

// --- COMPONENTS ---

const useIntersectionObserver = (options: IntersectionObserverInit) => {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                element.classList.add('is-visible');
                observer.unobserve(element);
            }
        }, options);
        observer.observe(element);
        return () => { if (element) observer.unobserve(element); };
    }, [options]);
    return ref;
};

const AvatarWithStreak: React.FC<{ profile: Profile; size?: string; isOnline?: boolean }> = ({ profile, size = 'w-12 h-12', isOnline }) => (
    <div className="relative flex-shrink-0">
        <img src={profile.picture} alt={profile.name} className={`${size} rounded-full object-cover border-2 border-accent-primary/50 transition-transform duration-300 group-hover:scale-110`} />
        {isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-bg-secondary" title="Online"></div>}
        {profile.productivityStreak > 0 && (
            <div className="absolute -top-1 -right-1 flex items-center gap-0.5 px-1.5 py-0.5 bg-accent-secondary rounded-full text-white text-xs font-bold" title={`${profile.productivityStreak} day streak`} style={{ boxShadow: '0 0 8px var(--glow-secondary)' }}>
                <FlameIcon className="w-3 h-3" />
                <span>{profile.productivityStreak}</span>
            </div>
        )}
    </div>
);

const formatFollowerCount = (num: number): string => {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toLocaleString();
};

const UserProfileCard: React.FC<{ profile: Profile; onNavigate: (view: AppView, profile?: Profile) => void; variant: 'full' | 'compact'; isOnline?: boolean; onStartCall: (partner: Profile) => void; isLiteMode?: boolean; onToggleFollow: (targetEmail: string) => void; currentUserProfile: Profile; }> = ({ profile, onNavigate, variant, isOnline, onStartCall, isLiteMode, onToggleFollow, currentUserProfile }) => {
    const isFollowing = currentUserProfile.followingList?.includes(profile.email);
    const isCurrentUser = currentUserProfile.email === profile.email;
    
    if (variant === 'compact') {
        return (
            <div className="p-4 rounded-xl aura-glass person-card flex items-center gap-4 group">
                <div onClick={() => onNavigate('profile', profile)} className="flex-grow flex items-center gap-4 cursor-pointer min-w-0">
                    <AvatarWithStreak profile={profile} size="w-14 h-14" isOnline={isOnline} />
                    <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-text-primary truncate">{profile.name}</h4>
                            {profile.verified && <VerifiedBadgeIcon className="w-4 h-4 flex-shrink-0" />}
                        </div>
                        <p className="text-xs text-text-secondary truncate">{profile.title}</p>
                    </div>
                </div>
                <div className="flex-shrink-0 flex items-center gap-2">
                     {!isCurrentUser && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onToggleFollow(profile.email); }} 
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${isFollowing ? 'bg-accent-secondary/10 text-accent-secondary hover:bg-accent-secondary/20' : 'bg-accent-primary/10 text-accent-primary hover:bg-accent-primary/20'}`}
                        >
                            {isFollowing ? 'Unfollow' : 'Follow'}
                        </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); onNavigate('messages', profile); }} className="p-2 rounded-full hover:bg-accent-primary/10 transition-colors"><MessageCircleIcon className="w-4 h-4 text-text-secondary" /></button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 rounded-2xl aura-glass">
            <div className="flex flex-col items-center text-center">
                <div className="relative flex-shrink-0 cursor-pointer group" onClick={() => onNavigate('profile', profile)}>
                    <AvatarWithStreak profile={profile} size="w-20 h-20" isOnline={isOnline} />
                    {profile.verified && <div className="absolute -bottom-1 -right-1"><VerifiedBadgeIcon className="w-8 h-8" /></div>}
                </div>
                <h3 className="mt-4 text-xl font-bold text-text-primary">{profile.name}</h3>
                <p className="text-sm text-text-secondary">{profile.title}</p>
                 <div className="flex justify-center gap-6 my-4">
                      <div><p className="font-bold font-orbitron text-lg text-text-primary">{formatFollowerCount(profile.followers)}</p><p className="text-xs text-text-secondary">Followers</p></div>
                      <div><p className="font-bold font-orbitron text-lg text-text-primary">{formatFollowerCount(profile.following)}</p><p className="text-xs text-text-secondary">Following</p></div>
                  </div>
                <div className="w-full mt-2 flex flex-col gap-2">
                    <button onClick={() => onNavigate('profile', profile)} className="w-full px-4 py-2 font-semibold rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20 transition-colors">View Profile</button>
                    {!isCurrentUser && (
                        <button 
                            onClick={() => onToggleFollow(profile.email)} 
                            className={`w-full px-4 py-2 font-semibold rounded-lg transition-colors ${isFollowing ? 'bg-accent-secondary/10 text-text-primary hover:bg-accent-secondary/20' : 'bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20'}`}
                        >
                            {isFollowing ? 'Unfollow' : 'Follow'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const UniversityStories: React.FC<{ stories: UniversityStory[]; onStorySelect: (story: UniversityStory) => void; }> = ({ stories, onStorySelect }) => (
    <div className="p-4 rounded-2xl aura-glass">
        <h3 className="font-bold text-text-primary mb-4 px-2">Stories</h3>
        <div className="flex space-x-4 overflow-x-auto pb-2">
            {stories.map(uni => (
                <div key={uni.id} className="flex-shrink-0 text-center w-20 cursor-pointer group" onClick={() => onStorySelect(uni)}>
                    <div className="w-16 h-16 mx-auto rounded-full p-1 bg-gradient-to-tr from-accent-primary to-accent-secondary group-hover:scale-110 transition-transform">
                         <div className="bg-bg-secondary rounded-full p-1 w-full h-full flex items-center justify-center">
                            <img src={uni.crest} alt={`${uni.name} crest`} className="w-full h-full object-contain p-1 pixelated-nft" />
                         </div>
                    </div>
                    <p className="text-xs mt-2 text-text-secondary truncate">{uni.name}</p>
                </div>
            ))}
        </div>
    </div>
);

const Leaderboard: React.FC<{ users: Profile[]; currentUser: Profile }> = ({ users, currentUser }) => {
    const sortedUsers = useMemo(() => 
        [...users].sort((a, b) => b.amdexScore - a.amdexScore), 
    [users]);
    
    const top3 = sortedUsers.slice(0, 3);
    const currentUserRank = sortedUsers.findIndex(u => u.email === currentUser.email) + 1;
    const isUserInTop3 = currentUserRank > 0 && currentUserRank <= 3;

    return (
        <div className="p-4 rounded-2xl aura-glass">
            <h3 className="font-bold text-text-primary mb-4 px-2">Study Score Leaderboard</h3>
            <div className="space-y-3">
                {top3.map((user, index) => (
                    <div key={user.email} className="flex items-center gap-3 p-2 rounded-lg bg-bg-primary/50">
                        <span className={`font-bold text-lg w-6 text-center ${index === 0 ? 'text-yellow-400' : index === 1 ? 'text-gray-300' : 'text-yellow-600'}`}>{index + 1}</span>
                        <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full object-cover"/>
                        <div className="flex-grow min-w-0"><p className="text-sm font-semibold truncate text-text-primary">{user.name}</p></div>
                        <div className="flex items-center gap-1 font-mono text-sm text-accent-primary">{user.amdexScore}</div>
                    </div>
                ))}
                {!isUserInTop3 && currentUserRank > 0 && (
                     <div className="flex items-center gap-3 p-2 rounded-lg bg-accent-primary/10 mt-3 border border-accent-primary/50">
                        <span className="font-bold text-lg w-6 text-center text-text-primary">{currentUserRank}</span>
                        <img src={currentUser.picture} alt={currentUser.name} className="w-8 h-8 rounded-full object-cover"/>
                        <div className="flex-grow min-w-0"><p className="text-sm font-semibold truncate text-text-primary">{currentUser.name}</p></div>
                        <div className="flex items-center gap-1 font-mono text-sm text-accent-primary">{currentUser.amdexScore}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

const CommentSection: React.FC<{ comments: PostComment[]; onAddComment: (text: string) => void; author: { name: string; avatarUrl: string; } }> = ({ comments, onAddComment, author }) => {
    const [commentText, setCommentText] = useState('');
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(commentText.trim()){
            onAddComment(commentText.trim());
            setCommentText('');
        }
    };
    return (
        <div className="pt-4 mt-4 border-t border-glass-border">
            {comments.map(c => (
                <div key={c.id} className="flex items-start gap-3 mb-3">
                    <img src={c.author.avatarUrl} alt={c.author.name} className="w-8 h-8 rounded-full object-cover"/>
                    <div>
                        <p className="text-sm bg-bg-secondary px-3 py-2 rounded-lg">
                            <span className="font-semibold text-text-primary block">{c.author.name}</span>
                            <span className="text-text-secondary">{c.text}</span>
                        </p>
                        <span className="text-xs text-text-secondary pl-3">{c.timestamp}</span>
                    </div>
                </div>
            ))}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 mt-4">
                <img src={author.avatarUrl} alt={author.name} className="w-8 h-8 rounded-full object-cover"/>
                <input type="text" value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write a comment..." className="w-full bg-bg-secondary px-4 py-2 rounded-full text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary"/>
            </form>
        </div>
    );
};

const PollDisplay: React.FC<{ post: Post, onVote: (postId: number, optionIndex: number) => void; currentUserEmail: string }> = ({ post, onVote, currentUserEmail }) => {
    if (!post.poll) return null;
    const totalVotes = post.poll.options.reduce((sum, option) => sum + option.votes.length, 0);
    const userVote = post.poll.options.findIndex(option => option.votes.includes(currentUserEmail));
    return (
        <div className="mt-4 space-y-3">
            <h4 className="font-semibold text-text-primary">{post.poll.question}</h4>
            {post.poll.options.map((option, index) => {
                const isVoted = userVote !== -1;
                const percentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
                return isVoted ? (
                    <div key={index} className={`relative p-3 rounded-lg overflow-hidden border poll-result-bar-bg ${userVote === index ? 'poll-option-voted' : 'border-transparent'}`}>
                        <div className="absolute top-0 left-0 h-full poll-result-bar" style={{ width: `${percentage}%` }}></div>
                        <div className="relative flex justify-between items-center text-sm">
                            <span className="font-semibold text-text-primary">{option.text}</span>
                            <span className="font-mono text-text-secondary">{percentage.toFixed(0)}%</span>
                        </div>
                    </div>
                ) : (
                    <button key={index} onClick={() => onVote(post.id, index)} className="w-full text-left p-3 rounded-lg poll-option-button text-text-primary">
                        {option.text}
                    </button>
                );
            })}
            <p className="text-xs text-text-secondary text-right">{totalVotes} vote{totalVotes !== 1 ? 's' : ''}</p>
        </div>
    );
};


const PostCard: React.FC<{ post: Post; index: number; onLike: (id: number) => void; onComment: (id: number, text: string) => void; onDelete: (id: number) => void; onVote: (id: number, optionIndex: number) => void; onNavigate: (view: AppView, profile?: Profile) => void; currentUser: User; isAuthorOnline?: boolean }> = ({ post, index, onLike, onComment, onDelete, onVote, onNavigate, currentUser, isAuthorOnline }) => {
    const [isCommentsVisible, setIsCommentsVisible] = useState(false);
    const postRef = useIntersectionObserver({ threshold: 0.1 });
    return (
        <div ref={postRef} className="p-6 rounded-2xl aura-glass mb-6 scroll-reveal" style={{ transitionDelay: `${Math.min(index * 100, 500)}ms` }}>
             <div className="flex items-start mb-4">
                <div className="flex-grow flex items-center">
                    <div className="cursor-pointer group" onClick={() => onNavigate('profile', post.author)}><AvatarWithStreak profile={post.author} isOnline={isAuthorOnline} /></div>
                    <div className="ml-4 flex-grow">
                        <div className="flex items-center gap-2">
                             <h4 className="font-bold text-text-primary cursor-pointer" onClick={() => onNavigate('profile', post.author)}>{post.author.name}</h4>
                             {post.author.verified && <VerifiedBadgeIcon className="w-4 h-4" />}
                        </div>
                        <p className="text-xs text-text-secondary">{post.timestamp}</p>
                    </div>
                </div>
                {currentUser.email === post.author.email && (
                    <button onClick={() => onDelete(post.id)} className="p-2 rounded-full text-text-secondary hover:bg-red-500/10 hover:text-red-400 transition-colors flex-shrink-0" title="Delete post"><TrashIcon className="w-5 h-5" /></button>
                )}
            </div>
            {post.text && <p className="text-text-secondary mb-4">{post.text}</p>}
            {post.imageUrl && <img src={post.imageUrl} alt="Post content" className="rounded-lg w-full h-auto object-cover border border-glass-border" />}
            {post.codeSnippet && <div className="bg-bg-primary rounded-lg p-4 font-mono text-sm relative"><pre><code className={`language-${post.codeSnippet.language}`}>{post.codeSnippet.code}</code></pre></div>}
            {post.poll && <PollDisplay post={post} onVote={onVote} currentUserEmail={currentUser.email} />}
            {post.homework && (
                <div className="mt-4 p-4 rounded-lg bg-bg-primary/50 border border-glass-border">
                    <div className="flex items-center gap-3">
                        <ClipboardListIcon className="w-6 h-6 text-accent-tertiary flex-shrink-0" />
                        <div>
                            <h4 className="font-bold text-text-primary">Homework: {post.homework.subject}</h4>
                            <p className="text-xs text-text-secondary">Due: {post.homework.dueDate}</p>
                        </div>
                    </div>
                </div>
            )}
            <div className="mt-4 flex justify-between items-center text-sm text-text-secondary"><span>{post.likes} Likes</span><span>{post.comments.length} Comments</span></div>
            <div className="mt-2 pt-2 border-t border-glass-border flex justify-around">
                <button onClick={() => onLike(post.id)} className={`flex items-center gap-2 p-2 rounded-lg hover:bg-accent-primary/10 transition-colors ${post.likedBy.includes(currentUser.email) ? 'text-accent-secondary' : 'text-text-secondary'}`}><HeartIcon className="w-5 h-5" filled={post.likedBy.includes(currentUser.email)} /> Like</button>
                <button onClick={() => setIsCommentsVisible(!isCommentsVisible)} className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent-primary/10 text-text-secondary transition-colors"><MessageCircleIcon className="w-5 h-5"/> Comment</button>
                <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent-primary/10 text-text-secondary transition-colors"><ShareIcon className="w-5 h-5"/> Share</button>
            </div>
            {isCommentsVisible && <CommentSection comments={post.comments} onAddComment={(text) => onComment(post.id, text)} author={{name: currentUser.name, avatarUrl: currentUser.picture}} />}
        </div>
    );
};

const CreatePost: React.FC<{ user: User; onPost: (post: Partial<Post>) => void; isLiteMode?: boolean }> = ({ user, onPost, isLiteMode }) => {
    const [text, setText] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [postType, setPostType] = useState<'text' | 'poll' | 'code' | 'homework'>('text');
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [homeworkSubject, setHomeworkSubject] = useState('');
    const [homeworkDueDate, setHomeworkDueDate] = useState('');

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]; setImageFile(file); setImagePreview(URL.createObjectURL(file));
        }
    };
    
    const resetComposer = () => { 
        setText(''); setImageFile(null); setImagePreview(null); 
        setPollQuestion(''); setPollOptions(['', '']); 
        setCode(''); setLanguage('javascript'); 
        setHomeworkSubject(''); setHomeworkDueDate('');
        setPostType('text'); if(fileInputRef.current) fileInputRef.current.value = ""; 
    };

    const handleSubmit = () => {
        const basePost = { text, imageUrl: imagePreview ? imagePreview : undefined };
        if (isLiteMode) {
            if (postType === 'homework' && homeworkSubject.trim()) {
                onPost({ ...basePost, homework: { subject: homeworkSubject, dueDate: homeworkDueDate || 'Not set' } });
            } else if (text.trim() || imageFile) {
                onPost(basePost);
            } else return;
        } else {
            if (postType === 'poll' && pollQuestion.trim() && pollOptions.every(o => o.trim())) onPost({ ...basePost, poll: { question: pollQuestion, options: pollOptions.map(o => ({ text: o, votes: [] })) } });
            else if (postType === 'code' && code.trim()) onPost({ ...basePost, codeSnippet: { language, code } });
            else if (text.trim() || imageFile) onPost(basePost);
            else return;
        }
        resetComposer();
    };
    
    const canPost = text.trim() || imageFile || (postType === 'poll' && pollQuestion.trim() && pollOptions.every(o => o.trim())) || (postType === 'code' && code.trim()) || (postType === 'homework' && homeworkSubject.trim());
    const handlePollOptionChange = (index: number, value: string) => setPollOptions(pollOptions.map((o, i) => i === index ? value : o));
    const addPollOption = () => setPollOptions([...pollOptions, '']);
    const removePollOption = (index: number) => setPollOptions(pollOptions.filter((_, i) => i !== index));

    return (
        <div className="p-4 rounded-2xl aura-glass mb-6">
            <div className="flex items-start gap-4">
                <img src={user.picture} alt={user.name} className="w-12 h-12 rounded-full object-cover"/>
                <textarea value={text} onChange={e => setText(e.target.value)} placeholder={`What's on your mind, ${user.name.split(' ')[0]}?`} rows={2} className="w-full bg-bg-primary/50 p-3 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary"/>
            </div>
            {/* Poll */}
            {!isLiteMode && postType === 'poll' && (
                <div className="mt-4 ml-16 space-y-2">
                    <input type="text" value={pollQuestion} onChange={e => setPollQuestion(e.target.value)} placeholder="Poll Question" className="w-full bg-bg-secondary p-2 rounded-lg text-sm" />
                    {pollOptions.map((opt, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <input type="text" value={opt} onChange={e => handlePollOptionChange(i, e.target.value)} placeholder={`Option ${i+1}`} className="w-full bg-bg-secondary p-2 rounded-lg text-sm" />
                            {pollOptions.length > 2 && <button onClick={() => removePollOption(i)}><CloseIcon className="w-4 h-4 text-text-secondary" /></button>}
                        </div>
                    ))}
                    {pollOptions.length < 5 && <button onClick={addPollOption} className="text-xs text-accent-primary">+ Add option</button>}
                </div>
            )}
            {/* Code */}
            {!isLiteMode && postType === 'code' && (
                 <div className="mt-4 ml-16 space-y-2">
                    <select value={language} onChange={e => setLanguage(e.target.value)} className="w-full bg-bg-secondary p-2 rounded-lg text-sm">
                        <option value="javascript">JavaScript</option><option value="python">Python</option><option value="html">HTML</option><option value="css">CSS</option>
                    </select>
                    <textarea value={code} onChange={e => setCode(e.target.value)} placeholder="Enter your code..." rows={5} className="w-full bg-bg-secondary p-2 rounded-lg text-sm font-mono"/>
                 </div>
            )}
            {/* Homework */}
            {isLiteMode && postType === 'homework' && (
                <div className="mt-4 ml-16 space-y-2">
                    <input type="text" value={homeworkSubject} onChange={e => setHomeworkSubject(e.target.value)} placeholder="Subject (e.g., Algebra II)" className="w-full bg-bg-secondary p-2 rounded-lg text-sm" />
                    <input type="text" value={homeworkDueDate} onChange={e => setHomeworkDueDate(e.target.value)} placeholder="Due Date (e.g., Friday)" className="w-full bg-bg-secondary p-2 rounded-lg text-sm" />
                </div>
            )}
            {imagePreview && <div className="mt-4 ml-16 relative w-fit"><img src={imagePreview} className="max-h-40 rounded-lg"/><button onClick={() => { setImagePreview(null); setImageFile(null); if(fileInputRef.current) fileInputRef.current.value = ""; }} className="absolute -top-2 -right-2 bg-black/70 text-white rounded-full p-0.5"><CloseIcon className="w-4 h-4"/></button></div>}
            <div className="flex justify-between items-center mt-4 ml-16">
                <div className="flex items-center gap-4">
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" id="image-upload"/>
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 text-text-secondary hover:text-accent-primary transition-colors" title="Add Image"><ImageIcon className="w-5 h-5"/></button>
                    {isLiteMode ? (
                        <button onClick={() => setPostType(postType === 'homework' ? 'text' : 'homework')} className={`flex items-center gap-2 transition-colors ${postType === 'homework' ? 'text-accent-primary' : 'text-text-secondary hover:text-accent-primary'}`} title="Add Homework"><ClipboardListIcon className="w-5 h-5"/></button>
                    ) : (
                        <>
                        <button onClick={() => setPostType(postType === 'poll' ? 'text' : 'poll')} className={`flex items-center gap-2 transition-colors ${postType === 'poll' ? 'text-accent-primary' : 'text-text-secondary hover:text-accent-primary'}`} title="Create Poll"><BarChartIcon className="w-5 h-5"/></button>
                        <button onClick={() => setPostType(postType === 'code' ? 'text' : 'code')} className={`flex items-center gap-2 transition-colors ${postType === 'code' ? 'text-accent-primary' : 'text-text-secondary hover:text-accent-primary'}`} title="Add Code Snippet"><CodeIcon className="w-5 h-5"/></button>
                        </>
                    )}
                </div>
                <button onClick={handleSubmit} disabled={!canPost} className="px-6 py-2 font-semibold rounded-lg bg-accent-primary text-bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed">Post</button>
            </div>
        </div>
    );
};

// --- MAIN PAGE ---
export type ProdNetTab = 'Feed' | 'Marketplace' | 'Tasks' | 'Mint NFT';

interface ProdNetPageProps { 
    currentUserProfile: Profile; 
    onNavigate: (view: AppView, profile?: Profile, options?: { prodNetTab?: ProdNetTab }) => void;
    userProfiles: Profile[];
    onlineUsers: Set<string>;
    onStartCall: (partner: Profile) => void;
    nfts: NFT[];
    onBuyNFT: (nftId: number) => void;
    onUpdateBalance: (newBalance: number) => void;
    tasks: Task[];
    onAddTask: (taskDetails: Omit<Task, 'id' | 'completed' | 'creationDate' | 'rewarded'>) => void;
    onUpdateTask: (taskId: number, updates: Partial<Task>) => void;
    onDeleteTask: (taskId: number) => void;
    initialTab?: ProdNetTab;
    onMintNFT: (nftDetails: Omit<NFT, 'id' | 'creator' | 'ownerEmail'>) => boolean;
    onToggleFollow: (targetEmail: string) => void;
}

type FeedFilter = 'All' | 'Posts' | 'Images' | 'Code' | 'Polls' | 'Homework' | 'Questions';
const fullFeedFilters: FeedFilter[] = ['All', 'Posts', 'Images', 'Code', 'Polls'];
const liteFeedFilters: FeedFilter[] = ['All', 'Homework', 'Questions'];

const ProdNetPage: React.FC<ProdNetPageProps> = ({ currentUserProfile, onNavigate, userProfiles, onlineUsers, onStartCall, nfts, onBuyNFT, onUpdateBalance, tasks, onAddTask, onUpdateTask, onDeleteTask, initialTab, onMintNFT, onToggleFollow }) => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [discoveryUsers, setDiscoveryUsers] = useState<Profile[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeStory, setActiveStory] = useState<UniversityStory | null>(null);
    const [activeFilter, setActiveFilter] = useState<FeedFilter>('All');
    const [activeTab, setActiveTab] = useState<ProdNetTab>(initialTab || 'Feed');
    
    useEffect(() => {
        if (initialTab) {
            setActiveTab(initialTab);
        }
    }, [initialTab]);

    const isLiteMode = currentUserProfile.isUnder18 === true;

    const mockUniversityStories: UniversityStory[] = [
        { id: 1, name: "Stanford", crest: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-crest-stanford.png", stories: [{ id: 101, imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/story_stanford.png", caption: "Exploring the future of human-computer interaction.", timestamp: "2h" }] },
        { id: 2, name: "Cambridge", crest: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-crest-cambridge.png", stories: [{ id: 201, imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/story_cambridge.png", caption: "Our new quantum computing lab is now online!", timestamp: "4h" }] },
        { id: 3, name: "MIT", crest: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-crest-mit.png", stories: [{ id: 301, imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/story_mit.png", caption: "AI-powered robotics showcase this weekend!", timestamp: "5h" }] },
        { id: 4, name: "Harvard", crest: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-crest-harvard.png", stories: [{ id: 401, imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/story_harvard.png", caption: "Debating the ethics of AI in law.", timestamp: "8h" }] },
    ];
    
    useEffect(() => {
        const sai = userProfiles.find(p => p.name === "Sai Kaushikrao");
        const kenji = userProfiles.find(p => p.name === "Kenji Tanaka");
        const chloe = userProfiles.find(p => p.name === "Chloe Fontaine");
        const isabella = userProfiles.find(p => p.name === "Isabella Rossi");
        const maria = userProfiles.find(p => p.name === "Maria Garcia");
        if (!sai || !kenji || !chloe || !isabella || !maria) return;

         const initialPosts: Post[] = [
            { id: 0, author: sai, timestamp: "1h ago", text: "Excited to launch ProdNet, a new space for innovators to connect and collaborate. What should our first focus be?", poll: { question: "What should our first focus be?", options: [ {text: "AI Tooling", votes: ["a@b.com", "c@d.com"]}, {text: "Decentralized Finance", votes: ["e@f.com"]}, {text: "Growth Hacking", votes: []} ] }, likes: 152, likedBy: [], comments: [] },
            { id: 1, author: kenji, timestamp: "2h ago", text: "Just pushed a new model for real-time sentiment analysis. It's showing a 5% accuracy improvement over the previous SOTA.", likes: 42, likedBy: [maria.email], comments: [{ id: 101, author: { name: maria.name, avatarUrl: maria.picture }, text: "Incredible work!", timestamp: "1h ago" }] },
            { id: 2, author: chloe, timestamp: "5h ago", text: "Anyone else stuck on the last problem for AP Physics? The one about angular momentum.", homework: { subject: "AP Physics", dueDate: "Tomorrow" }, likes: 12, likedBy: [], comments: []},
            { id: 3, author: isabella, timestamp: "1d ago", text: "Our latest paper on using transformer models for genomic sequencing is finally published!", imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/post_dna_v2.png", likes: 112, likedBy: [], comments: []},
        ];
        try {
            const storedPosts = localStorage.getItem(POST_HISTORY_KEY);
            setPosts(storedPosts ? JSON.parse(storedPosts) : initialPosts);
        } catch(e){ setPosts(initialPosts); }
    }, [userProfiles]);

    useEffect(() => {
        setDiscoveryUsers(userProfiles.filter(p => p.email !== currentUserProfile.email && (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.title.toLowerCase().includes(searchQuery.toLowerCase()))));
    }, [currentUserProfile.email, searchQuery, userProfiles]);

    const handlePost = (postData: Partial<Post>) => {
        const newPost: Post = { id: Date.now(), author: currentUserProfile, timestamp: "Just now", text: postData.text || '', imageUrl: postData.imageUrl, poll: postData.poll, codeSnippet: postData.codeSnippet, homework: postData.homework, likes: 0, likedBy: [], comments: [] };
        const updatedPosts = [newPost, ...posts];
        setPosts(updatedPosts);
        localStorage.setItem(POST_HISTORY_KEY, JSON.stringify(updatedPosts));
    };
    
    const handleLike = (id: number) => {
        const updatedPosts = posts.map(p => p.id === id ? { ...p, likes: p.likedBy.includes(currentUserProfile.email) ? p.likes - 1 : p.likes + 1, likedBy: p.likedBy.includes(currentUserProfile.email) ? p.likedBy.filter(email => email !== currentUserProfile.email) : [...p.likedBy, currentUserProfile.email] } : p);
        setPosts(updatedPosts);
        localStorage.setItem(POST_HISTORY_KEY, JSON.stringify(updatedPosts));
    };

    const handleComment = (id: number, text: string) => {
        const updatedPosts = posts.map(p => p.id === id ? { ...p, comments: [...p.comments, {id: Date.now(), author: { name: currentUserProfile.name, avatarUrl: currentUserProfile.picture }, text, timestamp: "Just now" }] } : p);
        setPosts(updatedPosts);
        localStorage.setItem(POST_HISTORY_KEY, JSON.stringify(updatedPosts));
    };

    const handleDeletePost = (id: number) => {
        if (window.confirm("Delete this post?")) {
            const updatedPosts = posts.filter(p => p.id !== id);
            setPosts(updatedPosts);
            localStorage.setItem(POST_HISTORY_KEY, JSON.stringify(updatedPosts));
        }
    };

    const handleVote = (postId: number, optionIndex: number) => {
        const updatedPosts = posts.map(p => {
            if (p.id === postId && p.poll) {
                const newPoll = JSON.parse(JSON.stringify(p.poll));
                newPoll.options.forEach((opt: PollOption) => { opt.votes = opt.votes.filter(email => email !== currentUserProfile.email); });
                newPoll.options[optionIndex].votes.push(currentUserProfile.email);
                return { ...p, poll: newPoll };
            }
            return p;
        });
        setPosts(updatedPosts);
        localStorage.setItem(POST_HISTORY_KEY, JSON.stringify(updatedPosts));
    };
    
    const filteredPosts = useMemo(() => {
        switch(activeFilter) {
            case 'Posts': return posts.filter(p => p.text && !p.imageUrl && !p.codeSnippet && !p.poll);
            case 'Images': return posts.filter(p => p.imageUrl);
            case 'Code': return posts.filter(p => p.codeSnippet);
            case 'Polls': return posts.filter(p => p.poll);
            case 'Homework': return posts.filter(p => p.homework);
            case 'Questions': return posts.filter(p => !p.homework && !p.imageUrl && !p.codeSnippet && !p.poll);
            default: return posts;
        }
    }, [posts, activeFilter]);

    return (
        <section className="py-8">
            <div className="text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-bold font-orbitron text-text-primary">{isLiteMode ? "ProdNet Lite" : "ProdNet"}</h1>
                <p className="mt-2 max-w-2xl mx-auto text-lg text-text-secondary">{isLiteMode ? "A space for learning, collaboration, and friendly competition." : "The professional network for ambitious builders and thinkers."}</p>
            </div>
            <div className="container max-w-7xl mx-auto px-4">
                 <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="hidden lg:block lg:col-span-1 space-y-6">
                        <UserProfileCard profile={currentUserProfile} onNavigate={onNavigate} variant="full" isOnline={onlineUsers.has(currentUserProfile.email)} onStartCall={onStartCall} isLiteMode={isLiteMode} onToggleFollow={onToggleFollow} currentUserProfile={currentUserProfile} />
                        <WalletWidget profile={currentUserProfile} />
                        {isLiteMode ? <Leaderboard users={userProfiles} currentUser={currentUserProfile} /> : <UniversityStories stories={mockUniversityStories} onStorySelect={setActiveStory} />}
                    </div>
                    <div className="lg:col-span-2">
                        <div className="p-2 rounded-xl aura-glass mb-4 flex items-center justify-center gap-2">
                            <button onClick={() => setActiveTab('Feed')} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg flex items-center gap-2 ${activeTab === 'Feed' ? 'active' : 'text-text-secondary'}`}><BarChartIcon className="w-4 h-4"/> Feed</button>
                            {!isLiteMode && (
                                <button onClick={() => setActiveTab('Marketplace')} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg flex items-center gap-2 ${activeTab === 'Marketplace' ? 'active' : 'text-text-secondary'}`}><StorefrontIcon className="w-4 h-4"/> Marketplace</button>
                            )}
                            <button onClick={() => setActiveTab('Tasks')} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg flex items-center gap-2 ${activeTab === 'Tasks' ? 'active' : 'text-text-secondary'}`}><ClipboardListIcon className="w-4 h-4"/> Tasks</button>
                        </div>
                        
                        {activeTab === 'Feed' && (
                            <>
                                <CreatePost user={currentUserProfile} onPost={handlePost} isLiteMode={isLiteMode} />
                                <div className="p-2 rounded-xl aura-glass mb-4 flex items-center justify-center gap-2">
                                    {(isLiteMode ? liteFeedFilters : fullFeedFilters).map(filter => <button key={filter} onClick={() => setActiveFilter(filter)} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg ${activeFilter === filter ? 'active' : 'text-text-secondary'}`}>{filter}</button>)}
                                </div>
                                {filteredPosts.map((post, index) => <PostCard key={post.id} post={post} index={index} onLike={handleLike} onComment={handleComment} onDelete={handleDeletePost} onVote={handleVote} onNavigate={onNavigate} currentUser={currentUserProfile} isAuthorOnline={onlineUsers.has(post.author.email)} />)}
                            </>
                        )}
                        {activeTab === 'Marketplace' && !isLiteMode && (
                            <Marketplace 
                                nfts={nfts} 
                                currentUserProfile={currentUserProfile} 
                                onBuyNFT={onBuyNFT}
                                onUpdateBalance={onUpdateBalance}
                                allUserProfiles={userProfiles}
                                onMintNFT={onMintNFT}
                            />
                        )}
                         {activeTab === 'Tasks' && (
                            <TasksTab
                                tasks={tasks}
                                onAddTask={onAddTask}
                                onUpdateTask={onUpdateTask}
                                onDeleteTask={onDeleteTask}
                            />
                        )}
                    </div>
                    <div className="lg:col-span-1 space-y-6">
                         <div className="p-4 rounded-2xl aura-glass">
                            <h3 className="font-bold text-text-primary mb-4 px-2">{isLiteMode ? "Find Classmates" : "Find Your PROD"}</h3>
                            <div className="relative mb-4">
                                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary"/>
                                <input type="text" placeholder="Search users..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-bg-primary/50 pl-10 pr-4 py-2 rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary"/>
                            </div>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                               {discoveryUsers.length > 0 ? discoveryUsers.map(person => (
                                    <UserProfileCard key={person.email} profile={person} onNavigate={onNavigate} variant="compact" isOnline={onlineUsers.has(person.email)} onStartCall={onStartCall} isLiteMode={isLiteMode} onToggleFollow={onToggleFollow} currentUserProfile={currentUserProfile} />
                                )) : <p className="text-center text-sm text-text-secondary py-4">No users found.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {activeStory && <StoryViewer storySet={activeStory} onClose={() => setActiveStory(null)} />}
        </section>
    );
};

export default ProdNetPage;