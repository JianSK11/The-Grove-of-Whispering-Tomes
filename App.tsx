import React, { useState, useEffect } from 'react';
import { jwtDecode } from "jwt-decode";
import type {
  Book,
  User,
  Comment,
  Reaction,
  Rating,
  ReactionType,
  ReaderProfileData,
  Goal,
  LibraryItem,
  BookClub,
  BookClubMember,
  DiscussionPost
} from './types';

// Components
import Header from './components/Header.tsx';
import BookList from './components/BookList.tsx';
import FoxAssistant from './components/FoxAssistant.tsx';
import AuthorProfile from './components/AuthorProfile.tsx';
import ReaderProfile from './components/ReaderProfile.tsx';
import AboutAuthor from './components/AboutAuthor.tsx';
import BookClubHub from './components/BookClubHub.tsx';
import BookClubDetail from './components/BookClubDetail.tsx';


// Add this line to inform TypeScript about the global 'google' object from the GSI script
declare const google: any;

// Mock Data - In a real app, this would come from a database.
const mockBooks: Book[] = [
  {
    id: 'book-1',
    title: 'The Whispering Woods',
    author: 'Sakila Kumari',
    description: 'A young sprite must venture into the forbidden Whispering Woods to find a cure for her ailing queen, but the woods have secrets of their own.',
    price: 12.99,
    coverImageUrl: 'https://placehold.co/400x600/0d4740/a7f3d0?text=The+Whispering+Woods',
    pdfUrl: '#',
    payPalLink: 'https://paypal.me/example',
    category: 'fiction',
  },
  {
    id: 'book-2',
    title: 'Starlight Alchemy',
    author: 'Sakila Kumari',
    description: 'When the stars begin to fall from the sky, a clumsy apprentice alchemist discovers she holds the key to relighting them.',
    price: 14.99,
    coverImageUrl: 'https://placehold.co/400x600/1e3a8a/93c5fd?text=Starlight+Alchemy',
    pdfUrl: '#',
    payPalLink: 'https://paypal.me/example',
    category: 'fiction',
  },
  {
    id: 'book-3',
    title: 'A Guide to Forest Spirits',
    author: 'Sakila Kumari',
    description: 'An illustrated guide to the common and uncommon spirits, sprites, and magical creatures that inhabit the enchanted forests of the world.',
    price: 19.99,
    coverImageUrl: 'https://placehold.co/400x600/4d7c0f/a3e635?text=Forest+Spirits',
    pdfUrl: '#',
    payPalLink: 'https://paypal.me/example',
    category: 'non-fiction',
  },
];

const mockInteractions: Record<string, { comments: Comment[]; reactions: Reaction[]; ratings: Rating[] }> = {
  'book-1': { comments: [], reactions: [], ratings: [] },
  'book-2': { comments: [], reactions: [], ratings: [] },
  'book-3': { comments: [], reactions: [], ratings: [] },
};

const mockReaderProfiles: Record<string, ReaderProfileData> = {};

const mockBookClubs: Record<string, BookClub> = {};

// Helper to convert a file to a base64 data URL for persistent storage
const fileToBase64DataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// A mock function to simulate file upload and return a persistent URL
const mockFileUpload = async (file: File): Promise<string> => {
  return fileToBase64DataUrl(file);
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthor, setIsAuthor] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'library' | 'reader_profile' | 'book_club_hub' | 'book_club_detail'>('library');
  const [activeBookClubId, setActiveBookClubId] = useState<string | null>(null);

  // State for all user interactions, keyed by book ID
  const [bookInteractions, setBookInteractions] = useState<Record<string, { comments: Comment[]; reactions: Reaction[]; ratings: Rating[] }>>({});
  
  // State for all reader profiles, keyed by user email
  const [readerProfiles, setReaderProfiles] = useState<Record<string, ReaderProfileData>>({});
  
  // State for book clubs, keyed by book ID
  const [bookClubs, setBookClubs] = useState<Record<string, BookClub>>({});

  // The author's email - change this to your test email
  const AUTHOR_EMAIL = 'kumarisakila2@gmail.com';

  // Load data from localStorage on initial render
  useEffect(() => {
    const savedBooks = localStorage.getItem('books');
    const savedInteractions = localStorage.getItem('bookInteractions');
    const savedProfiles = localStorage.getItem('readerProfiles');
    const savedClubs = localStorage.getItem('bookClubs');

    const initialBooks = savedBooks ? JSON.parse(savedBooks) : mockBooks;
    setBooks(initialBooks);

    const initialInteractions = savedInteractions ? JSON.parse(savedInteractions) : mockInteractions;
    setBookInteractions(initialInteractions);

    const initialProfiles = savedProfiles ? JSON.parse(savedProfiles) : mockReaderProfiles;
    setReaderProfiles(initialProfiles);
    
    const initialClubs = savedClubs ? JSON.parse(savedClubs) : (
      initialBooks.reduce((acc: Record<string, BookClub>, book: Book) => {
        acc[book.id] = { bookId: book.id, members: [], discussionPosts: [] };
        return acc;
      }, {})
    );
    setBookClubs(initialClubs);

  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('bookInteractions', JSON.stringify(bookInteractions));
  }, [bookInteractions]);
  
  useEffect(() => {
    localStorage.setItem('readerProfiles', JSON.stringify(readerProfiles));
  }, [readerProfiles]);

  useEffect(() => {
    localStorage.setItem('bookClubs', JSON.stringify(bookClubs));
  }, [bookClubs]);


  const handleCredentialResponse = (response: any) => {
    try {
      const decoded: { name: string, email: string, picture: string } = jwtDecode(response.credential);
      
      const loggedInUser = {
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture,
      };
      setUser(loggedInUser);
      setIsAuthor(loggedInUser.email === AUTHOR_EMAIL);
      
      // Initialize a reader profile if one doesn't exist
      if (!readerProfiles[loggedInUser.email] && loggedInUser.email !== AUTHOR_EMAIL) {
        setReaderProfiles(prev => ({
          ...prev,
          [loggedInUser.email]: { library: [] }
        }));
      }

      // Hide the sign-in button after login
      const signInDiv = document.getElementById('signInDiv');
      if(signInDiv) {
        signInDiv.hidden = true;
      }
    } catch (error) {
      console.error("Error decoding JWT:", error);
    }
  };

  const handleSignOut = () => {
    setUser(null);
    setIsAuthor(false);
    setView('library'); // Reset view on sign out
    
    // Show the sign-in button again
    const signInDiv = document.getElementById('signInDiv');
    if(signInDiv) {
      signInDiv.hidden = false;
    }
  };

  useEffect(() => {
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    if (typeof google === 'undefined' || !clientId) {
      console.warn("Google Sign-In cannot be initialized: GSI script not loaded or client ID is missing.");
      return;
    }

    google.accounts.id.initialize({
      client_id: clientId,
      callback: handleCredentialResponse
    });
    
    const signInDiv = document.getElementById("signInDiv");
    if (signInDiv) {
        google.accounts.id.renderButton(
          signInDiv as HTMLElement,
          { theme: "outline", size: "large" }
        );
    }
    // google.accounts.id.prompt(); // Optional: show one-tap login prompt
  }, []);

  const handleAddBook = async (bookData: Omit<Book, 'id' | 'pdfUrl' | 'author'> & { pdfFile: File }) => {
    const pdfUrl = await mockFileUpload(bookData.pdfFile);
    const newBook: Book = {
      ...bookData,
      id: `book-${Date.now()}`,
      author: 'Sakila Kumari',
      pdfUrl: pdfUrl,
    };
    setBooks(prev => [...prev, newBook]);
    setBookInteractions(prev => ({ ...prev, [newBook.id]: { comments: [], reactions: [], ratings: [] }}));
    setBookClubs(prev => ({ ...prev, [newBook.id]: { bookId: newBook.id, members: [], discussionPosts: [] } }));
  };
  
  const handleAddComment = (bookId: string, text: string) => {
    if (!user) return;
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      user: user,
      text: text,
      timestamp: Date.now(),
    };
    setBookInteractions(prev => ({
      ...prev,
      [bookId]: {
        ...prev[bookId],
        comments: [...(prev[bookId]?.comments || []), newComment],
      },
    }));
  };

  const handleSetReaction = (bookId: string, type: ReactionType) => {
    if (!user) return;
    
    const currentReactions = bookInteractions[bookId]?.reactions || [];
    const existingReaction = currentReactions.find(r => r.userId === user.email);

    let newReactions: Reaction[];
    if (existingReaction) {
      // If clicking the same reaction, remove it (toggle off)
      if (existingReaction.type === type) {
        newReactions = currentReactions.filter(r => r.userId !== user.email);
      } else {
        // If clicking a different reaction, update it
        newReactions = currentReactions.map(r => r.userId === user.email ? { ...r, type } : r);
      }
    } else {
      // If no existing reaction, add a new one
      newReactions = [...currentReactions, { userId: user.email, type }];
    }
    
    setBookInteractions(prev => ({
      ...prev,
      [bookId]: { ...(prev[bookId] || { comments: [], ratings: [] }), reactions: newReactions },
    }));
  };

  const handleSetRating = (bookId: string, value: number) => {
    if (!user) return;
    const newRating: Rating = { userId: user.email, value };
    const otherRatings = (bookInteractions[bookId]?.ratings || []).filter(r => r.userId !== user.email);
    setBookInteractions(prev => ({
      ...prev,
      [bookId]: { ...(prev[bookId] || { comments: [], reactions: [] }), ratings: [...otherRatings, newRating] },
    }));
  };
  
  const isBookInLibrary = (bookId: string): boolean => {
    if (!user || isAuthor) return false;
    return readerProfiles[user.email]?.library.some(item => item.bookId === bookId) || false;
  };
  
  const handleAddToLibrary = (bookId: string) => {
    if (!user || isAuthor || isBookInLibrary(bookId)) return;
    
    const newItem: LibraryItem = { bookId, addedDate: Date.now() };
    const userProfile = readerProfiles[user.email];
    
    setReaderProfiles(prev => ({
      ...prev,
      [user.email]: {
        ...userProfile,
        library: [...userProfile.library, newItem]
      }
    }));
  };
  
  const handleUpdateProfilePicture = (newPictureUrl: string) => {
    if (!user) return;
    setUser({ ...user, picture: newPictureUrl });
    
    // Also update the profile to mark the achievement as completed
    const userProfile = readerProfiles[user.email];
    setReaderProfiles(prev => ({
      ...prev,
      [user.email]: {
        ...userProfile,
        generatedFanPhoto: true
      }
    }));
  };

  const handleVideoGenerated = () => {
    if (!user) return;

    // Update the profile to mark the achievement as completed
    const userProfile = readerProfiles[user.email];
    setReaderProfiles(prev => ({
      ...prev,
      [user.email]: {
        ...userProfile,
        generatedVideo: true
      }
    }));
  };
  
  const handleSetGoal = (goal: Goal | undefined) => {
    if (!user) return;
    
    const userProfile = readerProfiles[user.email];
     setReaderProfiles(prev => ({
      ...prev,
      [user.email]: {
        ...userProfile,
        goal: goal
      }
    }));
  };
  
  const handleJoinClub = (bookId: string) => {
    if (!user || isAuthor) return;
    const club = bookClubs[bookId];
    if (club.members.some(m => m.userId === user.email)) return; // Already a member

    const newMember: BookClubMember = {
      userId: user.email,
      name: user.name,
      picture: user.picture,
      joinedDate: Date.now()
    };
    
    setBookClubs(prev => ({
      ...prev,
      [bookId]: {
        ...club,
        members: [...club.members, newMember]
      }
    }));
  };

  const handleLeaveClub = (bookId: string) => {
    if (!user) return;
    const club = bookClubs[bookId];
    setBookClubs(prev => ({
      ...prev,
      [bookId]: {
        ...club,
        members: club.members.filter(m => m.userId !== user.email)
      }
    }));
  };

  const handleAddDiscussionPost = (bookId: string, title: string, content: string) => {
    if (!user) return;
    const club = bookClubs[bookId];
    const newPost: DiscussionPost = {
      id: `post-${Date.now()}`,
      user,
      title,
      content,
      timestamp: Date.now(),
      replies: [],
    };
    setBookClubs(prev => ({
      ...prev,
      [bookId]: {
        ...club,
        discussionPosts: [...club.discussionPosts, newPost]
      }
    }));
  };

  const handleAddDiscussionReply = (bookId: string, postId: string, text: string) => {
    if (!user) return;
    const club = bookClubs[bookId];
    const newReply: Comment = {
      id: `reply-${Date.now()}`,
      user,
      text,
      timestamp: Date.now(),
    };
    setBookClubs(prev => ({
      ...prev,
      [bookId]: {
        ...club,
        discussionPosts: club.discussionPosts.map(post => 
          post.id === postId ? { ...post, replies: [...post.replies, newReply] } : post
        )
      }
    }));
  };


  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const myBooks = user && readerProfiles[user.email] 
    ? books.filter(book => isBookInLibrary(book.id)) 
    : [];
  
  const renderView = () => {
    switch(view) {
      case 'reader_profile':
        if (user) {
          return <ReaderProfile
            user={user}
            myBooks={myBooks}
            allBooks={books}
            readerProfile={readerProfiles[user.email]}
            onBack={() => setView('library')}
            isAuthor={isAuthor}
            isBookInLibrary={isBookInLibrary}
            onAddToLibrary={handleAddToLibrary}
            bookInteractions={bookInteractions}
            onAddComment={handleAddComment}
            onSetReaction={handleSetReaction}
            onSetRating={handleSetRating}
            onUpdateProfilePicture={handleUpdateProfilePicture}
            onSetGoal={handleSetGoal}
            onVideoGenerated={handleVideoGenerated}
            onViewClub={(bookId) => { setActiveBookClubId(bookId); setView('book_club_detail'); }}
          />;
        }
        return null;

      case 'book_club_hub':
        return <BookClubHub 
          books={books}
          bookClubs={bookClubs}
          user={user}
          onViewClub={(bookId) => { setActiveBookClubId(bookId); setView('book_club_detail'); }}
          onBack={() => setView('library')}
        />;

      case 'book_club_detail':
        const club = activeBookClubId ? bookClubs[activeBookClubId] : null;
        const book = activeBookClubId ? books.find(b => b.id === activeBookClubId) : null;
        if (club && book && user) {
          return <BookClubDetail
            book={book}
            club={club}
            user={user}
            onBack={() => setView('book_club_hub')}
            onJoinClub={handleJoinClub}
            onLeaveClub={handleLeaveClub}
            onAddPost={handleAddDiscussionPost}
            onAddReply={handleAddDiscussionReply}
          />
        }
        return null;
      
      case 'library':
      default:
        return (
            <div className="space-y-12">
              <BookList
                books={filteredBooks}
                searchQuery={searchQuery}
                onSearchChange={(e) => setSearchQuery(e.target.value)}
                user={user}
                isAuthor={isAuthor}
                isBookInLibrary={isBookInLibrary}
                onAddToLibrary={handleAddToLibrary}
                bookInteractions={bookInteractions}
                onAddComment={handleAddComment}
                onSetReaction={handleSetReaction}
                onSetRating={handleSetRating}
                onViewClub={(bookId) => { setActiveBookClubId(bookId); setView('book_club_detail'); }}
              />
              <AboutAuthor />
            </div>
          );
    }
  }


  return (
    <div className="text-white min-h-screen font-sans bg-grove-pattern">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Header 
          user={user} 
          onSignOut={handleSignOut} 
          isAuthor={isAuthor} 
          onShowProfile={() => setView('reader_profile')}
          onShowBookClubs={() => setView('book_club_hub')}
        />
        <main className="pb-12">
          {isAuthor ? (
            <AuthorProfile 
              books={books}
              onAddBook={handleAddBook}
              bookInteractions={bookInteractions}
              readerProfiles={readerProfiles}
            />
          ) : renderView()}
        </main>
      </div>
      {!isAuthor && <FoxAssistant books={books} />}
    </div>
  );
};

export default App;