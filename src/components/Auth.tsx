import { signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';

interface AuthProps {
  user: User | null;
}

export default function Auth({ user }: AuthProps) {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      // Error signing in
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      // Error signing out
    }
  };

  return (
    <div className="flex items-center gap-3">
      {user ? (
        <>
          <div className="flex items-center gap-2 bg-dark-card px-4 py-2 rounded-lg border border-dark-border">
            <UserIcon size={18} className="text-accent-blue" />
            <span className="text-sm text-dark-text">
              {user.displayName || user.email}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 border border-red-600/30 rounded-lg hover:bg-red-600/30 transition-all duration-200"
          >
            <LogOut size={18} />
            Logout
          </button>
        </>
      ) : (
        <button
          onClick={handleLogin}
          className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-accent-blue to-accent-purple text-white rounded-lg hover:shadow-lg hover:shadow-accent-blue/30 transition-all duration-200 font-medium"
        >
          <LogIn size={18} />
          Login with Google
        </button>
      )}
    </div>
  );
}
