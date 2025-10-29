

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import BenefitsSection from './components/BenefitsSection';
import SignupSection from './components/SignupSection';
import Footer from './components/Footer';
import ProfilePage from './components/ProfilePage';
import ChatbotWidget from './components/ChatbotWidget';
import AIBotMascot from './components/AIBotMascot';
import GrowthInMotion from './components/GrowthInMotion';
import Sidebar from './components/Sidebar';
import AIToolsSection from './components/AIToolsSection';
import CreativeToolsSection from './components/CreativeToolsSection';
import AmbidexTokensPage from './components/AmbidexTokensPage';
import ProdNetPage, { ProdNetTab } from './components/ProdNetPage';
import AmbidextrousFinancePage from './components/AmbidextrousFinancePage';
import PricingPage from './components/PricingPage';
import KnowledgePill from './components/KnowledgePill';
import MessagesPage from './components/MessagesPage';
import CallView from './components/CallView';
import AgeGateModal from './components/AgeGateModal';
import FocusModePage from './components/FocusModePage';
import ChatroomWidget from './components/ChatroomWidget';
import ChatroomView from './components/ChatroomView';
import IntelligentRemindersSection from './components/IntelligentRemindersSection';
import AboutFounderSection from './components/AboutFounderSection';
import ProdNetCtaSection from './components/ProdNetCtaSection';
import AIGeneratedNftsSection from './components/AIGeneratedNftsSection';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: any) => void; }) => void;
          renderButton: (element: HTMLElement, options: { theme: string; size: string; type: string; text?: string; }) => void;
          prompt: () => void;
        };
      };
    };
    webkitAudioContext: typeof AudioContext;
  }
}

export interface User {
  name: string;
  picture: string;
  email: string;
}

export interface EId {
    idNumber: string;
    issuedDate: string;
    expiryDate: string;
}

export interface Profile extends User {
    title: string;
    verified: boolean;
    amdexScore: number;
    employerCompatibility: number;
    skills: string[];
    bio: string;
    followers: number;
    following: number;
    followersList?: string[];
    followingList?: string[];
    productivityStreak: number;
    adtBalance: number;
    dob?: string; // YYYY-MM-DD
    isUnder18?: boolean;
    eId?: EId;
    courseCertifications?: string[];
    purchasedCourses?: string[];
}

export interface NFT {
    id: number;
    name: string;
    description?: string;
    creator: Profile;
    imageUrl: string;
    price: number; // in ADT
    ownerEmail: string;
    licenseType: 'Personal' | 'Limited Commercial' | 'Full Commercial' | 'CC0';
    licenseDescription: string;
}

export interface UniversityStory {
    id: number;
    name: string;
    crest: string;
    stories: {
        id: number;
        imageUrl: string;
        caption: string;
        timestamp: string;
    }[];
}

export interface Message {
  senderEmail: string;
  text: string;
  timestamp: number;
  reactions?: { [emoji: string]: string[] };
}

export type MessagesData = Record<string, Message[]>;

export interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
  creationDate: string;
  rewarded?: boolean;
}

export type TasksData = Record<string, Task[]>;

export interface ChatroomMessage {
  senderEmail: string;
  text: string;
  timestamp: number;
}

export interface Chatroom {
  id: string;
  name: string;
  participants: string[]; // array of emails
  messages: ChatroomMessage[];
}


// Helper function to generate e-ID
const generateEId = (email: string): EId => {
    const issuedDate = new Date();
    const expiryDate = new Date(issuedDate.getFullYear() + 10, issuedDate.getMonth(), issuedDate.getDate());
    
    const idPart = btoa(email).replace(/[^A-Z0-9]/g, '').slice(0, 8);
    const idNumber = `EID-AMB-${idPart}`;

    return {
        idNumber,
        issuedDate: issuedDate.toISOString().split('T')[0],
        expiryDate: expiryDate.toISOString().split('T')[0],
    };
};


// --- MOCK DATA ---
export const USER_PROFILES_DATA: Omit<Profile, 'adtBalance'>[] = [
    { name: "Sai Kaushikrao", picture: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/landing-page-assets/pixel-ceo.png", email: "saikaushikrao753@gmail.com", title: "Founder & CEO, Ambidextrous AI", verified: true, amdexScore: 99, employerCompatibility: 98, skills: ['AI Strategy', 'Product Vision', 'Leadership', 'React', 'LLMs'], bio: "Kaushik is the Founder & CEO of Ambidextrous, a productivity-focused platform designed to help individuals and teams optimize their performance using AI-driven tools and behavioral insights.\n\nCurrently pursuing his B.Tech in Computer Engineering at VIT-AP University, Kaushik combines his technical expertise with a strong foundation in design, strategy, and leadership. His passion lies in building intelligent systems that enhance focus, creativity, and efficiency in the modern workspace.\n\nBefore founding Ambidextrous, Kaushik worked as Chief of Design & Marketing at Dorian Vellini, an Italian luxury wear company, and later as Co-Founder & CFO of Evoi, a fintech startup simplifying digital payments. He has also created and managed 30+ YouTube channels, with one amassing 15M+ views and 18K subscribers, reflecting his deep understanding of digital growth and content strategy.\n\nKaushik and his team are currently applying to Y Combinator, with a vision to scale Ambidextrous into a global platform that redefines how people work, think, and create.", followers: 17.2e6, following: 1, followersList: ["kenji.tanaka@prodnet.dev"], followingList: ["kenji.tanaka@prodnet.dev"], productivityStreak: 15, dob: '1990-05-15', isUnder18: false, eId: generateEId("saikaushikrao753@gmail.com"), courseCertifications: ['bf-01'], purchasedCourses: ['abs-01'] },
    { name: "Kenji Tanaka", picture: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/landing-page-assets/pixel-researcher.png", email: "kenji.tanaka@prodnet.dev", title: "AI Researcher at Stanford", verified: true, amdexScore: 92, employerCompatibility: 88, skills: ['PyTorch', 'NLP', 'Computer Vision'], bio: "AI researcher focusing on NLP and generative models. Exploring the intersection of language and emergent consciousness in digital systems.", followers: 1, following: 2, followersList: ["saikaushikrao753@gmail.com"], followingList: ["maria.garcia@prodnet.dev", "saikaushikrao753@gmail.com"], productivityStreak: 23, dob: '1995-03-20', isUnder18: false, eId: generateEId("kenji.tanaka@prodnet.dev") },
    { name: "Maria Garcia", picture: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/landing-page-assets/pixel-scientist.png", email: "maria.garcia@prodnet.dev", title: "Quantum Physicist, MIT", verified: true, amdexScore: 95, employerCompatibility: 91, skills: ['Quantum Computing', 'Cryptography', 'Qiskit'], bio: "Bridging the gap between the quantum and classical worlds. My work focuses on developing fault-tolerant qubits for next-generation computers.", followers: 1, following: 0, followersList: ["kenji.tanaka@prodnet.dev"], followingList: [], productivityStreak: 45, dob: '1992-11-08', isUnder18: false, eId: generateEId("maria.garcia@prodnet.dev") },
    { name: "Chloe Fontaine", picture: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/landing-page-assets/pixel-developer.png", email: "chloe.fontaine@prodnet.dev", title: "Student at Cambridge", verified: false, amdexScore: 85, employerCompatibility: 78, skills: ['React', 'Python', 'Competitive Programming'], bio: "High school student passionate about coding and building cool projects. Future CS major.", followers: 0, following: 0, followersList: [], followingList: [], productivityStreak: 0, dob: '2007-07-22', isUnder18: true, eId: generateEId("chloe.fontaine@prodnet.dev") },
    { name: "Isabella Rossi", picture: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-manager.png", email: "isabella.rossi@prodnet.dev", title: "AI Product Manager", verified: true, amdexScore: 93, employerCompatibility: 95, skills: ['Roadmapping', 'User Stories', 'Agile', 'Market Analysis'], bio: "Leading the charge in AI product innovation. I translate user needs into world-class products that are both powerful and intuitive.", followers: 0, following: 0, followersList: [], followingList: [], productivityStreak: 30, dob: '1994-01-30', isUnder18: false, eId: generateEId("isabella.rossi@prodnet.dev") }
];

export type AppView = 'home' | 'profile' | 'ai_tools' | 'creative_tools' | 'ambidex_tokens' | 'prodnet' | 'ambidextrous_finance' | 'pricing' | 'messages' | 'focus';
export type Theme = 'light' | 'dark';

const MESSAGES_KEY = 'ambidextrous_messages_v2';
const ALL_USERS_KEY = 'ambidextrous_all_users_v6';
const USER_STATUS_KEY = 'ambidextrous_user_status';
const NFT_DATA_KEY = 'ambidextrous_nft_data_v3';
const TASKS_DATA_KEY = 'ambidextrous_tasks_data_v2';
const CHATROOMS_KEY = 'ambidextrous_chatrooms_v4_public';



const getConversationId = (email1: string, email2: string) => [email1, email2].sort().join('::');

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AppView>('prodnet');
  const [theme, setTheme] = useState<Theme>('dark');
  const [viewingProfile, setViewingProfile] = useState<Profile | null>(null);
  const [messagesData, setMessagesData] = useState<MessagesData>({});
  const [tasksData, setTasksData] = useState<TasksData>({});
  const [chatrooms, setChatrooms] = useState<Record<string, Chatroom>>({});
  const [activeChatroomId, setActiveChatroomId] = useState<string | null>(null);
  const [startChatWith, setStartChatWith] = useState<string | null>(null);
  const [allUserProfiles, setAllUserProfiles] = useState<Profile[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [callPartner, setCallPartner] = useState<Profile | null>(null);
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [isAgeGateOpen, setIsAgeGateOpen] = useState(false);
  const [prodNetInitialTab, setProdNetInitialTab] = useState<ProdNetTab | undefined>();

  const currentUserProfile = useMemo<Profile | null>(() => {
    if (!user) return null;
    return allUserProfiles.find(p => p.email === user.email) || null;
  }, [user, allUserProfiles]);

  const botEmails = useMemo(() => [
    "kenji.tanaka@prodnet.dev",
    "maria.garcia@prodnet.dev",
    "chloe.fontaine@prodnet.dev",
    "isabella.rossi@prodnet.dev"
  ], []);
  
  const handleNavigation = useCallback((newView: AppView, profile?: Profile, options?: { prodNetTab?: ProdNetTab }) => {
    setView(newView);
    setViewingProfile(profile || null);
    setProdNetInitialTab(options?.prodNetTab);
     if (newView === 'messages' && profile) setStartChatWith(profile.email);
     else setStartChatWith(null);
    window.scrollTo(0, 0);
  }, []);

  // --- AGE GATE LOGIC ---
  useEffect(() => {
      if (currentUserProfile && typeof currentUserProfile.isUnder18 === 'undefined') {
          setIsAgeGateOpen(true);
      } else {
          setIsAgeGateOpen(false);
      }
  }, [currentUserProfile]);

  const handleAgeSubmit = (dob: string) => {
      if (!currentUserProfile) return;
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
      }
      const isUnder18 = age < 18;
      setAllUserProfiles(prev => prev.map(p => 
          p.email === currentUserProfile.email ? { ...p, dob, isUnder18 } : p
      ));
  };


  // --- LOCAL STORAGE HYDRATION ---
  useEffect(() => {
    const storedTheme = localStorage.getItem('ambidextrous_theme') as Theme | null;
    if (storedTheme) setTheme(storedTheme);
    
    // Initialize users with balances and eIds
    const storedUsers = localStorage.getItem(ALL_USERS_KEY);
    if (storedUsers) {
        const parsedUsers: Profile[] = JSON.parse(storedUsers);
        const usersWithDefaults = parsedUsers.map(p => ({
            ...p,
            eId: p.eId || generateEId(p.email),
            courseCertifications: p.courseCertifications || [],
            purchasedCourses: p.purchasedCourses || [],
            followersList: p.followersList || [],
            followingList: p.followingList || []
        }));
        setAllUserProfiles(usersWithDefaults);
    } else {
        const initialProfilesWithData = USER_PROFILES_DATA.map(p => ({
            ...p,
            adtBalance: p.email === "saikaushikrao753@gmail.com"
                ? 2000000
                : Math.floor(Math.random() * 2000) + 500,
            eId: p.eId || generateEId(p.email),
            courseCertifications: p.courseCertifications || [],
            purchasedCourses: p.purchasedCourses || []
        }));
        setAllUserProfiles(initialProfilesWithData);
    }
    
    // Initialize NFTs
    const storedNfts = localStorage.getItem(NFT_DATA_KEY);
    if(storedNfts) {
        setNfts(JSON.parse(storedNfts));
    } else {
        const creatorProfiles = allUserProfiles.length > 2 ? allUserProfiles : [...USER_PROFILES_DATA.map(p => ({ ...p, adtBalance: 0 }))];
        if (creatorProfiles.length > 3) {
           const initialNfts: NFT[] = [
                { id: 1, name: "Cognitive Prism", creator: creatorProfiles[1], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-prism.png", price: 1200, ownerEmail: creatorProfiles[1].email, licenseType: 'Personal', licenseDescription: 'Buyer can use for personal, non-commercial purposes.' },
                { id: 2, name: "Data Stream Orb", creator: creatorProfiles[2], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-orb.png", price: 2500, ownerEmail: creatorProfiles[2].email, licenseType: 'Limited Commercial', licenseDescription: 'Buyer can use in projects with up to $1,000 revenue.' },
                { id: 3, name: "Aura Construct", creator: creatorProfiles[0], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-construct.png", price: 5000, ownerEmail: creatorProfiles[0].email, licenseType: 'Full Commercial', licenseDescription: 'Buyer gets unlimited commercial rights to use the art.' },
                { id: 4, name: "Quantum Entanglement", creator: creatorProfiles[3], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-quantum.png", price: 850, ownerEmail: creatorProfiles[3].email, licenseType: 'Personal', licenseDescription: 'Buyer can use for personal, non-commercial purposes.' },
                { id: 5, name: "Pixelated Reality A01", creator: creatorProfiles[4], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-1.png", price: 1500, ownerEmail: creatorProfiles[4].email, licenseType: 'Personal', licenseDescription: 'Buyer can use for personal, non-commercial purposes.' },
                { id: 6, name: "Glitch Bot #77", creator: creatorProfiles[1], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-2.png", price: 3200, ownerEmail: creatorProfiles[1].email, licenseType: 'CC0', licenseDescription: 'This work is dedicated to the public domain.' },
                { id: 7, name: "Crypto-Crystal Shard", creator: creatorProfiles[2], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-3.png", price: 950, ownerEmail: creatorProfiles[2].email, licenseType: 'Limited Commercial', licenseDescription: 'Buyer can use in projects with up to $1,000 revenue.' },
                { id: 8, name: "Neo-Sector Skyline", creator: creatorProfiles[0], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-4.png", price: 4200, ownerEmail: creatorProfiles[0].email, licenseType: 'Full Commercial', licenseDescription: 'Buyer gets unlimited commercial rights to use the art.' },
                { id: 9, name: "Chrono-Glitch Skull", creator: creatorProfiles[3], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-5.png", price: 7500, ownerEmail: creatorProfiles[3].email, licenseType: 'Full Commercial', licenseDescription: 'Buyer gets unlimited commercial rights to use the art.' },
                { id: 10, name: "AmbiBot Prototype", creator: creatorProfiles[0], imageUrl: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-6.png", price: 6000, ownerEmail: creatorProfiles[0].email, licenseType: 'Personal', licenseDescription: 'Buyer can use for personal, non-commercial purposes.' },
           ];
           setNfts(initialNfts);
        }
    }

    const storedMessages = localStorage.getItem(MESSAGES_KEY);
    if (storedMessages) setMessagesData(JSON.parse(storedMessages));
    else setMessagesData({});

    const storedTasks = localStorage.getItem(TASKS_DATA_KEY);
    if (storedTasks) setTasksData(JSON.parse(storedTasks));

    const storedChatrooms = localStorage.getItem(CHATROOMS_KEY);
    if (storedChatrooms) {
        try {
            setChatrooms(JSON.parse(storedChatrooms));
        } catch (e) {
            console.error("Failed to parse chatrooms from localStorage", e);
            setChatrooms({});
        }
    } else {
        setChatrooms({});
    }

  }, []);
  
  // --- DEEP LINKING VIA URL ---
  useEffect(() => {
    if (allUserProfiles.length === 0) return; // Wait for profiles to be loaded

    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') as AppView;
    const emailParam = params.get('email');
    
    if (viewParam || emailParam) {
        // Clean up URL to avoid re-triggering on hot-reloads or state changes
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (viewParam === 'profile' && emailParam) {
        const profileToView = allUserProfiles.find(p => p.email === emailParam);
        if (profileToView) {
            handleNavigation(viewParam, profileToView);
        }
    }
  }, [allUserProfiles, handleNavigation]);
  
  // --- STATE PERSISTENCE TO LOCAL STORAGE ---
  useEffect(() => {
      if (allUserProfiles.length > 0) {
          localStorage.setItem(ALL_USERS_KEY, JSON.stringify(allUserProfiles));
      }
  }, [allUserProfiles]);

  useEffect(() => {
      if (nfts.length > 0) {
          localStorage.setItem(NFT_DATA_KEY, JSON.stringify(nfts));
      }
  }, [nfts]);

  useEffect(() => {
      if (Object.keys(messagesData).length > 0) {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(messagesData));
      }
  }, [messagesData]);

  useEffect(() => {
      if (Object.keys(tasksData).length > 0) {
        localStorage.setItem(TASKS_DATA_KEY, JSON.stringify(tasksData));
      }
  }, [tasksData]);

  useEffect(() => {
    if (Object.keys(chatrooms).length > 0) {
        localStorage.setItem(CHATROOMS_KEY, JSON.stringify(chatrooms));
    } else {
        localStorage.removeItem(CHATROOMS_KEY);
    }
  }, [chatrooms]);

  // --- REAL-TIME TAB SYNC ---
  useEffect(() => {
      const handleStorageChange = (event: StorageEvent) => {
          if (event.key === MESSAGES_KEY && event.newValue) setMessagesData(JSON.parse(event.newValue));
          if (event.key === TASKS_DATA_KEY && event.newValue) setTasksData(JSON.parse(event.newValue));
          if (event.key === ALL_USERS_KEY && event.newValue) setAllUserProfiles(JSON.parse(event.newValue));
          if (event.key === NFT_DATA_KEY && event.newValue) setNfts(JSON.parse(event.newValue));
          if (event.key === CHATROOMS_KEY && event.newValue) {
              setChatrooms(JSON.parse(event.newValue));
          }
          if (event.key === USER_STATUS_KEY && event.newValue) {
              const statuses = JSON.parse(event.newValue || '{}');
              const now = Date.now();
              const online = new Set<string>();
              for (const email in statuses) {
                  if (now - statuses[email] < 15000) online.add(email);
              }
              setOnlineUsers(online);
          }
      };
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // --- ONLINE STATUS LOGIC ---
  useEffect(() => {
    if (!user) return;
    const updateUserStatus = () => {
        const statuses = JSON.parse(localStorage.getItem(USER_STATUS_KEY) || '{}');
        statuses[user.email] = Date.now();
        localStorage.setItem(USER_STATUS_KEY, JSON.stringify(statuses));
    };
    updateUserStatus();
    const heartbeatInterval = setInterval(updateUserStatus, 10000);
    const statusCheckInterval = setInterval(() => {
        const statuses = JSON.parse(localStorage.getItem(USER_STATUS_KEY) || '{}');
        const now = Date.now();
        const online = new Set<string>();
        for (const email in statuses) {
            if (now - statuses[email] < 15000) online.add(email);
        }
        setOnlineUsers(online);
    }, 5000);
    const handleBeforeUnload = () => {
        const statuses = JSON.parse(localStorage.getItem(USER_STATUS_KEY) || '{}');
        delete statuses[user.email];
        localStorage.setItem(USER_STATUS_KEY, JSON.stringify(statuses));
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
        clearInterval(heartbeatInterval);
        clearInterval(statusCheckInterval);
        window.removeEventListener('beforeunload', handleBeforeUnload);
        handleBeforeUnload();
    };
  }, [user]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleGoogleSignIn = (response: any) => {
    try {
      const payload = JSON.parse(atob(response.credential.split('.')[1]));
      const signedInUser: User = { name: payload.name, picture: payload.picture, email: payload.email };
      localStorage.setItem('ambidextrous_user', JSON.stringify(signedInUser));
      setUser(signedInUser);
      setAllUserProfiles(prevProfiles => {
          if (prevProfiles.some(p => p.email === signedInUser.email)) return prevProfiles;
          const newUserProfile: Profile = {
              ...signedInUser, title: "ProdNet Member", verified: false,
              amdexScore: Math.floor(Math.random() * 21) + 60,
              employerCompatibility: Math.floor(Math.random() * 21) + 65,
              skills: ['AI Enthusiast', 'Productivity', 'Collaboration'],
              bio: "Exploring the future of work with Ambidextrous AI.",
              followers: 0, following: Math.floor(Math.random() * 50),
              followersList: [], followingList: [],
              productivityStreak: 0, adtBalance: 250,
              eId: generateEId(signedInUser.email),
              courseCertifications: [],
              purchasedCourses: []
          };
          return [...prevProfiles, newUserProfile];
      });
    } catch (error) { console.error("Error decoding JWT or setting user:", error); }
  };

  useEffect(() => {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('ambidextrous_theme', theme);
    const storedUser = localStorage.getItem('ambidextrous_user');
    if (storedUser) setUser(JSON.parse(storedUser));
    const initializeGsi = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: '328249818791-lvevcqloobr9u2ajentmcau353fk4kua.apps.googleusercontent.com',
          callback: handleGoogleSignIn,
        });
        window.google.accounts.id.prompt();
      } else { setTimeout(initializeGsi, 100); }
    };
    initializeGsi();
  }, [theme]);
  
  const handleLogout = () => {
    if(user) {
        const statuses = JSON.parse(localStorage.getItem(USER_STATUS_KEY) || '{}');
        delete statuses[user.email];
        localStorage.setItem(USER_STATUS_KEY, JSON.stringify(statuses));
    }
    localStorage.removeItem('ambidextrous_user');
    setUser(null); setView('home'); setViewingProfile(null);
  };
  
  const handleUpdateProfile = (updates: { name: string; title: string; bio: string; skills: string[]; }) => {
    if (user) {
        const updatedUser = { ...user, name: updates.name };
        setUser(updatedUser);
        localStorage.setItem('ambidextrous_user', JSON.stringify(updatedUser));
        setAllUserProfiles(prev => prev.map(p => 
            p.email === user.email 
                ? { ...p, ...updates } 
                : p
        ));
    }
  };

  const handleUpdateUserPicture = (pictureDataUrl: string) => {
    if (user) {
      const updatedUser = { ...user, picture: pictureDataUrl };
      setUser(updatedUser);
      localStorage.setItem('ambidextrous_user', JSON.stringify(updatedUser));
      setAllUserProfiles(prev => prev.map(p => p.email === user.email ? { ...p, picture: pictureDataUrl } : p));
    }
  };

  const handleToggleFollow = (targetEmail: string) => {
    if (!currentUserProfile) return;
    const myEmail = currentUserProfile.email;

    setAllUserProfiles(prevProfiles => {
        const newProfiles = [...prevProfiles];
        const myProfileIndex = newProfiles.findIndex(p => p.email === myEmail);
        const targetProfileIndex = newProfiles.findIndex(p => p.email === targetEmail);

        if (myProfileIndex === -1 || targetProfileIndex === -1) return prevProfiles;

        const myProfile = { ...newProfiles[myProfileIndex] };
        const targetProfile = { ...newProfiles[targetProfileIndex] };

        myProfile.followingList = myProfile.followingList || [];
        targetProfile.followersList = targetProfile.followersList || [];

        const isFollowing = myProfile.followingList.includes(targetEmail);

        if (isFollowing) {
            myProfile.followingList = myProfile.followingList.filter(email => email !== targetEmail);
            targetProfile.followersList = targetProfile.followersList.filter(email => email !== myEmail);
        } else {
            myProfile.followingList.push(targetEmail);
            targetProfile.followersList.push(myEmail);
        }
        
        myProfile.following = myProfile.followingList.length;
        targetProfile.followers = targetProfile.followersList.length;

        newProfiles[myProfileIndex] = myProfile;
        newProfiles[targetProfileIndex] = targetProfile;

        return newProfiles;
    });
  };
  
  const handleReactToMessage = (conversationId: string, timestamp: number, emoji: string) => {
    if (!user) return;
    const myEmail = user.email;
    setMessagesData(prev => {
      const convo = prev[conversationId] || [];
      const updatedConvo = convo.map(msg => {
        if (msg.timestamp === timestamp) {
          const reactions = { ...(msg.reactions || {}) };
          const reactors = reactions[emoji] || [];
          if (reactors.includes(myEmail)) {
            reactions[emoji] = reactors.filter(email => email !== myEmail);
            if (reactions[emoji].length === 0) delete reactions[emoji];
          } else { reactions[emoji] = [...reactors, myEmail]; }
          return { ...msg, reactions };
        }
        return msg;
      });
      return { ...prev, [conversationId]: updatedConvo };
    });
  };

  const handleSendMessage = (recipientEmail: string, text: string) => {
    if (!user || !currentUserProfile) return;
    const conversationId = getConversationId(user.email, recipientEmail);
    const userMessage: Message = { senderEmail: user.email, text, timestamp: Date.now() };

    setMessagesData(prev => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] || []), userMessage]
    }));

    if (botEmails.includes(recipientEmail)) {
        setTimeout(async () => {
            try {
                const recipientProfile = allUserProfiles.find(p => p.email === recipientEmail);
                if (!recipientProfile) return;

                const apiKey = process.env.API_KEY;
                if (!apiKey) throw new Error("API key not found.");
                const ai = new GoogleGenAI({ apiKey });
                
                const currentHistory = (messagesData[conversationId] || []).concat(userMessage);

                const historyForAPI = currentHistory.slice(-10).map(msg => ({
                    role: msg.senderEmail === recipientEmail ? 'model' : 'user',
                    parts: [{ text: msg.text }]
                }));
                
                const systemInstruction = `You are ${recipientProfile.name}, a ${recipientProfile.title}. Your personality is defined by your bio: "${recipientProfile.bio}". Respond to the user (${currentUserProfile.name}) naturally, in character, and keep your responses concise and conversational for a chat app.`;
                
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: historyForAPI,
                    config: { systemInstruction }
                });

                const botMessage: Message = {
                    senderEmail: recipientEmail,
                    text: response.text,
                    timestamp: Date.now()
                };

                setMessagesData(prev => ({
                    ...prev,
                    [conversationId]: [...(prev[conversationId] || []), botMessage]
                }));

            } catch (error) {
                console.error("Error generating bot reply:", error);
                 const errorMessage: Message = {
                    senderEmail: recipientEmail,
                    text: "Sorry, I'm having trouble connecting right now.",
                    timestamp: Date.now()
                };
                 setMessagesData(prev => ({
                    ...prev,
                    [conversationId]: [...(prev[conversationId] || []), errorMessage]
                }));
            }
        }, 1500 + Math.random() * 1000);
    }
  };

    const handleGenerateReplyAssist = async (recipientEmail: string): Promise<string | null> => {
        if (!user || !currentUserProfile) return null;

        const conversationId = getConversationId(user.email, recipientEmail);
        const recipientProfile = allUserProfiles.find(p => p.email === recipientEmail);
        if (!recipientProfile) {
            console.error("Recipient not found for reply assist.");
            return "Could not find recipient profile.";
        }

        const history = (messagesData[conversationId] || []).slice(-10);
        if (history.length === 0) {
            return "Start the conversation first!";
        }

        const lastMessage = history[history.length - 1];
        if (lastMessage.senderEmail === user.email) {
            return "I can only suggest replies to messages you've received.";
        }

        const historyForAPI = history.map(msg => ({
            role: msg.senderEmail === user.email ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

        try {
            const apiKey = process.env.API_KEY; if (!apiKey) throw new Error("API key not found.");
            const ai = new GoogleGenAI({ apiKey });

            const systemInstruction = `You are an AI assistant helping ${currentUserProfile.name} draft a reply to ${recipientProfile.name}. Your persona is defined by this bio: "${currentUserProfile.bio}". Based on the conversation history, suggest a concise, helpful, and in-character reply from the perspective of ${currentUserProfile.name}. Your output MUST be ONLY the suggested message text, with no introductory phrases like "Here's a suggestion:".`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: historyForAPI,
                config: { systemInstruction }
            });

            return response.text || "Sorry, I couldn't think of a reply.";
        } catch (error) {
            console.error("Error generating reply assist:", error);
            return "Sorry, I couldn't generate a suggestion right now.";
        }
    };

  const handleStartCall = (partner: Profile) => setCallPartner(partner);
  const handleEndCall = () => setCallPartner(null);

  const handleUpdateBalance = (newBalance: number) => {
      if (!user) return;
      setAllUserProfiles(prev => prev.map(p => p.email === user.email ? { ...p, adtBalance: newBalance } : p));
  };

  const handleBuyNFT = (nftId: number) => {
      if (!currentUserProfile) return;
      const nft = nfts.find(n => n.id === nftId);
      if (!nft || nft.price > currentUserProfile.adtBalance) {
          alert("Insufficient balance or NFT not found.");
          return;
      }
      
      const seller = allUserProfiles.find(p => p.email === nft.ownerEmail);
      if(!seller) {
          alert("Seller not found.");
          return;
      }

      // Update balances
      setAllUserProfiles(prev => prev.map(p => {
          if (p.email === currentUserProfile.email) return { ...p, adtBalance: p.adtBalance - nft.price };
          if (p.email === seller.email) return { ...p, adtBalance: p.adtBalance + nft.price };
          return p;
      }));

      // Update NFT owner
      setNfts(prev => prev.map(n => n.id === nftId ? { ...n, ownerEmail: currentUserProfile.email } : n));
  };

  const handleMintNFT = (nftDetails: Omit<NFT, 'id' | 'creator' | 'ownerEmail'>) => {
      if (!currentUserProfile) return;
      const mintingFee = 25; // A small fee to mint an NFT
      if (currentUserProfile.adtBalance < mintingFee) {
          alert(`Insufficient balance to mint. Requires ${mintingFee} ADT.`);
          return false;
      }

      const newNFT: NFT = {
          ...nftDetails,
          id: Date.now(),
          creator: currentUserProfile,
          ownerEmail: currentUserProfile.email,
      };

      setNfts(prev => [newNFT, ...prev]);
      setAllUserProfiles(prev => prev.map(p => 
          p.email === currentUserProfile.email 
              ? { ...p, adtBalance: p.adtBalance - mintingFee } 
              : p
      ));
      return true;
  };

  // --- TASK HANDLERS ---
    const handleAddTask = (taskDetails: Omit<Task, 'id' | 'completed' | 'creationDate' | 'rewarded'>) => {
        if (!currentUserProfile) return;
        const newTask: Task = {
            ...taskDetails,
            id: Date.now(),
            completed: false,
            creationDate: new Date().toISOString(),
        };
        setTasksData(prev => ({
            ...prev,
            [currentUserProfile.email]: [...(prev[currentUserProfile.email] || []), newTask],
        }));
    };
    
    const handleUpdateTask = (taskId: number, updates: Partial<Task>) => {
        if (!currentUserProfile) return;

        const taskToUpdate = (tasksData[currentUserProfile.email] || []).find(task => task.id === taskId);

        // Award ADT for first-time completion
        if (updates.completed && taskToUpdate && !taskToUpdate.rewarded) {
            const rewards = { Low: 5, Medium: 10, High: 20 };
            const rewardAmount = rewards[taskToUpdate.priority];

            if (rewardAmount) {
                setAllUserProfiles(prev => prev.map(p =>
                    p.email === currentUserProfile.email
                        ? { ...p, adtBalance: p.adtBalance + rewardAmount }
                        : p
                ));
            }
            updates.rewarded = true; // Mark as rewarded
        }

        setTasksData(prev => ({
            ...prev,
            [currentUserProfile.email]: (prev[currentUserProfile.email] || []).map(task =>
                task.id === taskId ? { ...task, ...updates } : task
            ),
        }));
    };
    
    const handleDeleteTask = (taskId: number) => {
        if (!currentUserProfile) return;
        setTasksData(prev => ({
            ...prev,
            [currentUserProfile.email]: (prev[currentUserProfile.email] || []).filter(task => task.id !== taskId),
        }));
    };

    const handleCompleteFocusSession = (taskId: number, sessionMinutes: number) => {
        if (!currentUserProfile) return;

        const rewardAmount = Math.ceil(sessionMinutes * 0.5); // 0.5 ADT per minute

        setAllUserProfiles(prev => prev.map(p =>
            p.email === currentUserProfile.email
                ? { ...p, adtBalance: p.adtBalance + rewardAmount }
                : p
        ));

        // Optionally, mark task as complete after a focus session
        handleUpdateTask(taskId, { completed: true });
    };

  const handleCompleteCourse = (courseId: string) => {
      if (!currentUserProfile) return;
      setAllUserProfiles(prev => prev.map(p =>
          p.email === currentUserProfile.email
              ? { ...p, courseCertifications: [...new Set([...(p.courseCertifications || []), courseId])] }
              : p
      ));
  };
  
  const handlePurchaseCourse = (courseId: string, cost: number) => {
        if (!currentUserProfile || currentUserProfile.adtBalance < cost) {
            alert("Insufficient balance.");
            return;
        }
        setAllUserProfiles(prev => prev.map(p =>
            p.email === currentUserProfile.email
                ? {
                    ...p,
                    adtBalance: p.adtBalance - cost,
                    purchasedCourses: [...new Set([...(p.purchasedCourses || []), courseId])]
                  }
                : p
        ));
  };

  // --- CHATROOM HANDLERS ---
    const generateRoomId = () => Math.random().toString(36).substring(2, 8).toUpperCase();

    const handleCreateChatroom = () => {
        if (!currentUserProfile) return;
        const newRoomId = generateRoomId();
        const newChatroom: Chatroom = {
            id: newRoomId,
            name: `${currentUserProfile.name.split(' ')[0]}'s Room`,
            participants: [currentUserProfile.email],
            messages: [{
                senderEmail: 'system',
                text: `${currentUserProfile.name} created the room.`,
                timestamp: Date.now()
            }]
        };
        setChatrooms(prev => ({ ...prev, [newRoomId]: newChatroom }));
        setActiveChatroomId(newRoomId);
    };

    const handleJoinChatroom = (roomId: string) => {
        if (!currentUserProfile) return;
        
        const allRooms = JSON.parse(localStorage.getItem(CHATROOMS_KEY) || '{}');
        const roomToJoin = allRooms[roomId.toUpperCase()];

        if (roomToJoin) {
            const updatedRoom = { ...roomToJoin };
            if (!updatedRoom.participants.includes(currentUserProfile.email)) {
                updatedRoom.participants.push(currentUserProfile.email);
                updatedRoom.messages.push({
                    senderEmail: 'system',
                    text: `${currentUserProfile.name} has joined the room.`,
                    timestamp: Date.now()
                });
            }
            
            const updatedRooms = { ...allRooms, [roomId.toUpperCase()]: updatedRoom };
            setChatrooms(updatedRooms);
            setActiveChatroomId(roomId.toUpperCase());
        } else {
            alert('Room not found. Make sure the code is correct and the room was created in this browser.');
        }
    };

    const handleLeaveChatroom = () => {
        if (!currentUserProfile || !activeChatroomId) {
             setActiveChatroomId(null);
             return;
        };

        const roomToLeave = chatrooms[activeChatroomId];
        if (roomToLeave) {
            const updatedParticipants = roomToLeave.participants.filter(p => p !== currentUserProfile.email);
            
            if (updatedParticipants.length === 0) {
                // Last person left, delete the room
                const newChatrooms = { ...chatrooms };
                delete newChatrooms[activeChatroomId];
                setChatrooms(newChatrooms);
            } else {
                const updatedRoom = {
                    ...roomToLeave,
                    participants: updatedParticipants,
                    messages: [
                        ...roomToLeave.messages,
                        {
                            senderEmail: 'system',
                            text: `${currentUserProfile.name} left the room.`,
                            timestamp: Date.now()
                        }
                    ]
                };
                setChatrooms(prev => ({ ...prev, [activeChatroomId]: updatedRoom }));
            }
        }
        setActiveChatroomId(null);
    };

    const handleSendChatroomMessage = (roomId: string, text: string) => {
        if (!currentUserProfile) return;
        const room = chatrooms[roomId];
        if (room) {
            const newMessage: ChatroomMessage = {
                senderEmail: currentUserProfile.email,
                text,
                timestamp: Date.now()
            };
            const updatedRoom = { ...room, messages: [...room.messages, newMessage] };
            setChatrooms(prev => ({ ...prev, [roomId]: updatedRoom }));
        }
    };


  const renderCurrentView = () => {
    if (!user || !currentUserProfile) {
        return <><HeroSection /><ProdNetCtaSection onNavigate={handleNavigation} userProfiles={allUserProfiles} /><FeaturesSection /><IntelligentRemindersSection /><AboutFounderSection onNavigate={handleNavigation} user={user} /><BenefitsSection /><SignupSection /></>;
    }
    switch (view) {
      case 'home':
        return <><HeroSection 
            user={currentUserProfile}
            tasks={tasksData[currentUserProfile.email] || []}
            onNavigate={handleNavigation}
          /><ProdNetCtaSection onNavigate={handleNavigation} userProfiles={allUserProfiles} /><FeaturesSection /><GrowthInMotion /><IntelligentRemindersSection /><AIGeneratedNftsSection /><AboutFounderSection onNavigate={handleNavigation} user={user} /><BenefitsSection /></>;
      case 'profile':
        const profileToShow = viewingProfile || currentUserProfile;
        const isCurrentUser = !viewingProfile || viewingProfile.email === user.email;
        return <ProfilePage profile={profileToShow} isCurrentUser={isCurrentUser} onUpdateProfile={isCurrentUser ? handleUpdateProfile : () => {}} onUpdatePicture={isCurrentUser ? handleUpdateUserPicture : () => {}} onNavigate={handleNavigation} onlineUsers={onlineUsers} onStartCall={handleStartCall} allUserProfiles={allUserProfiles} nfts={nfts.filter(n => n.ownerEmail === profileToShow.email)} theme={theme} currentUserProfile={currentUserProfile} onToggleFollow={handleToggleFollow} />;
      case 'ai_tools': return <AIToolsSection />;
      case 'creative_tools': return <CreativeToolsSection currentUserProfile={currentUserProfile} onCompleteCourse={handleCompleteCourse} onPurchaseCourse={handlePurchaseCourse} />;
      case 'ambidex_tokens': return <AmbidexTokensPage currentUserProfile={currentUserProfile} onUpdateBalance={handleUpdateBalance} />;
      case 'prodnet': return <ProdNetPage 
          currentUserProfile={currentUserProfile} 
          onNavigate={handleNavigation} 
          userProfiles={allUserProfiles} 
          onlineUsers={onlineUsers} 
          onStartCall={handleStartCall} 
          nfts={nfts} 
          onBuyNFT={handleBuyNFT} 
          onUpdateBalance={handleUpdateBalance}
          tasks={tasksData[currentUserProfile.email] || []}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          initialTab={prodNetInitialTab}
          onMintNFT={handleMintNFT}
          onToggleFollow={handleToggleFollow}
        />;
      case 'ambidextrous_finance': return <AmbidextrousFinancePage />;
      case 'pricing': return <PricingPage />;
      case 'messages': return <MessagesPage currentUserProfile={currentUserProfile} messagesData={messagesData} userProfiles={allUserProfiles} onSendMessage={handleSendMessage} onGenerateReplyAssist={handleGenerateReplyAssist} initialChatEmail={startChatWith} onNavigate={handleNavigation} onlineUsers={onlineUsers} onReactToMessage={handleReactToMessage} onStartCall={handleStartCall} />;
      case 'focus': return <FocusModePage 
          tasks={tasksData[currentUserProfile.email] || []}
          onSessionComplete={handleCompleteFocusSession}
          onNavigate={handleNavigation}
        />;
      default: return <HeroSection />;
    }
  };

  return (
    <div className={`min-h-screen bg-bg-primary text-text-primary overflow-x-hidden relative`}>
      <div>
        <Sidebar user={user} onNavigate={handleNavigation} currentView={view} onLogout={handleLogout} />
        <div className="relative z-10 flex flex-col min-h-screen main-content-wrapper lg:pl-60 transition-all duration-300">
          <Header user={user} onLogout={handleLogout} onNavigate={handleNavigation} theme={theme} toggleTheme={toggleTheme} />
          <main className="flex-grow page-fade-in" key={view}>
            {renderCurrentView()}
          </main>
          <Footer />
        </div>
      </div>
      
      {currentUserProfile && callPartner && (
        <CallView currentUser={currentUserProfile} partner={callPartner} onEndCall={handleEndCall} />
      )}
      
      {currentUserProfile && isAgeGateOpen && (
        <AgeGateModal onSubmit={handleAgeSubmit} userName={currentUserProfile.name} />
      )}

      <AIBotMascot />
      <KnowledgePill />
      <ChatbotWidget />
      {currentUserProfile && (
          <>
            <ChatroomWidget
                onCreateRoom={handleCreateChatroom}
                onJoinRoom={handleJoinChatroom}
            />
            {activeChatroomId && chatrooms[activeChatroomId] && (
                <ChatroomView
                    room={chatrooms[activeChatroomId]}
                    currentUserProfile={currentUserProfile}
                    allUserProfiles={allUserProfiles}
                    onSendMessage={handleSendChatroomMessage}
                    onLeave={handleLeaveChatroom}
                />
            )}
          </>
      )}
    </div>
  );
};

export default App;
