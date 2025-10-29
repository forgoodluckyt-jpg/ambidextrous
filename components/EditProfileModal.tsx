
import React, { useState, useEffect } from 'react';
import { CloseIcon } from './icons';
import { Profile } from '../App';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: Profile;
  onSave: (updates: { name: string; title: string; bio: string; skills: string[]; }) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user, onSave }) => {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [error, setError] = useState('');
  const [formStatus, setFormStatus] = useState<'idle' | 'submitted'>('idle');

  useEffect(() => {
    if (isOpen) {
        setName(user.name);
        setTitle(user.title);
        setBio(user.bio);
        setSkills(user.skills.join(', '));
        setFormStatus('idle');
        setError('');
    }
  }, [user, isOpen]);

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setError('');
      setFormStatus('idle');
    }, 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !title.trim() || !bio.trim()) {
      setError('Name, title, and bio cannot be empty.');
      return;
    }
    const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
    onSave({ name: name.trim(), title: title.trim(), bio: bio.trim(), skills: skillsArray });
    setFormStatus('submitted');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/70 backdrop-blur-md">
      <div className="fixed inset-0" onClick={handleClose} aria-hidden="true"></div>
      <div className="relative w-full max-w-md m-4 p-8 rounded-3xl aura-glass page-fade-in">
        <button onClick={handleClose} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors z-10" aria-label="Close modal">
          <CloseIcon className="w-6 h-6" />
        </button>
        
        {formStatus === 'submitted' ? (
          <div className="text-center">
            <h3 className="text-2xl font-bold font-orbitron text-accent-primary">Success!</h3>
            <p className="mt-4 text-text-secondary">Your profile has been updated.</p>
            <button onClick={handleClose} className="mt-6 w-full px-8 py-3 font-semibold rounded-lg bg-accent-primary/10 hover:bg-accent-primary/20 text-text-primary transition-colors">
              Close
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-2xl font-bold font-orbitron text-center text-text-primary">Edit Profile</h3>
            <p className="mt-2 text-center text-text-secondary">Update your account information.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="edit-name" className="sr-only">Full Name</label>
                <input
                  id="edit-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name" required
                  className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all"
                />
              </div>
              <div>
                <label htmlFor="edit-title" className="sr-only">Title</label>
                <input
                  id="edit-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="Your title (e.g., Software Engineer)" required
                  className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all"
                />
              </div>
               <div>
                <label htmlFor="edit-bio" className="sr-only">Bio</label>
                <textarea
                  id="edit-bio" value={bio} onChange={(e) => setBio(e.target.value)}
                  placeholder="A short bio about yourself..." rows={3} required
                  className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all resize-none"
                />
              </div>
               <div>
                <label htmlFor="edit-skills" className="sr-only">Skills</label>
                <input
                  id="edit-skills" type="text" value={skills} onChange={(e) => setSkills(e.target.value)}
                  placeholder="Your skills, comma separated"
                  className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all"
                />
              </div>
              {error && <p className="text-sm text-red-400 text-center">{error}</p>}
              <button
                type="submit"
                className="w-full mt-2 px-8 py-3 font-semibold text-bg-primary bg-text-primary rounded-lg hover:bg-accent-primary transition-all duration-300 transform hover:scale-105 shadow-lg" style={{boxShadow: '0 10px 20px -5px var(--glow-primary)'}}
              >
                Save Changes
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default EditProfileModal;