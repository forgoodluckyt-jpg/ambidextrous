
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Profile, Message, MessagesData, AppView } from '../App';
import { SendIcon, SparkleIcon, PhoneIcon } from './icons';

interface MessagesPageProps {
  currentUserProfile: Profile;
  messagesData: MessagesData;
  userProfiles: Profile[];
  onSendMessage: (recipientEmail: string, text: string) => void;
  onGenerateReplyAssist: (recipientEmail: string) => Promise<string | null>;
  initialChatEmail: string | null;
  onNavigate: (view: AppView, profile?: Profile) => void;
  onlineUsers: Set<string>;
  onReactToMessage: (conversationId: string, timestamp: number, emoji: string) => void;
  onStartCall: (partner: Profile) => void;
}

const EMOJI_REACTIONS = ['👍', '❤️', '😂', '🎉', '🤔', '🙏'];

const ReactionPicker: React.FC<{ onSelect: (emoji: string) => void }> = ({ onSelect }) => (
    <div className="absolute bottom-full mb-2 flex items-center gap-1 p-1 rounded-full aura-glass shadow-lg">
        {EMOJI_REACTIONS.map(emoji => (
            <button key={emoji} onClick={() => onSelect(emoji)} className="w-8 h-8 rounded-full text-xl hover:bg-accent-primary/20 transition-transform transform hover:scale-125">
                {emoji}
            </button>
        ))}
    </div>
);

const MessagesPage: React.FC<MessagesPageProps> = ({ 
    currentUserProfile, messagesData, userProfiles, onSendMessage, onGenerateReplyAssist, initialChatEmail, onNavigate, onlineUsers, onReactToMessage, onStartCall
}) => {
  const [activeConvoEmail, setActiveConvoEmail] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [tempNewConvo, setTempNewConvo] = useState<string | null>(null);
  const [reactionPickerOpenFor, setReactionPickerOpenFor] = useState<number | null>(null);
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const conversations = useMemo(() => {
    const myEmail = currentUserProfile.email;
    const convoIds = new Set(Object.keys(messagesData).filter(id => id.includes(myEmail)));
    
    if (tempNewConvo) {
      const tempId = [myEmail, tempNewConvo].sort().join('::');
      convoIds.add(tempId);
    }

    return Array.from(convoIds).map(id => {
        const partnerEmails = id.split('::');
        const partnerEmail = partnerEmails[0] === myEmail ? partnerEmails[1] : partnerEmails[0];
        if (!partnerEmail) return null;
        const messages = messagesData[id] || [];
        const lastMessage = messages[messages.length - 1];
        const partnerProfile = userProfiles.find(p => p.email === partnerEmail);
        return { email: partnerEmail, lastMessage, partnerProfile };
    })
    .filter((c): c is { email: string; lastMessage: Message | undefined; partnerProfile: Profile; } => !!c && !!c.partnerProfile)
    .sort((a, b) => (b.lastMessage?.timestamp || 0) - (a.lastMessage?.timestamp || 0));
  }, [messagesData, userProfiles, tempNewConvo, currentUserProfile.email]);

  useEffect(() => {
    if (initialChatEmail) {
      setActiveConvoEmail(initialChatEmail);
      const conversationId = [currentUserProfile.email, initialChatEmail].sort().join('::');
      if(!messagesData[conversationId]) {
        setTempNewConvo(initialChatEmail);
      }
    } else if (conversations.length > 0 && !activeConvoEmail) {
      setActiveConvoEmail(conversations[0].email);
    }
  }, [initialChatEmail, conversations, activeConvoEmail, currentUserProfile.email, messagesData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView();
  }, [activeConvoEmail, messagesData]);
  
  useEffect(() => {
      if(activeConvoEmail !== tempNewConvo) {
          setTempNewConvo(null);
      }
  }, [activeConvoEmail, tempNewConvo]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim() && activeConvoEmail) {
      onSendMessage(activeConvoEmail, messageText);
      setMessageText('');
      setTempNewConvo(null);
    }
  };

  const handleAssistClick = async () => {
    if (!activeConvoEmail || isGeneratingReply) return;
    setIsGeneratingReply(true);
    const suggestion = await onGenerateReplyAssist(activeConvoEmail);
    if (suggestion) {
        setMessageText(suggestion);
    }
    setIsGeneratingReply(false);
  };

  const handleReactionSelect = (timestamp: number, emoji: string) => {
    if (activeConvoEmail) {
        const conversationId = [currentUserProfile.email, activeConvoEmail].sort().join('::');
        onReactToMessage(conversationId, timestamp, emoji);
    }
    setReactionPickerOpenFor(null);
  };

  const activeConvoMessages = useMemo(() => {
    if (!activeConvoEmail) return [];
    const conversationId = [currentUserProfile.email, activeConvoEmail].sort().join('::');
    return messagesData[conversationId] || [];
  }, [activeConvoEmail, currentUserProfile.email, messagesData]);

  const activePartnerProfile = activeConvoEmail ? userProfiles.find(p => p.email === activeConvoEmail) : null;

  return (
    <section className="py-8">
        <div className="container mx-auto px-4">
            <div className="h-[calc(100vh-150px)] max-h-[800px] rounded-2xl aura-glass flex overflow-hidden">
                <div className="w-full sm:w-1/3 border-r border-glass-border flex flex-col">
                    <div className="p-4 border-b border-glass-border">
                        <h2 className="text-xl font-bold font-orbitron text-text-primary">Chats</h2>
                    </div>
                    <div className="flex-grow overflow-y-auto">
                        {conversations.map(({ email, lastMessage, partnerProfile }) => (
                            <button key={email} onClick={() => setActiveConvoEmail(email)} className={`w-full text-left flex items-center gap-3 p-3 transition-colors ${activeConvoEmail === email ? 'bg-accent-primary/10' : 'hover:bg-accent-primary/5'}`}>
                                <div className="relative flex-shrink-0">
                                    <img src={partnerProfile?.picture} alt={partnerProfile?.name} className="w-12 h-12 rounded-full object-cover" />
                                    {onlineUsers.has(email) && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-bg-primary" title="Online" />}
                                </div>
                                <div className="flex-grow min-w-0">
                                    <h3 className="font-semibold text-text-primary truncate">{partnerProfile?.name || email}</h3>
                                    <p className="text-sm text-text-secondary truncate">{lastMessage?.text || 'Start a conversation...'}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="hidden sm:flex w-2/3 flex-col">
                    {activeConvoEmail && activePartnerProfile ? (
                        <>
                            <div className="p-4 border-b border-glass-border flex justify-between items-center">
                                <div className="flex items-center gap-3 cursor-pointer flex-grow" onClick={() => onNavigate('profile', activePartnerProfile)}>
                                    <div className="relative">
                                        <img src={activePartnerProfile.picture} alt={activePartnerProfile.name} className="w-10 h-10 rounded-full object-cover" />
                                        {onlineUsers.has(activePartnerProfile.email) && <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border border-bg-primary" title="Online"/>}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-text-primary">{activePartnerProfile.name}</h3>
                                        <p className="text-xs text-text-secondary">{onlineUsers.has(activePartnerProfile.email) ? 'Online' : 'Offline'}</p>
                                    </div>
                                </div>
                                <button onClick={() => onStartCall(activePartnerProfile)} className="p-2 rounded-full hover:bg-accent-primary/10 text-text-primary transition-colors" title={`Call ${activePartnerProfile.name.split(' ')[0]}`}>
                                    <PhoneIcon className="w-5 h-5"/>
                                </button>
                            </div>
                            <div className="flex-grow p-4 overflow-y-auto">
                                <div className="flex flex-col">
                                    {activeConvoMessages.map((msg, index) => {
                                        const isUser = msg.senderEmail === currentUserProfile.email;
                                        const prevMsg = activeConvoMessages[index - 1];
                                        const nextMsg = activeConvoMessages[index + 1];
                                        const isGroupStart = !prevMsg || prevMsg.senderEmail !== msg.senderEmail;
                                        const isGroupEnd = !nextMsg || nextMsg.senderEmail !== msg.senderEmail;
                                        const bubbleRoundingClasses = [isUser ? 'rounded-l-xl' : 'rounded-r-xl', isGroupStart ? (isUser ? 'rounded-tr-xl' : 'rounded-tl-xl') : 'rounded-t-md', isGroupEnd ? (isUser ? 'rounded-br-xl' : 'rounded-bl-xl') : 'rounded-b-md'].join(' ');
                                        return (
                                            <div key={msg.timestamp} className={`flex items-end gap-2 group ${isUser ? 'justify-end' : 'justify-start'} ${isGroupEnd ? 'mb-3' : 'mb-0.5'}`}>
                                                {!isUser && <div className="w-8 h-8 flex-shrink-0">{isGroupEnd && <img src={activePartnerProfile.picture} alt={activePartnerProfile.name} className="w-full h-full rounded-full object-cover" />}</div>}
                                                <div className={`relative max-w-xs md:max-w-md ${isUser ? 'order-1' : ''}`}>
                                                    <div className={`px-4 py-2 text-sm break-words ${isUser ? 'user-message-bubble' : 'partner-message-bubble'} ${bubbleRoundingClasses}`}>
                                                        {msg.text}
                                                    </div>
                                                    {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                                                        <div className={`absolute -bottom-2.5 flex gap-1 ${isUser ? 'right-2' : 'left-2'}`}>
                                                            {Object.entries(msg.reactions).map(([emoji, reactors]) => {
                                                                const reactorList = reactors as string[];
                                                                return (
                                                                    <div key={emoji} className={`flex items-center text-xs px-1.5 py-0.5 rounded-full aura-glass border ${reactorList.includes(currentUserProfile.email) ? 'border-accent-primary bg-accent-primary/20' : 'border-glass-border'}`}>
                                                                        <span>{emoji}</span>
                                                                        <span className="ml-1 text-text-secondary">{reactorList.length}</span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className={`relative self-center opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'order-0 mr-1' : 'ml-1'}`}>
                                                    <button onClick={() => setReactionPickerOpenFor(msg.timestamp === reactionPickerOpenFor ? null : msg.timestamp)} className="p-1.5 rounded-full hover:bg-bg-secondary">
                                                        <SparkleIcon className="w-4 h-4 text-text-secondary" />
                                                    </button>
                                                    {reactionPickerOpenFor === msg.timestamp && <ReactionPicker onSelect={(emoji) => handleReactionSelect(msg.timestamp, emoji)} />}
                                                </div>
                                                {isUser && <div className="w-8 h-8 flex-shrink-0" />}
                                            </div>
                                        );
                                    })}
                                </div>
                                <div ref={messagesEndRef} />
                            </div>
                            <div className="p-4 border-t border-glass-border bg-bg-secondary/50">
                                <form onSubmit={handleSend} className="flex items-center gap-3">
                                    <div className="relative w-full">
                                        <input
                                            type="text"
                                            value={messageText}
                                            onChange={(e) => setMessageText(e.target.value)}
                                            placeholder="Type a message..."
                                            className="w-full bg-bg-primary/50 pl-4 pr-12 py-2.5 rounded-full text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAssistClick}
                                            disabled={isGeneratingReply || !activeConvoEmail}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-text-secondary hover:text-accent-primary disabled:opacity-50 disabled:cursor-wait transition-colors"
                                            title="AI Reply Assist"
                                        >
                                            {isGeneratingReply
                                                ? <SparkleIcon className="w-5 h-5 animate-pulse text-accent-primary" />
                                                : <SparkleIcon className="w-5 h-5" />
                                            }
                                        </button>
                                    </div>
                                    <button type="submit" disabled={!messageText.trim()} className="p-3 rounded-full bg-accent-primary text-bg-primary disabled:opacity-50 transition-colors transform hover:scale-110">
                                        <SendIcon className="w-5 h-5" />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-text-secondary">Select a conversation to start chatting.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </section>
  );
};

export default MessagesPage;
