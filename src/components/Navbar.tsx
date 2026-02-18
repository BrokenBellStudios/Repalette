import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import AuthModal from "./AuthModal";
import { LogIn, LogOut, User } from "lucide-react";

const Navbar = () => {
  const { user, signOut, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/" className="font-display font-bold text-xl text-gold-gradient tracking-wide">
            Reforge
          </a>

          <div className="flex items-center gap-4">
            {!loading && (
              user ? (
                <div className="flex items-center gap-3">
                  <a
                    href="#history"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    My History
                  </a>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {user.email?.split("@")[0]}
                  </span>
                  <button
                    onClick={signOut}
                    className="text-muted-foreground hover:text-foreground transition-colors p-2"
                    title="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuth(true)}
                  className="flex items-center gap-2 text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:brightness-110 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In
                </button>
              )
            )}
          </div>
        </div>
      </nav>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
};

export default Navbar;
