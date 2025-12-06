'use client';

import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { IconSmartSpend } from '@/components/icons';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';


const provider = new GoogleAuthProvider();

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user && !isUserLoading) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);


  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Error signing in with Google', error);
    }
  };
  
  if (isUserLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md p-8 space-y-8 bg-card rounded-lg shadow-lg">
        <div className="text-center">
          <IconSmartSpend className="w-16 h-16 mx-auto text-primary" />
          <h1 className="mt-6 text-3xl font-extrabold text-center text-foreground font-headline">
            Welcome to SmartSpend
          </h1>
          <p className="mt-2 text-center text-muted-foreground">
            Sign in to continue to your dashboard
          </p>
        </div>
        <Button
          onClick={signInWithGoogle}
          className="w-full"
          variant="default"
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12.5C5,8.75 8.36,5.73 12.19,5.73C15.22,5.73 17.1,6.7 17.1,6.7L19,4.72C19,4.72 16.56,2.5 12.19,2.5C6.42,2.5 2,7.13 2,12.5C2,17.87 6.42,22.5 12.19,22.5C17.6,22.5 21.5,18.33 21.5,12.79C21.5,11.62 21.35,11.1 21.35,11.1Z"
            />
          </svg>
          Sign in with Google
        </Button>
      </div>
    </div>
  );
}
