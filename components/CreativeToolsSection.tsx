

import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { AwardIcon, BarChartIcon, CheckCircleIcon, CodeIcon, ImageIcon, RocketIcon, SendIcon, SparkleIcon, UserIcon, LockIcon } from './icons';
import { Profile } from '../App';

// --- DATA & TYPES ---
interface Lesson {
  id: string;
  title: string;
  content: string;
  caseStudy?: {
      title: string;
      data: string;
  }
}

interface Course {
  id: string;
  title: string;
  description: string;
  icon: React.FC<{className?: string}>;
  lessons: Lesson[];
  cost?: number; // Cost in ADT
}

type AITool = 'ask' | 'notes' | 'names' | 'slogans' | 'image' | 'analyze';
type ChatRole = 'user' | 'ai' | 'system';
interface ChatMessage {
    role: ChatRole;
    type: 'text' | 'image' | 'certificate';
    content: string;
    certificateData?: { courseTitle: string, studentName: string };
}

const BRAND_COURSES: Course[] = [
  {
    id: 'bf-01',
    title: "Branding Fundamentals",
    description: "Learn the core principles of creating a powerful and memorable brand identity from scratch.",
    icon: RocketIcon,
    lessons: [
      { id: 'L1-1', title: "What is a Brand?", content: "A brand is more than just a logo or a name. It's the overall perception and emotional connection a customer has with a company. It's a promise of quality, consistency, and identity. A strong brand differentiates you from competitors and builds lasting loyalty. Key components include your mission, values, voice, and visual identity." },
      { id: 'L1-2', title: "Defining Your 'Why'", content: "Before you decide what you sell, you must understand WHY you sell it. This is your brand's purpose or mission. A strong 'why' resonates with customers on an emotional level. Ask yourself: What problem are we solving? What change do we want to make in the world? Your 'why' is the foundation of your brand story." },
      { id: 'L1-3', title: "Finding Your Brand Voice", content: "Your brand voice is the personality your brand uses in all communications. Are you professional and authoritative, or casual and witty? Your voice should be consistent across your website, social media, and customer service. It should also be authentic to your brand's 'why' and appeal to your target audience." },
      { id: 'L1-4', title: "Case Study: Apple", content: "Analyze Apple's brand. It's not just about selling electronics; it's about 'thinking differently'. Their brand promise is innovation, simplicity, and beautiful design. Their voice is confident and minimalist. How does this consistent branding influence their product design, marketing, and customer loyalty?", caseStudy: { title: "Apple Inc.", data: "Product Line: iPhone, Mac, iPad. Target Audience: Creatives, professionals, students. Brand Voice: Minimalist, innovative, confident. Marketing Slogan: 'Think Different'. Customer Perception: High-quality, premium, user-friendly." } },
    ]
  },
  {
    id: 'abs-01',
    title: "Advanced Brand Strategy",
    description: "An MIT-level deep dive into market positioning, psychographics, and data-driven brand analysis.",
    icon: BarChartIcon,
    cost: 1500,
    lessons: [
       { id: 'L2-1', title: "Market Positioning Models", content: "Positioning is how you differentiate your brand in the mind of the consumer. A key tool is the perceptual map, which visualizes the competitive landscape based on key attributes (e.g., price vs. quality). The goal is to find an unoccupied 'sweet spot' that aligns with your brand's strengths and target audience needs. This strategic placement dictates your marketing messages and business decisions." },
       { id: 'L2-2', title: "Psychographic Segmentation", content: "Beyond demographics (age, gender), psychographics segment audiences based on psychological traits like values, interests, attitudes, and lifestyles. Understanding your audience's 'why'—their motivations and aspirations—allows for hyper-targeted messaging that resonates on a much deeper, emotional level than simple demographic targeting." },
       { id: 'L2-3', title: "Case Study: TechNova", content: "TechNova is a new B2B software company specializing in AI-driven logistics. Analyze the provided data to propose a strategic market position. Use the AI Teacher to get feedback on your proposal based on the lesson's frameworks.", caseStudy: { title: "TechNova Logistics AI", data: "Competitor A: Low price, basic features. Competitor B: High price, comprehensive features, legacy system. Competitor C: Mid-price, focuses on e-commerce only. Target Audience (potential): Large enterprises needing complex solutions vs. Small startups needing affordable, easy-to-use software. Brand Values: Efficiency, Innovation, Scalability." } },
    ]
  }
];

const LESSON_PROGRESS_KEY = 'ambidextrous_lesson_progress_v2';

// --- SUB-COMPONENTS ---

const CertificateDisplay: React.FC<{ courseTitle: string, studentName: string }> = ({ courseTitle, studentName }) => (
    <div className="p-4 rounded-lg bg-bg-primary/50 border-2 border-amber-400/50 text-center">
        <AwardIcon className="w-12 h-12 text-amber-400 mx-auto" />
        <p className="text-xs font-semibold text-amber-400 tracking-widest mt-2">CERTIFICATE OF COMPLETION</p>
        <p className="text-text-secondary mt-1">This certifies that</p>
        <h4 className="text-xl font-bold font-orbitron text-text-primary my-2">{studentName}</h4>
        <p className="text-text-secondary">has successfully completed the course</p>
        <h5 className="text-lg font-semibold text-text-primary mt-1">{courseTitle}</h5>
    </div>
);


const AITeacherPanel: React.FC<{ lesson: Lesson; courseTitle: string; }> = ({ lesson, courseTitle }) => {
    const [brandConcept, setBrandConcept] = useState('');
    const [userInput, setUserInput] = useState('');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory, isLoading]);
    
    useEffect(() => {
        setChatHistory([]); // Reset chat when lesson changes
    }, [lesson.id]);

    const handleAITask = async (taskType: AITool, userQuery?: string) => {
        setIsLoading(true);
        setError(null);

        const requestText = userQuery || userInput.trim();
        const addUserMessage = (text: string) => setChatHistory(prev => [...prev, {role: 'user', type: 'text', content: text}]);

        try {
            const apiKey = process.env.API_KEY; if (!apiKey) throw new Error("API key not found.");
            const ai = new GoogleGenAI({ apiKey });
            
            let prompt = '';
            let systemInstruction = `You are an expert branding professor from MIT named 'Ambi'. Your teaching style is insightful, academic, and encouraging. You are teaching a lesson from the '${courseTitle}' course.`;
            let userMessageText = '';

            switch(taskType) {
                case 'notes':
                    userMessageText = "Create notes for this lesson.";
                    addUserMessage(userMessageText);
                    prompt = `Summarize the key points of the following lesson on branding into a concise bulleted list for a student's notes:\n\nLesson Title: ${lesson.title}\nLesson Content:\n${lesson.content}`;
                    break;
                case 'ask':
                    if (!requestText) { setError("Please ask a question."); return; }
                    addUserMessage(requestText);
                    systemInstruction += " Based ONLY on the provided lesson content, answer the student's question. If the question is outside the scope, politely state that and steer them back to the lesson topic.";
                    prompt = `Lesson Content: "${lesson.content}"\n\nStudent's Question: "${requestText}"`;
                    break;
                case 'analyze':
                    const conceptToAnalyze = brandConcept.trim() || (lesson.caseStudy?.data);
                    if (!conceptToAnalyze) { setError("Please describe your brand concept or select a case study lesson."); return; }
                    userMessageText = lesson.caseStudy ? `Analyze the ${lesson.caseStudy.title} case study.` : "Analyze my brand concept.";
                    addUserMessage(userMessageText);
                    
                    prompt = `I'm analyzing a brand concept. Concept details: '${conceptToAnalyze}'. Based on the principles from the lesson '${lesson.title}', provide an expert analysis. Identify potential strengths, weaknesses, and suggest a strategic market position or target audience. Reference established business frameworks where applicable.`;
                    break;
                case 'names':
                case 'slogans':
                     if (!brandConcept.trim()) { setError("Please describe your brand concept first."); return; }
                     userMessageText = taskType === 'names' ? "Brainstorm some brand names." : "Suggest some slogans.";
                     addUserMessage(userMessageText);
                     prompt = `My brand concept is '${brandConcept}'. Based on the lesson '${lesson.title}', suggest 5 creative and memorable brand ${taskType === 'names' ? 'names' : 'slogans'}. Format as a numbered list.`;
                     break;
                case 'image':
                    const imageBasePrompt = brandConcept.trim();
                    if (!imageBasePrompt) { setError("Please describe your brand concept first."); return; }
                    const imagePrompt = requestText || `A minimalist logo concept for a brand about '${imageBasePrompt}'. Style: modern, clean, vector art.`;
                    addUserMessage(requestText ? `Generate an image of: ${requestText}` : "Generate a logo concept for my brand.");
                    
                    const response = await ai.models.generateImages({
                        model: 'imagen-4.0-generate-001', prompt: imagePrompt,
                        config: { numberOfImages: 1, aspectRatio: '1:1', outputMimeType: 'image/png' },
                    });
                    setChatHistory(prev => [...prev, { role: 'ai', type: 'image', content: `data:image/png;base64,${response.generatedImages[0].image.imageBytes}` }]);
                    return; // Early return for image
            }

            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { systemInstruction } });
            setChatHistory(prev => [...prev, {role: 'ai', type: 'text', content: response.text}]);
            setUserInput('');

        } catch (e) {
            console.error(e);
            setError("Sorry, an error occurred while processing your request.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const markdownToHtml = (text: string) => {
        return text
            .replace(/\n/g, '<br />')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/(\d+\.\s.*)/g, '<p>$1</p>')
            .replace(/<br \/>(\s*<p>)/g, '$1');
    };

    return (
        <div className="mt-6 p-4 rounded-xl aura-glass border border-accent-secondary/30">
            <h4 className="text-lg font-bold font-orbitron text-text-primary flex items-center gap-2">
                <SparkleIcon className="w-5 h-5 text-accent-secondary" />
                AI Teacher Panel
            </h4>
            <div className="mt-4 space-y-4">
                <input type="text" value={brandConcept} onChange={e => setBrandConcept(e.target.value)} placeholder={lesson.caseStudy ? `Using case study: ${lesson.caseStudy.title}` : "Briefly describe your brand concept..."} className="w-full bg-bg-primary/50 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-secondary" />
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button onClick={() => handleAITask('notes')} className="ai-teacher-tool-btn p-2 text-xs border border-glass-border rounded-md">Create Notes</button>
                    <button onClick={() => handleAITask('analyze')} className="ai-teacher-tool-btn p-2 text-xs border border-glass-border rounded-md">Analyze Concept</button>
                    <button onClick={() => handleAITask('names')} className="ai-teacher-tool-btn p-2 text-xs border border-glass-border rounded-md">Brainstorm Names</button>
                    <button onClick={() => handleAITask('slogans')} className="ai-teacher-tool-btn p-2 text-xs border border-glass-border rounded-md">Suggest Slogans</button>
                    <button onClick={() => handleAITask('image')} className="ai-teacher-tool-btn p-2 text-xs border border-glass-border rounded-md col-span-2 sm:col-span-1">Generate Image</button>
                </div>

                 <div className="mt-4 p-2 rounded-lg bg-bg-primary/50 ai-teacher-output flex flex-col overflow-y-auto custom-scrollbar">
                    <div className="flex-grow space-y-4 p-2">
                        {chatHistory.map((msg, index) => (
                            <div key={index} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'ai' && <div className="w-7 h-7 flex-shrink-0 rounded-full bg-accent-secondary/20 flex items-center justify-center"><SparkleIcon className="w-4 h-4 text-accent-secondary"/></div>}
                                <div className={`p-3 rounded-xl text-sm max-w-sm ${msg.role === 'user' ? 'ai-chat-bubble-user' : 'ai-chat-bubble-ai'}`}>
                                    {msg.type === 'text' ? <div dangerouslySetInnerHTML={{ __html: markdownToHtml(msg.content) }} /> : msg.type === 'image' ? <img src={msg.content} alt="Generated visual" className="max-w-full rounded-lg"/> : msg.certificateData && <CertificateDisplay {...msg.certificateData} />}
                                </div>
                                 {msg.role === 'user' && <div className="w-7 h-7 flex-shrink-0 rounded-full bg-accent-primary/20 flex items-center justify-center"><UserIcon className="w-4 h-4 text-accent-primary"/></div>}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex gap-2.5 justify-start">
                                <div className="w-7 h-7 flex-shrink-0 rounded-full bg-accent-secondary/20 flex items-center justify-center"><SparkleIcon className="w-4 h-4 text-accent-secondary animate-spin"/></div>
                                <div className="p-3 rounded-xl ai-chat-bubble-ai flex items-center space-x-2">
                                    <span className="w-2 h-2 bg-text-secondary rounded-full animate-pulse"></span>
                                    <span className="w-2 h-2 bg-text-secondary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></span>
                                    <span className="w-2 h-2 bg-text-secondary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></span>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); handleAITask('ask') }} className="flex items-center gap-2">
                    <input type="text" value={userInput} onChange={e => setUserInput(e.target.value)} placeholder="Ask a question or describe an image..." className="flex-grow bg-bg-primary/50 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-secondary" />
                    <button type="submit" disabled={!userInput.trim() || isLoading} className="p-2 rounded-lg bg-accent-secondary/50 text-text-primary hover:bg-accent-secondary/70 disabled:opacity-50"><SendIcon className="w-5 h-5"/></button>
                </form>
                {error && <p className="text-xs text-red-400 text-center">{error}</p>}
            </div>
        </div>
    );
};


const CourseView: React.FC<{ course: Course; onBack: () => void; completedLessons: Set<string>; onToggleLessonComplete: (lessonId: string) => void; onCompleteCourse: (courseId: string) => void; currentUser: Profile; }> = ({ course, onBack, completedLessons, onToggleLessonComplete, onCompleteCourse, currentUser }) => {
    const [activeLesson, setActiveLesson] = useState<Lesson>(course.lessons[0]);
    const allLessonsCompleted = course.lessons.every(l => completedLessons.has(l.id));

    return (
        <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3">
                <button onClick={onBack} className="text-sm text-accent-primary mb-4">&larr; Back to Courses</button>
                <h3 className="text-2xl font-bold font-orbitron text-text-primary">{course.title}</h3>
                <p className="text-text-secondary mt-2 mb-4">{course.description}</p>
                <ul className="space-y-2">
                    {course.lessons.map(lesson => {
                        const isCompleted = completedLessons.has(lesson.id);
                        const isActive = activeLesson.id === lesson.id;
                        return (
                            <li key={lesson.id}>
                                <button onClick={() => setActiveLesson(lesson)} className={`w-full text-left p-3 rounded-lg lesson-list-item flex items-center gap-3 ${isActive ? 'active' : ''} ${isCompleted && !isActive ? 'completed' : ''}`}>
                                    <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                                        {isCompleted ? <CheckCircleIcon className="w-5 h-5 text-green-400" /> : <div className="w-4 h-4 rounded-full border-2 border-text-secondary/50"></div>}
                                    </div>
                                    <span>{lesson.title}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
                {allLessonsCompleted && (
                    <div className="mt-6 p-4 rounded-lg bg-accent-tertiary/10 text-center">
                        <h4 className="font-bold text-text-primary">Course Complete!</h4>
                        <p className="text-sm text-text-secondary mt-1">You've mastered {course.title}.</p>
                        <button onClick={() => onCompleteCourse(course.id)} className="w-full mt-3 px-4 py-2 text-sm font-semibold rounded-lg bg-accent-tertiary text-bg-primary hover:opacity-90">
                            Claim Certificate
                        </button>
                    </div>
                )}
            </div>
            <div className="md:w-2/3">
                <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold font-orbitron text-text-primary">{activeLesson.title}</h3>
                     <button onClick={() => onToggleLessonComplete(activeLesson.id)} className={`px-3 py-1.5 text-xs font-semibold rounded-full flex items-center gap-1.5 transition-colors ${completedLessons.has(activeLesson.id) ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' : 'bg-accent-primary/10 text-accent-primary hover:bg-accent-primary/20'}`}>
                        <CheckCircleIcon className="w-4 h-4"/>
                        {completedLessons.has(activeLesson.id) ? 'Completed' : 'Mark as Complete'}
                    </button>
                </div>
                <p className="mt-4 text-text-secondary leading-relaxed whitespace-pre-line">{activeLesson.content}</p>
                {activeLesson.caseStudy && (
                     <div className="mt-4 p-4 rounded-lg bg-bg-primary/50 border border-glass-border">
                        <h5 className="font-bold text-text-primary">Case Study: {activeLesson.caseStudy.title}</h5>
                        <p className="text-sm text-text-secondary mt-2 whitespace-pre-line">{activeLesson.caseStudy.data}</p>
                    </div>
                )}
                <AITeacherPanel lesson={activeLesson} courseTitle={course.title} />
            </div>
        </div>
    );
};

interface CreativeToolsSectionProps {
    currentUserProfile: Profile;
    onCompleteCourse: (courseId: string) => void;
    onPurchaseCourse: (courseId: string, cost: number) => void;
}

const CreativeToolsSection: React.FC<CreativeToolsSectionProps> = ({ currentUserProfile, onCompleteCourse, onPurchaseCourse }) => {
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [completedLessons, setCompletedLessons] = useState<Record<string, Set<string>>>({});
    const [viewingCertificate, setViewingCertificate] = useState<string | null>(null);

     useEffect(() => {
        try {
            const storedProgress = localStorage.getItem(LESSON_PROGRESS_KEY);
            if (storedProgress) {
                const parsed = JSON.parse(storedProgress);
                Object.keys(parsed).forEach(courseId => { parsed[courseId] = new Set(parsed[courseId]); });
                setCompletedLessons(parsed);
            }
        } catch (error) { console.error("Failed to load lesson progress:", error); }
    }, []);

    const handleToggleLessonComplete = (courseId: string, lessonId: string) => {
        setCompletedLessons(prev => {
            const newProgress = { ...prev };
            const courseProgress = new Set(newProgress[courseId] || []);
            courseProgress.has(lessonId) ? courseProgress.delete(lessonId) : courseProgress.add(lessonId);
            newProgress[courseId] = courseProgress;
            const serializableProgress: Record<string, string[]> = {};
            Object.keys(newProgress).forEach(cId => { serializableProgress[cId] = Array.from(newProgress[cId]); });
            localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(serializableProgress));
            return newProgress;
        });
    };

    if (viewingCertificate) {
        const course = BRAND_COURSES.find(c => c.id === viewingCertificate);
        return (
             <section className="py-20 sm:py-28">
                <div className="container mx-auto px-4 max-w-2xl">
                     <button onClick={() => setViewingCertificate(null)} className="text-sm text-accent-primary mb-4">&larr; Back to Courses</button>
                    <div className="p-8 rounded-lg aura-glass certificate-print">
                         <CertificateDisplay courseTitle={course!.title} studentName={currentUserProfile.name} />
                    </div>
                    <button onClick={() => window.print()} className="w-full mt-6 py-3 font-semibold rounded-lg bg-accent-primary text-bg-primary hover:opacity-90">Download/Print</button>
                </div>
            </section>
        )
    }

    if (selectedCourse) {
        return (
             <section className="py-20 sm:py-28">
                <div className="container mx-auto px-4">
                    <CourseView 
                        course={selectedCourse} 
                        onBack={() => setSelectedCourse(null)} 
                        completedLessons={completedLessons[selectedCourse.id] || new Set()}
                        onToggleLessonComplete={(lessonId) => handleToggleLessonComplete(selectedCourse.id, lessonId)}
                        onCompleteCourse={(courseId) => { onCompleteCourse(courseId); setViewingCertificate(courseId); }}
                        currentUser={currentUserProfile}
                    />
                </div>
            </section>
        );
    }
    
    return (
        <section id="creative-tools" className="py-20 sm:py-28">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl sm:text-4xl font-bold font-orbitron text-center text-text-primary mb-2">
                    The Secret Sauce
                </h2>
                <p className="mt-4 text-center max-w-2xl mx-auto text-lg text-text-secondary">
                    Your AI-powered university for brand strategy. Learn, analyze, and create—all in one place.
                </p>

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {BRAND_COURSES.map(course => {
                        const Icon = course.icon;
                        const isPurchased = !course.cost || currentUserProfile.purchasedCourses?.includes(course.id);
                        const isLocked = !!course.cost && !isPurchased;
                        const canAfford = currentUserProfile.adtBalance >= (course.cost || 0);

                        const progress = completedLessons[course.id]?.size || 0;
                        const totalLessons = course.lessons.length;
                        const progressPercent = totalLessons > 0 ? (progress / totalLessons) * 100 : 0;
                        
                        const isCertified = currentUserProfile.courseCertifications?.includes(course.id);

                        return (
                            <div key={course.id} onClick={() => !isLocked && setSelectedCourse(course)} className={`p-6 rounded-2xl aura-glass course-card flex flex-col ${isLocked ? '' : 'cursor-pointer'}`}>
                                <div className="w-16 h-16 flex items-center justify-center rounded-xl aura-glass mb-4" style={{borderColor: 'var(--accent-primary)'}}>
{/* FIX: The Icon component does not accept a 'style' prop. Wrapped the Icon in a div to apply the conditional filter style. */}
                                    <div style={isLocked ? {} : {filter: 'drop-shadow(0 0 10px var(--accent-primary))'}}>
                                        <Icon className={`w-8 h-8 ${isLocked ? 'text-text-secondary' : 'text-accent-primary'}`} />
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold font-orbitron text-text-primary">{course.title}</h3>
                                <p className="text-text-secondary mt-2 flex-grow">{course.description}</p>
                                
                                {isLocked ? (
                                    <div className="mt-4">
                                        <button onClick={() => onPurchaseCourse(course.id, course.cost!)} disabled={!canAfford} className="w-full py-2.5 font-semibold rounded-lg bg-accent-primary/10 hover:bg-accent-primary/20 text-text-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                                            <LockIcon className="w-4 h-4"/>
                                            Unlock for {course.cost} ADT
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="mt-4">
                                            <div className="flex justify-between items-center text-xs text-text-secondary mb-1">
                                                <span>Progress</span>
                                                <span>{progress} / {totalLessons}</span>
                                            </div>
                                            <div className="w-full bg-bg-primary/50 rounded-full h-1.5">
                                                <div className="bg-accent-primary h-1.5 rounded-full" style={{width: `${progressPercent}%`}}></div>
                                            </div>
                                        </div>
                                        {isCertified ? (
                                             <button onClick={() => setViewingCertificate(course.id)} className="w-full text-center mt-4 text-sm font-semibold text-accent-tertiary">View Certificate &rarr;</button>
                                        ) : (
                                             <div className="mt-4 text-sm font-semibold text-accent-primary text-left">Start Learning &rarr;</div>
                                        )}
                                    </>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    );
};

export default CreativeToolsSection;
