// "use client";

// import React, { useState, useEffect, createContext, useContext, useCallback } from 'react'; // Removed useRef as it's not used
// import Head from 'next/head';
// // Removed Image import as it's not used
// import { useUser } from '@clerk/nextjs';
// import toast, { Toaster } from 'react-hot-toast';

// // --- Types ---
// interface MoodEntry {
//   id: string;
//   date: string; // YYYY-MM-DD string
//   mood: 'Very Happy' | 'Happy' | 'Neutral' | 'Sad' | 'Very Sad'; // Consistent string values
//   feelings: string[];
//   reflection: string | null;
//   sleepHours: number;
//   userId: string; // Clerk user ID
// }

// interface AppUser {
//   id: string; // Clerk user ID
//   name: string;
//   avatarUrl: string | null;
// }

// interface MoodQuote {
//   mood: 'Very Happy' | 'Happy' | 'Neutral' | 'Sad' | 'Very Sad'; // Consistent string values
//   quote: string;
// }

// interface AppData {
//   moodEntries: MoodEntry[];
//   moodQuotes: MoodQuote[];
//   userSettings: AppUser;
// }

// // --- Static Data (moodQuotes remain client-side as they are static) ---
// const staticMoodQuotes: MoodQuote[] = [
//   { mood: 'Very Happy', quote: "When your heart is full, share your light with the world." },
//   { mood: 'Happy', quote: "The most important thing is to enjoy your life—to be happy—it's all that matters." },
//   { mood: 'Neutral', quote: "Peace begins with a smile." },
//   { mood: 'Sad', quote: "It's okay to not be okay." },
//   { mood: 'Very Sad', quote: "Even the darkest night will end and the sun will rise." },
// ];

// // --- Context for App Data ---
// interface AppContextType {
//   data: AppData;
//   updateMoodEntries: (newEntry: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => Promise<void>;
//   updateUserSettings: (settings: Partial<AppUser>) => Promise<void>;
//   refreshData: () => Promise<void>;
//   userId: string | null; // userId can be null if not logged in
// }

// const AppContext = createContext<AppContextType | undefined>(undefined);

// const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const { isLoaded, user } = useUser(); // Removed isSignedIn as it's not used
//   const userId = user?.id || null; // Clerk's user ID

//   const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
//   const [userSettings, setUserSettings] = useState<AppUser>({ id: '', name: 'Guest', avatarUrl: 'https://placehold.co/40x40/CCCCCC/FFFFFF?text=?' });
//   const [isLoadingData, setIsLoadingData] = useState(true);
//   const [error, setError] = useState<string | null>(null); // Removed error as it's not used

//   // Helper function to normalize mood strings (add space if missing)
//   const normalizeMoodString = (mood: string): MoodEntry['mood'] => {
//     // This function is crucial for handling old data formats
//     switch (mood) {
//       case 'VeryHappy': return 'Very Happy';
//       case 'VerySad': return 'Very Sad';
//       case 'Happy': return 'Happy';
//       case 'Neutral': return 'Neutral';
//       case 'Sad': return 'Sad';
//       default:
//         console.warn(`Unknown mood string encountered: "${mood}". Defaulting to "Neutral".`);
//         return 'Neutral'; // Default to Neutral if unknown
//     }
//   };

//   // Function to load data from local storage
//   const loadDataFromLocalStorage = useCallback((currentUserId: string | null) => {
//     if (!currentUserId) {
//       setMoodEntries([]);
//       setUserSettings({ id: '', name: 'Guest', avatarUrl: 'https://placehold.co/40x40/CCCCCC/FFFFFF?text=?' });
//       return;
//     }

//     try {
//       // Load mood entries
//       const storedMoodEntries = localStorage.getItem(`moodTracker_moodEntries_${currentUserId}`);
//       if (storedMoodEntries) {
//         const parsedEntries: MoodEntry[] = JSON.parse(storedMoodEntries);
//         // Transform and sort entries
//         const transformedEntries = parsedEntries.map(entry => ({
//           ...entry,
//           mood: normalizeMoodString(entry.mood), // Apply normalization here
//           date: new Date(entry.date).toISOString().split('T')[0] // Ensure date format consistency
//         }));
//         const sortedEntries = transformedEntries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
//         setMoodEntries(sortedEntries);
//       } else {
//         setMoodEntries([]);
//       }

//       // User settings are primarily derived from Clerk
//       setUserSettings({
//         id: currentUserId,
//         name: user?.fullName || user?.username || 'Signed-in User',
//         avatarUrl: user?.imageUrl || 'https://placehold.co/40x40/CCCCCC/FFFFFF?text=U'
//       });

//     } catch (e) {
//       console.error("Failed to load data from local storage:", e);
//       // Removed setError as it's not used
//       setMoodEntries([]); // Clear potentially corrupted data
//     }
//   }, [user]); // Depend on 'user' to update userSettings when Clerk user changes

//   // Function to save data to local storage
//   const saveDataToLocalStorage = useCallback((currentUserId: string, entries: MoodEntry[]) => {
//     if (currentUserId) {
//       try {
//         localStorage.setItem(`moodTracker_moodEntries_${currentUserId}`, JSON.stringify(entries));
//       } catch (e) {
//         console.error("Failed to save data to local storage:", e);
//         toast.error("Failed to save data locally. Your browser storage might be full.");
//       }
//     }
//   }, []);

//   // Effect to load data when Clerk state or userId changes
//   useEffect(() => {
//     if (isLoaded) {
//       setIsLoadingData(true);
//       loadDataFromLocalStorage(userId);
//       setIsLoadingData(false);
//     }
//   }, [isLoaded, userId, loadDataFromLocalStorage]);


//   // Update mood entries (updates local state AND local storage)
//   const updateMoodEntries = async (newEntryData: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => {
//     if (!userId) {
//       toast.error("You must be signed in to log your mood.");
//       throw new Error("User not authenticated.");
//     }

//     setIsLoadingData(true);
//     try {
//       const today = new Date().toISOString().split('T')[0];
//       // Check for existing entry for today in current state
//       const existingEntry = moodEntries.find(entry => entry.date === today);

//       if (existingEntry) {
//         toast.error("Mood already logged for today! You can only log once per day.");
//         throw new Error("Mood already logged for today.");
//       }

//       const newEntry: MoodEntry = {
//         ...newEntryData,
//         id: crypto.randomUUID(), // Generate a unique ID for in-memory entry
//         date: today,
//         userId: userId, // Assign current user ID
//       };

//       const updatedEntries = [...moodEntries, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
//       setMoodEntries(updatedEntries); // Update local state
//       saveDataToLocalStorage(userId, updatedEntries); // Persist to local storage
//       toast.success("Mood logged successfully!");

//     } catch (err: unknown) { // Changed 'any' to 'unknown'
//       if (err instanceof Error) {
//         console.error("Error saving mood entry:", err);
//         // Specific error message for "Mood already logged" is handled above with toast.error
//         // For other errors, a generic error toast
//         if (!err.message.includes("Mood already logged")) {
//           toast.error(`Error saving mood: ${err.message}`);
//         }
//       } else {
//         console.error("An unexpected error occurred while saving mood entry:", err);
//         toast.error("An unexpected error occurred while saving mood.");
//       }
//       throw err;
//     } finally {
//       setIsLoadingData(false);
//     }
//   };

//   // Update user settings (only affects local state, as Clerk handles its own profile)
//   const updateUserSettings = async (settings: Partial<AppUser>) => {
//     if (!userId) {
//       toast.error("You must be signed in to update settings.");
//       throw new Error("User not authenticated.");
//     }

//     setIsLoadingData(true);
//     try {
//       setUserSettings(prev => ({ ...prev, ...settings }));
//       toast.success("User settings updated locally.");
//     } catch (err: unknown) { // Changed 'any' to 'unknown'
//       if (err instanceof Error) {
//         console.error("Error updating user settings:", err);
//         toast.error(`Error updating settings: ${err.message}`);
//       } else {
//         console.error("An unexpected error occurred while updating user settings:", err);
//         toast.error("An unexpected error occurred while updating settings.");
//       }
//       throw err;
//     } finally {
//       setIsLoadingData(false);
//     }
//   };

//   const appData: AppData = {
//     moodEntries: moodEntries,
//     moodQuotes: staticMoodQuotes,
//     userSettings: userSettings,
//   };

//   // Full-page loading spinner
//   if (!isLoaded || isLoadingData) {
//     return (
//       <div className="fixed inset-0 flex items-center justify-center bg-[#F5F7FF] z-[9999]">
//         <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
//       </div>
//     );
//   }

//   // Removed error handling block since the `error` state is no longer being set for corruption,
//   // and direct `toast.error` calls are used for other issues.
//   // If you reintroduce specific full-page error states, this block might be needed again.

//   return (
//     <AppContext.Provider value={{ data: appData, updateMoodEntries, updateUserSettings, refreshData: async () => loadDataFromLocalStorage(userId), userId }}>
//       {children}
//     </AppContext.Provider>
//   );
// };

// const useAppContext = () => {
//   const context = useContext(AppContext);
//   if (!context) {
//     throw new Error('useAppContext must be used within an AppProvider');
//   }
//   return context;
// };

// // --- Components ---

// // Layout Component (Re-introduced for app-specific header elements)
// const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   return (
//     <div className="min-h-screen bg-[#F5F7FF] font-inter">
//       {/* Head component is fine here if you have specific meta tags, otherwise remove */}
//       <Head>
//         <title>Mood Tracker</title>
//         <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
//       </Head>
//       <main className="px-4 py-8 max-w-screen-xl mx-auto">
//         {children}
//       </main>
//     </div>
//   );
// };

// // Mood Logging Modal Component
// interface MoodLoggingModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSave: (entry: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => Promise<void>;
// }

// const MoodLoggingModal: React.FC<MoodLoggingModalProps> = ({ isOpen, onClose, onSave }) => {
//   const [step, setStep] = useState(1);
//   const [mood, setMood] = useState<MoodEntry['mood'] | null>(null);
//   const [feelings, setFeelings] = useState<string[]>([]);
//   const [reflection, setReflection] = useState('');
//   const [sleepHours, setSleepHours] = useState<number | ''>('');
//   const [isSaving, setIsSaving] = useState(false);

//   const moodOptions: { label: MoodEntry['mood']; emoji: string }[] = [
//     { label: 'Very Happy', emoji: '😀' },
//     { label: 'Happy', emoji: '😊' },
//     { label: 'Neutral', emoji: '😐' },
//     { label: 'Sad', emoji: '😞' },
//     { label: 'Very Sad', emoji: '😭' },
//   ];

//   const sleepOptions = [
//     { label: '0-2 hours', value: 1 },
//     { label: '3-4 hours', value: 3.5 },
//     { label: '5-6 hours', value: 5.5 },
//     { label: '7-8 hours', value: 7.5 },
//     { label: '9+ hours', value: 9.5 },
//   ];

//   const handleSave = async () => {
//     if (mood && sleepHours !== '') {
//       setIsSaving(true);
//       try {
//         await onSave({
//           mood: mood!,
//           feelings,
//           reflection,
//           sleepHours: Number(sleepHours),
//         });
//         // Reset form and close modal only on success
//         setStep(1);
//         setMood(null);
//         setFeelings([]);
//         setReflection('');
//         setSleepHours('');
//         onClose();
//       } catch (error) {
//         // Error already handled by onSave (via toast in AppProvider)
//       } finally {
//         setIsSaving(false);
//       }
//     }
//   };

//   const handleNext = () => {
//     if (step === 1 && mood) {
//       setStep(2);
//     } else if (step === 2) {
//       setStep(3);
//     } else if (step === 3 && sleepHours !== '') {
//       handleSave(); // Call the async save handler here
//     }
//   };

//   const handleFeelingToggle = (feeling: string) => {
//     setFeelings(prev =>
//       prev.includes(feeling) ? prev.filter(f => f !== feeling) : [...prev, feeling]
//     );
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
//       <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
//         <div className="flex justify-between items-center mb-4">
//           <h2 className="text-xl font-semibold text-gray-800">Log your mood</h2>
//           <button onClick={onClose} className="text-gray-500 cursor-pointer hover:text-gray-700">
//             &times;
//           </button>
//         </div>

//         {step === 1 && (
//           <div>
//             <p className="text-lg font-medium mb-4 text-gray-700">How was your mood today?</p>
//             <div className="space-y-3">
//               {moodOptions.map(option => (
//                 <label
//                   key={option.label}
//                   className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all duration-200
//                     ${mood === option.label ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
//                 >
//                   <div className="flex items-center">
//                     <input
//                       type="radio"
//                       name="mood"
//                       value={option.label}
//                       checked={mood === option.label}
//                       onChange={() => setMood(option.label)}
//                       className="form-radio h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
//                     />
//                     <span className="ml-3 text-gray-800 font-medium">{option.label}</span>
//                   </div>
//                   <span className="text-2xl">{option.emoji}</span>
//                 </label>
//               ))}
//             </div>
//             <button
//               onClick={handleNext}
//               disabled={!mood || isSaving}
//               className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors duration-200
//                 ${mood && !isSaving ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-300 text-gray-200 cursor-not-allowed'}`}
//             >
//               {isSaving ? 'Saving...' : 'Continue'}
//             </button>
//           </div>
//         )}

//         {step === 2 && (
//           <div>
//             <p className="text-lg font-medium mb-4 text-gray-700">What feelings are you experiencing?</p>
//             <div className="flex flex-wrap gap-2">
//               {['Happy', 'Sad', 'Anxious', 'Relaxed', 'Stressed', 'Excited', 'Tired', 'Energetic', 'Grateful', 'Frustrated'].map(
//                 (feeling) => (
//                   <button
//                     key={feeling}
//                     onClick={() => handleFeelingToggle(feeling)}
//                     className={`px-4 py-2 rounded-full border transition-colors duration-200
//                       ${feelings.includes(feeling)
//                         ? 'bg-blue-500 text-white border-blue-500'
//                         : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-blue-100 hover:border-blue-400'
//                       }`}
//                   >
//                     {feeling}
//                   </button>
//                 )
//               )}
//             </div>
//             <p className="text-lg font-medium mt-6 mb-4 text-gray-700">Any reflections?</p>
//             <textarea
//               className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 resize-y"
//               rows={4}
//               placeholder="Write down your thoughts..."
//               value={reflection}
//               onChange={(e) => setReflection(e.target.value)}
//             ></textarea>
//             <button
//               onClick={handleNext}
//               disabled={isSaving}
//               className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors duration-200
//                 ${!isSaving ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-300 text-gray-200 cursor-not-allowed'}`}
//             >
//               {isSaving ? 'Saving...' : 'Continue'}
//             </button>
//           </div>
//         )}

//         {step === 3 && (
//           <div>
//             <p className="text-lg font-medium mb-4 text-gray-700">How many hours did you sleep?</p>
//             <div className="space-y-3">
//               {sleepOptions.map(option => (
//                 <label
//                   key={option.label}
//                   className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200
//                     ${sleepHours === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
//                 >
//                   <input
//                     type="radio"
//                     name="sleep"
//                     value={option.value}
//                     checked={sleepHours === option.value}
//                     onChange={() => setSleepHours(option.value)}
//                     className="form-radio h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
//                   />
//                   <span className="ml-3 text-gray-800 font-medium">{option.label}</span>
//                 </label>
//               ))}
//             </div>
//             <button
//               onClick={handleNext}
//               disabled={sleepHours === '' || isSaving}
//               className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors duration-200
//                 ${sleepHours !== '' && !isSaving ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-300 text-gray-200 cursor-not-allowed'}`}
//             >
//               {isSaving ? 'Saving...' : 'Save Log'}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// // Average Stats Card Component
// interface AverageStatsCardProps {
//   title: string;
//   value: React.ReactNode;
//   comparison: React.ReactNode;
//   icon: React.ReactNode;
//   bgColor: string;
//   // Removed textColor and comparisonTextColor as they are not used in the component's props destructuring
// }

// const AverageStatsCard: React.FC<AverageStatsCardProps> = ({ title, value, comparison, icon, bgColor }) => (
//   <div className={`p-4 rounded-xl shadow-sm flex flex-col justify-between h-36 ${bgColor}`}>
//     <p className="text-sm font-medium text-gray-700">{title}</p>
//     <div className="flex items-center space-x-2 mt-3">
//       {icon}
//       {value}
//     </div>
//     <div className='mt-3'>
//       {comparison}
//     </div>
//   </div>
// );

// // Mood and Sleep Trends Chart Component
// interface MoodSleepTrendsChartProps {
//   entries: MoodEntry[];
// }

// const MoodSleepTrendsChart: React.FC<MoodSleepTrendsChartProps> = ({ entries }) => {
//   // Removed chartEntries as it's not used

//   const getSleepHoursColor = (hours: number) => {
//     if (hours >= 9) return 'bg-[#FFC107]';
//     if (hours >= 7) return 'bg-[#8BC34A]';
//     if (hours >= 5) return 'bg-[#64B5F6]';
//     if (hours >= 3) return 'bg-[#E57373]';
//     return 'bg-[#9575CD]';
//   };

//   const getSleepHoursHeight = (hours: number): number => {
//     if (hours >= 9) return 160;
//     if (hours >= 7) return 128;
//     if (hours >= 5) return 96;
//     if (hours >= 3) return 64;
//     return 32;
//   };

//   const getMoodEmoji = (mood: MoodEntry['mood']) => {
//     switch (mood) {
//       case 'Very Happy': return '😀';
//       case 'Happy': return '😊';
//       case 'Neutral': return '😐';
//       case 'Sad': return '😞';
//       case 'Very Sad': return '😭';
//       default: return '❓';
//     }
//   };

//   const yAxisLabels = [
//     { label: '9+ hours', height: 160 },
//     { label: '7-8 hours', height: 128 },
//     { label: '5-6 hours', height: 96 },
//     { label: '3-4 hours', height: 64 },
//     { label: '0-2 hours', height: 32 },
//   ];

//   const yAxisLabelWidth = 70;

//   return (
//     <div className="bg-white p-6 rounded-xl shadow-sm">
//       <h3 className="text-xl font-semibold mb-4 text-gray-800">Mood and sleep trends</h3>

//       <div className="relative flex h-[200px] items-end pb-4">
//         <div className="absolute left-0 top-0 h-full w-full">
//           {yAxisLabels.map((item) => (
//             <React.Fragment key={item.label}>
//               <div
//                 className="absolute border-b border-gray-200"
//                 style={{
//                   bottom: `${item.height}px`,
//                   left: `${yAxisLabelWidth}px`,
//                   right: '0px',
//                   width: `calc(100% - ${yAxisLabelWidth}px)`
//                 }}
//               ></div>
//               <span
//                 className="absolute text-xs text-gray-500 whitespace-nowrap"
//                 style={{ bottom: `${item.height}px`, right: `calc(100% - ${yAxisLabelWidth - 8}px)`, transform: 'translateY(50%)' }}
//               >
//                 {item.label}
//               </span>
//             </React.Fragment>
//           ))}
//         </div>

//         <div className="flex items-end h-full flex-grow pl-[70px] overflow-x-auto">
//           {entries.map((entry) => (
//             <div key={entry.id} className="flex flex-col items-center mx-2 group relative h-full justify-end flex-shrink-0 w-10">
//               <div className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10">
//                 <p>{new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
//                 <p>Mood: {entry.mood} {getMoodEmoji(entry.mood)}</p>
//                 <p>Sleep: {entry.sleepHours} hours</p>
//               </div>
//               <div
//                 className={`w-10 rounded-full relative flex items-center justify-center transition-all duration-300 ${getSleepHoursColor(entry.sleepHours)}`}
//                 style={{ height: `${getSleepHoursHeight(entry.sleepHours)}px` }}
//               >
//                 <span className="text-3xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">{getMoodEmoji(entry.mood)}</span>
//               </div>
//               <span className="mt-2 text-xs text-gray-500 text-center leading-tight">
//                 {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).replace(' ', '\n')}
//               </span>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// // Main Home Page Component
// const HomePage: React.FC = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const { data, updateMoodEntries, userId } = useAppContext();

//   // Ensure today's date is consistently YYYY-MM-DD for comparison
//   const today = new Date().toISOString().split('T')[0];
//   const todayEntry = data.moodEntries.find(entry => entry.date === today);

//   const handleSaveMood = async (newEntryData: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => {
//     await updateMoodEntries(newEntryData);
//   };

//   // Calculate average mood and sleep for the last 5 check-ins
//   const lastFiveEntries = data.moodEntries.slice(-5);
//   const previousFiveEntries = data.moodEntries.slice(-10, -5);

//   const calculateAverageMood = (entries: MoodEntry[]) => {
//     if (entries.length === 0) return 'N/A';
//     // CORRECTED moodMap values: Higher score for happier moods
//     const moodMap = {
//       'Very Happy': 5,
//       'Happy': 4,
//       'Neutral': 3,
//       'Sad': 2,
//       'Very Sad': 1,
//     };
//     const sumMood = entries.reduce((sum, entry) => sum + moodMap[entry.mood], 0);
//     const avgMoodScore = sumMood / entries.length;

//     // Mapping average score back to mood string
//     if (avgMoodScore >= 4.5) return 'Very Happy';
//     if (avgMoodScore >= 3.5) return 'Happy';
//     if (avgMoodScore >= 2.5) return 'Neutral';
//     if (avgMoodScore >= 1.5) return 'Sad';
//     return 'Very Sad';
//   };

//   const calculateAverageSleep = (entries: MoodEntry[]) => {
//     if (entries.length === 0) return 'N/A';
//     const sumSleep = entries.reduce((sum, entry) => sum + entry.sleepHours, 0);
//     const avgSleep = sumSleep / entries.length;

//     if (avgSleep >= 9) return '9+ Hours';
//     if (avgSleep >= 7) return '7-8 Hours';
//     if (avgSleep >= 5) return '5-6 Hours';
//     if (avgSleep >= 3) return '3-4 Hours';
//     return '0-2 Hours';
//   };

//   const currentAvgMood = calculateAverageMood(lastFiveEntries);
//   const prevAvgMood = calculateAverageMood(previousFiveEntries); // Removed prevAvgMood as it's not used
//   const currentAvgSleep = calculateAverageSleep(lastFiveEntries);
//   const prevAvgSleep = calculateAverageSleep(previousFiveEntries); // Removed prevAvgSleep as it's not used

//   const getMoodComparison = () => {
//     if (lastFiveEntries.length === 0 || previousFiveEntries.length === 0) return 'No comparison data';
//     // CORRECTED moodMap for comparison as well
//     const moodMap = {
//       'Very Happy': 5,
//       'Happy': 4,
//       'Neutral': 3,
//       'Sad': 2,
//       'Very Sad': 1,
//     };
//     const currentMoodScore = lastFiveEntries.reduce((sum, entry) => sum + moodMap[entry.mood], 0) / lastFiveEntries.length;
//     const prevMoodScore = previousFiveEntries.reduce((sum, entry) => sum + moodMap[entry.mood], 0) / previousFiveEntries.length;

//     if (currentMoodScore > prevMoodScore) return 'Increase from the previous 5 check-ins';
//     if (currentMoodScore < prevMoodScore) return 'Decrease from the previous 5 check-ins';
//     return 'Same as the previous 5 check-ins';
//   };

//   const getSleepComparison = () => {
//     if (lastFiveEntries.length === 0 || previousFiveEntries.length === 0) return 'No comparison data';
//     const currentSleepAvg = lastFiveEntries.reduce((sum, entry) => sum + entry.sleepHours, 0) / lastFiveEntries.length;
//     const prevSleepAvg = previousFiveEntries.reduce((sum, entry) => sum + entry.sleepHours, 0) / previousFiveEntries.length;

//     if (currentSleepAvg > prevSleepAvg) return 'Increase from the previous 5 check-ins';
//     if (currentSleepAvg < prevSleepAvg) return 'Decrease from the previous 5 check-ins';
//     return 'Same as the previous 5 check-ins';
//   };

//   const getMoodEmojiForAverage = (mood: string) => {
//     switch (mood) {
//       case 'Very Happy': return '😀';
//       case 'Happy': return '😊';
//       case 'Neutral': return '😐';
//       case 'Sad': return '😞';
//       case 'Very Sad': return '😭';
//       default: return '❓';
//     }
//   };

//   const todayMoodEmoji = todayEntry ? getMoodEmojiForAverage(todayEntry.mood) : '❓';
//   const todayMoodQuote = todayEntry
//     ? staticMoodQuotes.find(q => q.mood === todayEntry.mood)?.quote
//     : "Log your mood to see a quote!";

//   return (
//     <Layout>
//       <Toaster position="top-center" reverseOrder={false} /> {/* Toast notifications */}
//       <div className="text-center mb-10">
//         <h1 className="text-xl md:text-2xl font-medium text-gray-700 mb-2">Hello, {data.userSettings.name}!</h1>
//         <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2">How are you feeling today?</h2>
//         <p className="text-gray-500 mb-6">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>

//         {/* Conditional "Log today's mood" button */}
//         {userId ? (
//           <button
//             onClick={() => setIsModalOpen(true)}
//             className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-colors duration-200 cursor-pointer"
//           >
//             Log today&apos;s mood
//           </button>
//         ) : (
//           <button
//             disabled
//             className="bg-blue-300 text-gray-200 px-6 py-3 rounded-lg font-semibold shadow-md cursor-not-allowed"
//           >
//             Sign in to Log Mood
//           </button>
//         )}
//       </div>

//       {/* Conditionally render main content based on sign-in status and data availability */}
//       {userId ? (
//         data.moodEntries.length > 0 ? (
//           <>
//             {todayEntry && (
//               <div className="space-y-4 mb-8">
//                 {/* I'm feeling card */}
//                 <div className="bg-white p-6 rounded-xl shadow-sm">
//                   <p className="text-sm font-medium text-gray-700 mb-2">I&apos;m feeling</p>
//                   <div className="flex items-center justify-between mb-4">
//                     <span className="text-3xl font-bold text-gray-900">{todayEntry.mood}</span>
//                     <span className="text-5xl">{todayMoodEmoji}</span>
//                   </div>
//                   <div className="flex items-start space-x-2 text-gray-600 text-sm italic">
//                     <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                       <path d="M10 13H8V11H10V13ZM16 13H14V11H16V13ZM12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20ZM12 6C9.79 6 8 7.79 8 10V11H6V10C6 7.79 7.79 6 10 6H12C14.21 6 16 7.79 16 10V11H14V10C14 7.79 12.21 6 10 6Z"/>
//                     </svg>
//                     <p className="text-base text-gray-700">&quot;{todayMoodQuote}&quot;</p>
//                   </div>
//                 </div>

//                 {/* Sleep card */}
//                 <div className="bg-white p-6 rounded-xl shadow-sm">
//                   <p className="text-sm font-medium text-gray-700 mb-2">💤 Sleep</p>
//                   <p className="text-3xl font-bold text-gray-900">{todayEntry.sleepHours}+ hours</p>
//                 </div>

//                 {/* Reflection of the day card */}
//                 <div className="bg-white p-6 rounded-xl shadow-sm">
//                   <p className="text-sm font-medium text-gray-700 mb-2">⭐ Reflection of the day</p>
//                   <p className="text-gray-800 mb-3">{todayEntry.reflection}</p>
//                   <div className="flex flex-wrap gap-2">
//                     {(Array.isArray(todayEntry.feelings) ? todayEntry.feelings : []).map(feeling => (
//                       <span key={feeling} className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
//                         #{feeling}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}

//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
//               <div className="lg:col-span-1 space-y-8">
//                 {/* Average Mood Card */}
//                 <div className="bg-white p-6 rounded-xl shadow-sm">
//                   <h1 className='font-semibold text-lg'>Average Mood <span className='text-sm font-normal text-gray-700'>(Last 5 check-ins)</span></h1>
//                   <AverageStatsCard
//                     title=""
//                     value={<span className="text-2xl font-bold text-gray-900">{currentAvgMood}</span>}
//                     comparison={<p className="text-sm text-gray-600 flex items-center mb-[30px]">
//                       <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
//                       </svg>
//                       {getMoodComparison()}
//                     </p>}
//                     icon={<span className="text-2xl">{getMoodEmojiForAverage(currentAvgMood)}</span>}
//                     bgColor="bg-[#D6E6FF]"
//                   />
//                 </div>

//                 {/* Average Sleep Card */}
//                 <div className="bg-white p-6 rounded-xl shadow-sm">
//                   <h1 className='font-semibold text-lg '>Average Sleep <span className='text-sm font-normal text-gray-700'>(Last 5 check-ins)</span></h1>
//                   <AverageStatsCard
//                     title=""
//                     value={<span className="text-2xl font-bold text-white">{currentAvgSleep}</span>}
//                     comparison={<p className="text-sm text-white flex items-center mb-[30px]">
//                       <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
//                       </svg>
//                       {getSleepComparison()}
//                     </p>}
//                     icon={<span className="text-2xl">💤</span>}
//                     bgColor="bg-[#4A67FF]"
//                     // Removed textColor and comparisonTextColor props as they are not needed after updating AverageStatsCard
//                   />
//                 </div>
//               </div>
//               <div className="lg:col-span-2">
//                 <MoodSleepTrendsChart entries={data.moodEntries} />
//               </div>
//             </div>
//           </>
//         ) : (
//           <div className="text-center py-10 bg-white p-6 rounded-xl shadow-sm">
//             <p className="text-lg text-gray-600 mb-4">No mood data logged yet.</p>
//             <p className="text-md text-gray-500">Log your first mood to see your insights and trends here!</p>
//           </div>
//         )
//       ) : (
//         <div className="text-center py-10">
//           <p className="text-lg text-gray-600">Please sign in to view your mood history and trends.</p>
//           <p className="text-md text-gray-500 mt-2">Use the "Sign In" or "Sign Up" buttons in the header.</p>
//         </div>
//       )}

//       <MoodLoggingModal
//         isOpen={isModalOpen}
//         onClose={() => setIsModalOpen(false)}
//         onSave={handleSaveMood}
//       />
//     </Layout>
//   );
// };

// // Next.js Page Export
// const Page: React.FC = () => {
//   return (
//     <AppProvider>
//       <HomePage />
//     </AppProvider>
//   );
// };

// export default Page;
// all.zip/all/page.tsx
"use client";

import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import Head from 'next/head';
import { useUser } from '@clerk/nextjs';
import toast, { Toaster } from 'react-hot-toast';

// --- Types ---
interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD string
  mood: 'Very Happy' | 'Happy' | 'Neutral' | 'Sad' | 'Very Sad'; // Consistent string values
  feelings: string[];
  reflection: string | null;
  sleepHours: number;
  userId: string; // Clerk user ID
}

interface AppUser {
  id: string; // Clerk user ID
  name: string;
  avatarUrl: string | null;
}

interface MoodQuote {
  mood: 'Very Happy' | 'Happy' | 'Neutral' | 'Sad' | 'Very Sad'; // Consistent string values
  quote: string;
}

interface AppData {
  moodEntries: MoodEntry[];
  moodQuotes: MoodQuote[];
  userSettings: AppUser;
}

// --- Static Data (moodQuotes remain client-side as they are static) ---
const staticMoodQuotes: MoodQuote[] = [
  { mood: 'Very Happy', quote: "When your heart is full, share your light with the world." },
  { mood: 'Happy', quote: "The most important thing is to enjoy your life—to be happy—it's all that matters." },
  { mood: 'Neutral', quote: "Peace begins with a smile." },
  { mood: 'Sad', quote: "It's okay to not be okay." },
  { mood: 'Very Sad', quote: "Even the darkest night will end and the sun will rise." },
];

// --- Context for App Data ---
interface AppContextType {
  data: AppData;
  updateMoodEntries: (newEntry: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => Promise<void>;
  updateUserSettings: (settings: Partial<AppUser>) => Promise<void>;
  refreshData: () => Promise<void>;
  userId: string | null; // userId can be null if not logged in
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoaded, user } = useUser();
  const userId = user?.id || null; // Clerk's user ID

  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [userSettings, setUserSettings] = useState<AppUser>({ id: '', name: 'Guest', avatarUrl: 'https://placehold.co/40x40/CCCCCC/FFFFFF?text=?' });
  const [isLoadingData, setIsLoadingData] = useState(true);
  // Removed error and setError as they were unused after previous fixes
  // const [error, setError] = useState<string | null>(null); // Removed error as it's not used

  // Helper function to normalize mood strings (add space if missing)
  const normalizeMoodString = (mood: string): MoodEntry['mood'] => {
    // This function is crucial for handling old data formats
    switch (mood) {
      case 'VeryHappy': return 'Very Happy';
      case 'VerySad': return 'Very Sad';
      case 'Happy': return 'Happy';
      case 'Neutral': return 'Neutral';
      case 'Sad': return 'Sad';
      default:
        console.warn(`Unknown mood string encountered: "${mood}". Defaulting to "Neutral".`);
        return 'Neutral'; // Default to Neutral if unknown
    }
  };

  // Function to load data from local storage
  const loadDataFromLocalStorage = useCallback((currentUserId: string | null) => {
    if (!currentUserId) {
      setMoodEntries([]);
      setUserSettings({ id: '', name: 'Guest', avatarUrl: 'https://placehold.co/40x40/CCCCCC/FFFFFF?text=?' });
      return;
    }

    try {
      // Load mood entries
      const storedMoodEntries = localStorage.getItem(`moodTracker_moodEntries_${currentUserId}`);
      if (storedMoodEntries) {
        const parsedEntries: MoodEntry[] = JSON.parse(storedMoodEntries);
        // Transform and sort entries
        const transformedEntries = parsedEntries.map(entry => ({
          ...entry,
          mood: normalizeMoodString(entry.mood), // Apply normalization here
          date: new Date(entry.date).toISOString().split('T')[0] // Ensure date format consistency
        }));
        const sortedEntries = transformedEntries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setMoodEntries(sortedEntries);
      } else {
        setMoodEntries([]);
      }

      // User settings are primarily derived from Clerk
      setUserSettings({
        id: currentUserId,
        name: user?.fullName || user?.username || 'Signed-in User',
        avatarUrl: user?.imageUrl || 'https://placehold.co/40x40/CCCCCC/FFFFFF?text=U'
      });

    } catch (e) {
      console.error("Failed to load data from local storage:", e);
      // Removed setError as it's not used
      setMoodEntries([]); // Clear potentially corrupted data
    }
  }, [user]); // Depend on 'user' to update userSettings when Clerk user changes

  // Function to save data to local storage
  const saveDataToLocalStorage = useCallback((currentUserId: string, entries: MoodEntry[]) => {
    if (currentUserId) {
      try {
        localStorage.setItem(`moodTracker_moodEntries_${currentUserId}`, JSON.stringify(entries));
      } catch (e) {
        console.error("Failed to save data to local storage:", e);
        toast.error("Failed to save data locally. Your browser storage might be full.");
      }
    }
  }, []);

  // Effect to load data when Clerk state or userId changes
  useEffect(() => {
    if (isLoaded) {
      setIsLoadingData(true);
      loadDataFromLocalStorage(userId);
      setIsLoadingData(false);
    }
  }, [isLoaded, userId, loadDataFromLocalStorage]);


  // Update mood entries (updates local state AND local storage)
  const updateMoodEntries = async (newEntryData: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => {
    if (!userId) {
      toast.error("You must be signed in to log your mood.");
      throw new Error("User not authenticated.");
    }

    setIsLoadingData(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      // Check for existing entry for today in current state
      const existingEntry = moodEntries.find(entry => entry.date === today);

      if (existingEntry) {
        toast.error("Mood already logged for today! You can only log once per day.");
        throw new Error("Mood already logged for today.");
      }

      const newEntry: MoodEntry = {
        ...newEntryData,
        id: crypto.randomUUID(), // Generate a unique ID for in-memory entry
        date: today,
        userId: userId, // Assign current user ID
      };

      const updatedEntries = [...moodEntries, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setMoodEntries(updatedEntries); // Update local state
      saveDataToLocalStorage(userId, updatedEntries); // Persist to local storage
      toast.success("Mood logged successfully!");

    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error("Error saving mood entry:", err);
        // Specific error message for "Mood already logged" is handled above with toast.error
        // For other errors, a generic error toast
        if (!err.message.includes("Mood already logged")) {
          toast.error(`Error saving mood: ${err.message}`);
        }
      } else {
        console.error("An unexpected error occurred while saving mood entry:", err);
        toast.error("An unexpected error occurred while saving mood.");
      }
      throw err;
    } finally {
      setIsLoadingData(false);
    }
  };

  // Update user settings (only affects local state, as Clerk handles its own profile)
  const updateUserSettings = async (settings: Partial<AppUser>) => {
    if (!userId) {
      toast.error("You must be signed in to update settings.");
      throw new Error("User not authenticated.");
    }

    setIsLoadingData(true);
    try {
      setUserSettings(prev => ({ ...prev, ...settings }));
      toast.success("User settings updated locally.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error("Error updating user settings:", err);
        toast.error(`Error updating settings: ${err.message}`);
      } else {
        console.error("An unexpected error occurred while updating user settings:", err);
        toast.error("An unexpected error occurred while updating settings.");
      }
      throw err;
    } finally {
      setIsLoadingData(false);
    }
  };

  const appData: AppData = {
    moodEntries: moodEntries,
    moodQuotes: staticMoodQuotes,
    userSettings: userSettings,
  };

  // Full-page loading spinner
  if (!isLoaded || isLoadingData) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F5F7FF] z-[9999]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  // Removed error handling block since the `error` state is no longer being set for corruption,
  // and direct `toast.error` calls are used for other issues.
  // If you reintroduce specific full-page error states, this block might be needed again.

  return (
    <AppContext.Provider value={{ data: appData, updateMoodEntries, updateUserSettings, refreshData: async () => loadDataFromLocalStorage(userId), userId }}>
      {children}
    </AppContext.Provider>
  );
};

const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// --- Components ---

// Layout Component (Re-introduced for app-specific header elements)
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#F5F7FF] font-inter">
      {/* Head component is fine here if you have specific meta tags, otherwise remove */}
      <Head>
        <title>Mood Tracker</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </Head>
      <main className="px-4 py-8 max-w-screen-xl mx-auto">
        {children}
      </main>
    </div>
  );
};

// Mood Logging Modal Component
interface MoodLoggingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => Promise<void>;
}

const MoodLoggingModal: React.FC<MoodLoggingModalProps> = ({ isOpen, onClose, onSave }) => {
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState<MoodEntry['mood'] | null>(null);
  const [feelings, setFeelings] = useState<string[]>([]);
  const [reflection, setReflection] = useState('');
  const [sleepHours, setSleepHours] = useState<number | ''>('');
  const [isSaving, setIsSaving] = useState(false);

  const moodOptions: { label: MoodEntry['mood']; emoji: string }[] = [
    { label: 'Very Happy', emoji: '😀' },
    { label: 'Happy', emoji: '😊' },
    { label: 'Neutral', emoji: '😐' },
    { label: 'Sad', emoji: '😞' },
    { label: 'Very Sad', emoji: '😭' },
  ];

  const sleepOptions = [
    { label: '0-2 hours', value: 1 },
    { label: '3-4 hours', value: 3.5 },
    { label: '5-6 hours', value: 5.5 },
    { label: '7-8 hours', value: 7.5 },
    { label: '9+ hours', value: 9.5 },
  ];

  const handleSave = async () => {
    if (mood && sleepHours !== '') {
      setIsSaving(true);
      try {
        await onSave({
          mood: mood!,
          feelings,
          reflection,
          sleepHours: Number(sleepHours),
        });
        // Reset form and close modal only on success
        setStep(1);
        setMood(null);
        setFeelings([]);
        setReflection('');
        setSleepHours('');
        onClose();
      } catch (error) {
        // Error already handled by onSave (via toast in AppProvider)
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleNext = () => {
    if (step === 1 && mood) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3 && sleepHours !== '') {
      handleSave(); // Call the async save handler here
    }
  };

  const handleFeelingToggle = (feeling: string) => {
    setFeelings(prev =>
      prev.includes(feeling) ? prev.filter(f => f !== feeling) : [...prev, feeling]
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Log your mood</h2>
          <button onClick={onClose} className="text-gray-500 cursor-pointer hover:text-gray-700">
            &times;
          </button>
        </div>

        {step === 1 && (
          <div>
            <p className="text-lg font-medium mb-4 text-gray-700">How was your mood today?</p>
            <div className="space-y-3">
              {moodOptions.map(option => (
                <label
                  key={option.label}
                  className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all duration-200
                    ${mood === option.label ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="mood"
                      value={option.label}
                      checked={mood === option.label}
                      onChange={() => setMood(option.label)}
                      className="form-radio h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-gray-800 font-medium">{option.label}</span>
                  </div>
                  <span className="text-2xl">{option.emoji}</span>
                </label>
              ))}
            </div>
            <button
              onClick={handleNext}
              disabled={!mood || isSaving}
              className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors duration-200
                ${mood && !isSaving ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-300 text-gray-200 cursor-not-allowed'}`}
            >
              {isSaving ? 'Saving...' : 'Continue'}
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="text-lg font-medium mb-4 text-gray-700">What feelings are you experiencing?</p>
            <div className="flex flex-wrap gap-2">
              {['Happy', 'Sad', 'Anxious', 'Relaxed', 'Stressed', 'Excited', 'Tired', 'Energetic', 'Grateful', 'Frustrated'].map(
                (feeling) => (
                  <button
                    key={feeling}
                    onClick={() => handleFeelingToggle(feeling)}
                    className={`px-4 py-2 rounded-full border transition-colors duration-200
                      ${feelings.includes(feeling)
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-blue-100 hover:border-blue-400'
                      }`}
                  >
                    {feeling}
                  </button>
                )
              )}
            </div>
            <p className="text-lg font-medium mt-6 mb-4 text-gray-700">Any reflections?</p>
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 resize-y"
              rows={4}
              placeholder="Write down your thoughts..."
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
            ></textarea>
            <button
              onClick={handleNext}
              disabled={isSaving}
              className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors duration-200
                ${!isSaving ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-300 text-gray-200 cursor-not-allowed'}`}
            >
              {isSaving ? 'Saving...' : 'Continue'}
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <p className="text-lg font-medium mb-4 text-gray-700">How many hours did you sleep?</p>
            <div className="space-y-3">
              {sleepOptions.map(option => (
                <label
                  key={option.label}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200
                    ${sleepHours === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <input
                    type="radio"
                    name="sleep"
                    value={option.value}
                    checked={sleepHours === option.value}
                    onChange={() => setSleepHours(option.value)}
                    className="form-radio h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-3 text-gray-800 font-medium">{option.label}</span>
                </label>
              ))}
            </div>
            <button
              onClick={handleNext}
              disabled={sleepHours === '' || isSaving}
              className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors duration-200
                ${sleepHours !== '' && !isSaving ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-300 text-gray-200 cursor-not-allowed'}`}
            >
              {isSaving ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Average Stats Card Component
interface AverageStatsCardProps {
  title: string;
  value: React.ReactNode;
  comparison: React.ReactNode;
  icon: React.ReactNode;
  bgColor: string;
  // Removed textColor and comparisonTextColor from props, as they are now directly applied or not needed
}

const AverageStatsCard: React.FC<AverageStatsCardProps> = ({ title, value, comparison, icon, bgColor }) => (
  <div className={`p-4 rounded-xl shadow-sm flex flex-col justify-between h-36 ${bgColor}`}>
    <p className="text-sm font-medium text-gray-700">{title}</p>
    <div className="flex items-center space-x-2 mt-3">
      {icon}
      {value}
    </div>
    <div className='mt-3'>
      {comparison}
    </div>
  </div>
);

// Mood and Sleep Trends Chart Component
interface MoodSleepTrendsChartProps {
  entries: MoodEntry[];
}

const MoodSleepTrendsChart: React.FC<MoodSleepTrendsChartProps> = ({ entries }) => {
  // Removed chartEntries as it's not used (if it was used before, re-add logic)
  // const chartEntries = entries.slice(-11);

  const getSleepHoursColor = (hours: number) => {
    if (hours >= 9) return 'bg-[#FFC107]';
    if (hours >= 7) return 'bg-[#8BC34A]';
    if (hours >= 5) return 'bg-[#64B5F6]';
    if (hours >= 3) return 'bg-[#E57373]';
    return 'bg-[#9575CD]';
  };

  const getSleepHoursHeight = (hours: number): number => {
    if (hours >= 9) return 160;
    if (hours >= 7) return 128;
    if (hours >= 5) return 96;
    if (hours >= 3) return 64;
    return 32;
  };

  const getMoodEmoji = (mood: MoodEntry['mood']) => {
    switch (mood) {
      case 'Very Happy': return '😀';
      case 'Happy': return '😊';
      case 'Neutral': return '😐';
      case 'Sad': return '😞';
      case 'Very Sad': return '😭';
      default: return '❓';
    }
  };

  const yAxisLabels = [
    { label: '9+ hours', height: 160 },
    { label: '7-8 hours', height: 128 },
    { label: '5-6 hours', height: 96 },
    { label: '3-4 hours', height: 64 },
    { label: '0-2 hours', height: 32 },
  ];

  const yAxisLabelWidth = 70;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Mood and sleep trends</h3>

      <div className="relative flex h-[200px] items-end pb-4">
        <div className="absolute left-0 top-0 h-full w-full">
          {yAxisLabels.map((item) => (
            <React.Fragment key={item.label}>
              <div
                className="absolute border-b border-gray-200"
                style={{
                  bottom: `${item.height}px`,
                  left: `${yAxisLabelWidth}px`,
                  right: '0px',
                  width: `calc(100% - ${yAxisLabelWidth}px)`
                }}
              ></div>
              <span
                className="absolute text-xs text-gray-500 whitespace-nowrap"
                style={{ bottom: `${item.height}px`, right: `calc(100% - ${yAxisLabelWidth - 8}px)`, transform: 'translateY(50%)' }}
              >
                {item.label}
              </span>
            </React.Fragment>
          ))}
        </div>

        <div className="flex items-end h-full flex-grow pl-[70px] overflow-x-auto">
          {entries.map((entry) => (
            <div key={entry.id} className="flex flex-col items-center mx-2 group relative h-full justify-end flex-shrink-0 w-10">
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10">
                <p>{new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                <p>Mood: {entry.mood} {getMoodEmoji(entry.mood)}</p>
                <p>Sleep: {entry.sleepHours} hours</p>
              </div>
              <div
                className={`w-10 rounded-full relative flex items-center justify-center transition-all duration-300 ${getSleepHoursColor(entry.sleepHours)}`}
                style={{ height: `${getSleepHoursHeight(entry.sleepHours)}px` }}
              >
                <span className="text-3xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">{getMoodEmoji(entry.mood)}</span>
              </div>
              <span className="mt-2 text-xs text-gray-500 text-center leading-tight">
                {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).replace(' ', '\n')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main Home Page Component
const HomePage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data, updateMoodEntries, userId } = useAppContext();

  // Ensure today's date is consistently YYYY-MM-DD for comparison
  const today = new Date().toISOString().split('T')[0];
  const todayEntry = data.moodEntries.find(entry => entry.date === today);

  const handleSaveMood = async (newEntryData: Omit<MoodEntry, 'id' | 'date' | 'userId'>) => {
    await updateMoodEntries(newEntryData);
  };

  // Calculate average mood and sleep for the last 5 check-ins
  const lastFiveEntries = data.moodEntries.slice(-5);
  const previousFiveEntries = data.moodEntries.slice(-10, -5);

  const calculateAverageMood = (entries: MoodEntry[]) => {
    if (entries.length === 0) return 'N/A';
    // CORRECTED moodMap values: Higher score for happier moods
    const moodMap = {
      'Very Happy': 5,
      'Happy': 4,
      'Neutral': 3,
      'Sad': 2,
      'Very Sad': 1,
    };
    const sumMood = entries.reduce((sum, entry) => sum + moodMap[entry.mood], 0);
    const avgMoodScore = sumMood / entries.length;

    // Mapping average score back to mood string
    if (avgMoodScore >= 4.5) return 'Very Happy';
    if (avgMoodScore >= 3.5) return 'Happy';
    if (avgMoodScore >= 2.5) return 'Neutral';
    if (avgMoodScore >= 1.5) return 'Sad';
    return 'Very Sad';
  };

  const calculateAverageSleep = (entries: MoodEntry[]) => {
    if (entries.length === 0) return 'N/A';
    const sumSleep = entries.reduce((sum, entry) => sum + entry.sleepHours, 0);
    const avgSleep = sumSleep / entries.length;

    if (avgSleep >= 9) return '9+ Hours';
    if (avgSleep >= 7) return '7-8 Hours';
    if (avgSleep >= 5) return '5-6 Hours';
    if (avgSleep >= 3) return '3-4 Hours';
    return '0-2 Hours';
  };

  const currentAvgMood = calculateAverageMood(lastFiveEntries);
  // const prevAvgMood = calculateAverageMood(previousFiveEntries); // Removed unused variable
  const currentAvgSleep = calculateAverageSleep(lastFiveEntries);
  // const prevAvgSleep = calculateAverageSleep(previousFiveEntries); // Removed unused variable

  const getMoodComparison = () => {
    if (lastFiveEntries.length === 0 || previousFiveEntries.length === 0) return 'No comparison data';
    // CORRECTED moodMap for comparison as well
    const moodMap = {
      'Very Happy': 5,
      'Happy': 4,
      'Neutral': 3,
      'Sad': 2,
      'Very Sad': 1,
    };
    const currentMoodScore = lastFiveEntries.reduce((sum, entry) => sum + moodMap[entry.mood], 0) / lastFiveEntries.length;
    const prevMoodScore = previousFiveEntries.reduce((sum, entry) => sum + moodMap[entry.mood], 0) / previousFiveEntries.length;

    if (currentMoodScore > prevMoodScore) return 'Increase from the previous 5 check-ins';
    if (currentMoodScore < prevMoodScore) return 'Decrease from the previous 5 check-ins';
    return 'Same as the previous 5 check-ins';
  };

  const getSleepComparison = () => {
    if (lastFiveEntries.length === 0 || previousFiveEntries.length === 0) return 'No comparison data';
    const currentSleepAvg = lastFiveEntries.reduce((sum, entry) => sum + entry.sleepHours, 0) / lastFiveEntries.length;
    const prevSleepAvg = previousFiveEntries.reduce((sum, entry) => sum + entry.sleepHours, 0) / previousFiveEntries.length;

    if (currentSleepAvg > prevSleepAvg) return 'Increase from the previous 5 check-ins';
    if (currentSleepAvg < prevSleepAvg) return 'Decrease from the previous 5 check-ins';
    return 'Same as the previous 5 check-ins';
  };

  const getMoodEmojiForAverage = (mood: string) => {
    switch (mood) {
      case 'Very Happy': return '😀';
      case 'Happy': return '😊';
      case 'Neutral': return '😐';
      case 'Sad': return '😞';
      case 'Very Sad': return '😭';
      default: return '❓';
    }
  };

  const todayMoodEmoji = todayEntry ? getMoodEmojiForAverage(todayEntry.mood) : '❓';
  const todayMoodQuote = todayEntry
    ? staticMoodQuotes.find(q => q.mood === todayEntry.mood)?.quote
    : "Log your mood to see a quote!";

  return (
    <Layout>
      <Toaster position="top-center" reverseOrder={false} /> {/* Toast notifications */}
      <div className="text-center mb-10">
        <h1 className="text-xl md:text-2xl font-medium text-gray-700 mb-2">Hello, {data.userSettings.name}!</h1>
        <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2">How are you feeling today?</h2>
        <p className="text-gray-500 mb-6">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>

        {/* Conditional "Log today's mood" button */}
        {userId ? (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-colors duration-200 cursor-pointer"
          >
            Log today&apos;s mood
          </button>
        ) : (
          <button
            disabled
            className="bg-blue-300 text-gray-200 px-6 py-3 rounded-lg font-semibold shadow-md cursor-not-allowed"
          >
            Sign in to Log Mood
          </button>
        )}
      </div>

      {/* Conditionally render main content based on sign-in status and data availability */}
      {userId ? (
        data.moodEntries.length > 0 ? (
          <>
            {todayEntry && (
              <div className="space-y-4 mb-8">
                {/* I'm feeling card */}
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <p className="text-sm font-medium text-gray-700 mb-2">I&apos;m feeling</p>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-bold text-gray-900">{todayEntry.mood}</span>
                    <span className="text-5xl">{todayMoodEmoji}</span>
                  </div>
                  <div className="flex items-start space-x-2 text-gray-600 text-sm italic">
                    <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10 13H8V11H10V13ZM16 13H14V11H16V13ZM12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20ZM12 6C9.79 6 8 7.79 8 10V11H6V10C6 7.79 7.79 6 10 6H12C14.21 6 16 7.79 16 10V11H14V10C14 7.79 12.21 6 10 6Z"/>
                    </svg>
                    <p className="text-base text-gray-700">&quot;{todayMoodQuote}&quot;</p>
                  </div>
                </div>

                {/* Sleep card */}
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <p className="text-sm font-medium text-gray-700 mb-2">💤 Sleep</p>
                  <p className="text-3xl font-bold text-gray-900">{todayEntry.sleepHours}+ hours</p>
                </div>

                {/* Reflection of the day card */}
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <p className="text-sm font-medium text-gray-700 mb-2">⭐ Reflection of the day</p>
                  <p className="text-gray-800 mb-3">{todayEntry.reflection}</p>
                  <div className="flex flex-wrap gap-2">
                    {(Array.isArray(todayEntry.feelings) ? todayEntry.feelings : []).map(feeling => (
                      <span key={feeling} className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        #{feeling}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
              <div className="lg:col-span-1 space-y-8">
                {/* Average Mood Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h1 className='font-semibold text-lg'>Average Mood <span className='text-sm font-normal text-gray-700'>(Last 5 check-ins)</span></h1>
                  <AverageStatsCard
                    title=""
                    value={<span className="text-2xl font-bold text-gray-900">{currentAvgMood}</span>}
                    comparison={<p className="text-sm text-gray-600 flex items-center mb-[30px]">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                      </svg>
                      {getMoodComparison()}
                    </p>}
                    icon={<span className="text-2xl">{getMoodEmojiForAverage(currentAvgMood)}</span>}
                    bgColor="bg-[#D6E6FF]"
                  />
                </div>

                {/* Average Sleep Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h1 className='font-semibold text-lg '>Average Sleep <span className='text-sm font-normal text-gray-700'>(Last 5 check-ins)</span></h1>
                  <AverageStatsCard
                    title=""
                    value={<span className="text-2xl font-bold text-white">{currentAvgSleep}</span>}
                    comparison={<p className="text-sm text-white flex items-center mb-[30px]">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                      </svg>
                      {getSleepComparison()}
                    </p>}
                    icon={<span className="text-2xl">💤</span>}
                    bgColor="bg-[#4A67FF]"
                  />
                </div>
              </div>
              <div className="lg:col-span-2">
                <MoodSleepTrendsChart entries={data.moodEntries} />
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-10 bg-white p-6 rounded-xl shadow-sm">
            <p className="text-lg text-gray-600 mb-4">No mood data logged yet.</p>
            <p className="text-md text-gray-500">Log your first mood to see your insights and trends here!</p>
          </div>
        )
      ) : (
        <div className="text-center py-10">
          <p className="text-lg text-gray-600">Please sign in to view your mood history and trends.</p>
          <p className="text-md text-gray-500 mt-2">Use the &quot;Sign In&quot; or &quot;Sign Up&quot; buttons in the header.</p>
        </div>
      )}

      <MoodLoggingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveMood}
      />
    </Layout>
  );
};

// Next.js Page Export
const Page: React.FC = () => {
  return (
    <AppProvider>
      <HomePage />
    </AppProvider>
  );
};

export default Page;