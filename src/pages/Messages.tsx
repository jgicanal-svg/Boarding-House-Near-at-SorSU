import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquare, Send, Calendar, XCircle, ArrowLeft, Building2, User, Trash2, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchListings } from '../services/api';
import { Listing } from '../types';

export interface ChatMessage {
  id: string;
  listingId: string;
  listingName: string;
  studentName: string;
  studentEmail: string;
  ownerId: string;
  ownerName: string;
  sender: 'student' | 'owner';
  message: string;
  viewingDate?: string;
  viewingStatus?: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
}

export const Messages: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialListingId = searchParams.get('listing_id');

  const [threads, setThreads] = useState<ChatMessage[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(initialListingId);
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(Boolean(initialListingId));
  const [replyText, setReplyText] = useState('');
  const [viewingDate, setViewingDate] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [confirmDeleteThreadId, setConfirmDeleteThreadId] = useState<string | null>(null);
  const [deletedUndo, setDeletedUndo] = useState<{ items: ChatMessage[]; label: string } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const userRole = localStorage.getItem('ssu_user_role') || (localStorage.getItem('ssu_owner_token') ? 'OWNER' : 'STUDENT');
  const userName = localStorage.getItem('ssu_user_name') || localStorage.getItem('ssu_student_name') || localStorage.getItem('ssu_owner_name') || 'Guest User';
  const userEmail = localStorage.getItem('ssu_user_email') || 'student@sorsu.edu.ph';

  useEffect(() => {
    fetchListings().then(setListings).catch(() => {});
    loadMessages();
  }, []);

  const loadMessages = () => {
    const stored = JSON.parse(localStorage.getItem('ssu_platform_chat_threads') || '[]');
    setThreads(stored);

    if (initialListingId && stored.length > 0) {
      const match = stored.find((m: ChatMessage) => m.listingId === initialListingId);
      if (match) {
        setActiveThreadId(match.listingId);
        setMobileShowChat(true);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const saveMessages = (newThreads: ChatMessage[]) => {
    localStorage.setItem('ssu_platform_chat_threads', JSON.stringify(newThreads));
    setThreads(newThreads);
  };

  const triggerUndoToast = (items: ChatMessage[], label: string) => {
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setDeletedUndo({ items, label });
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedUndo(null);
      undoTimerRef.current = null;
    }, 6000);
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    const existingIds = new Set(threads.map(m => m.id));
    const restored = [
      ...threads,
      ...deletedUndo.items.filter(item => !existingIds.has(item.id))
    ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    saveMessages(restored);
    if (deletedUndo.items[0]?.listingId) {
      setActiveThreadId(deletedUndo.items[0].listingId);
    }
    setDeletedUndo(null);
  };

  const handleDeleteMessage = (msgId: string) => {
    const target = threads.find(m => m.id === msgId);
    if (!target) return;
    const updated = threads.filter(m => m.id !== msgId);
    saveMessages(updated);
    triggerUndoToast([target], 'Message deleted');
  };

  const handleDeleteThread = (listingId: string) => {
    const removed = threads.filter(m => m.listingId === listingId);
    if (removed.length === 0) {
      setConfirmDeleteThreadId(null);
      return;
    }
    const updated = threads.filter(m => m.listingId !== listingId);
    saveMessages(updated);
    setConfirmDeleteThreadId(null);

    if (activeListingId === listingId) {
      const remainingListingIds = Array.from(new Set(updated.map(m => m.listingId)));
      setActiveThreadId(remainingListingIds[0] || null);
      setMobileShowChat(false);
    }
    triggerUndoToast(removed, 'Conversation deleted');
  };

  const groupedThreads: { [listingId: string]: ChatMessage[] } = {};
  threads.forEach(msg => {
    if (!groupedThreads[msg.listingId]) {
      groupedThreads[msg.listingId] = [];
    }
    groupedThreads[msg.listingId].push(msg);
  });

  const activeListingId = activeThreadId || Object.keys(groupedThreads)[0] || initialListingId;
  const currentMessages = activeListingId ? groupedThreads[activeListingId] || [] : [];
  const currentListing = listings.find(l => l.id === activeListingId);

  const handleSendMessage = (e: React.FormEvent, customViewingDate?: string, customStatus?: 'PENDING' | 'ACCEPTED' | 'DECLINED') => {
    e.preventDefault();
    if (!replyText.trim() && !customViewingDate) return;
    if (!activeListingId) return;

    const targetListing = listings.find(l => l.id === activeListingId);
    const listingName = targetListing ? targetListing.name : 'Boarding House Listing';
    const ownerId = targetListing ? targetListing.owner_id : 'owner-1';
    const ownerName = targetListing ? targetListing.owner.name : 'Property Owner';

    const newMessage: ChatMessage = {
      id: 'msg-' + Date.now(),
      listingId: activeListingId,
      listingName,
      studentName: userName,
      studentEmail: userEmail,
      ownerId,
      ownerName,
      sender: userRole === 'OWNER' ? 'owner' : 'student',
      message: replyText.trim() || (customViewingDate ? `Requested viewing schedule for ${new Date(customViewingDate).toLocaleString()}` : ''),
      viewingDate: customViewingDate || undefined,
      viewingStatus: customStatus || (customViewingDate ? 'PENDING' : undefined),
      createdAt: new Date().toISOString()
    };

    const updated = [...threads, newMessage];
    saveMessages(updated);
    setReplyText('');
    setViewingDate('');
    setShowScheduleModal(false);
  };

  const handleUpdateViewingStatus = (msgId: string, status: 'ACCEPTED' | 'DECLINED') => {
    const updated = threads.map(m => {
      if (m.id === msgId) {
        return { ...m, viewingStatus: status };
      }
      return m;
    });
    saveMessages(updated);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-6 sm:py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <span className="px-3 py-1 bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-xs font-bold rounded-lg">
            Role: {userRole} ({userName})
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-3 min-h-[540px] lg:min-h-[600px] transition-colors"
        >

          {/* Left Sidebar: Conversations / Threads */}
          <div className={`border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/60 flex-col ${mobileShowChat ? 'hidden lg:flex' : 'flex'}`}>
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#800000] dark:text-amber-400" />
                Messages &amp; Viewings
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Discuss details &amp; schedule SSU Bulan viewings</p>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-zinc-100 dark:divide-zinc-800">
              {Object.keys(groupedThreads).length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <Building2 className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
                  <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No active conversations yet.</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Visit any verified listing to start a chat or request a viewing.</p>
                  <Link to="/listings" className="inline-block px-3.5 py-2 bg-[#800000] text-amber-300 text-xs font-bold rounded-lg hover:bg-[#660000]">
                    Browse Listings
                  </Link>
                </div>
              ) : (
                Object.entries(groupedThreads).map(([lId, msgs]) => {
                  const lastMsg = msgs[msgs.length - 1];
                  const isSelected = activeListingId === lId;
                  const isConfirmingDelete = confirmDeleteThreadId === lId;

                  return (
                    <div
                      key={lId}
                      className={`p-3 sm:p-4 transition-colors flex items-start gap-2 ${
                        isSelected
                          ? 'bg-[#800000]/10 dark:bg-amber-400/10 ring-1 ring-inset ring-[#800000]/30 dark:ring-amber-400/30'
                          : 'hover:bg-zinc-100/70 dark:hover:bg-zinc-800/60 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveThreadId(lId);
                          setMobileShowChat(true);
                          setConfirmDeleteThreadId(null);
                        }}
                        className="flex-1 min-w-0 text-left flex items-start gap-3 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-zinc-800 text-[#800000] dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{lastMsg.listingName}</h4>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 shrink-0 tabular-nums">
                              {new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 truncate mt-0.5">
                            {lastMsg.sender === 'owner' ? 'Owner: ' : 'You: '} {lastMsg.message}
                          </p>
                          {lastMsg.viewingDate && (
                            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-[10px] font-semibold text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                              <Calendar className="w-3 h-3 text-[#800000] dark:text-amber-400" />
                              Viewing: {new Date(lastMsg.viewingDate).toLocaleDateString()} ({lastMsg.viewingStatus || 'PENDING'})
                            </div>
                          )}
                        </div>
                      </button>

                      <div className="shrink-0 flex items-center gap-1 pt-0.5">
                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteThread(lId)}
                              className="px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteThreadId(null)}
                              className="px-2 py-1 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-200 text-[10px] font-semibold cursor-pointer transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteThreadId(lId)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            aria-label={`Delete conversation for ${lastMsg.listingName}`}
                            title="Delete conversation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Main Area: Active Chat Window */}
          <div className={`lg:col-span-2 flex-col bg-white dark:bg-zinc-900 ${!mobileShowChat && Object.keys(groupedThreads).length > 0 ? 'hidden lg:flex' : 'flex'}`}>
            {activeListingId && currentListing ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowChat(false)}
                      className="lg:hidden p-2 -ml-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer shrink-0"
                      aria-label="Back to conversations"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <img
                      src={
                        (currentListing.photos[0] || '/assets/images/student_room_interior_1793166105502.jpg').replace(
                          '/src/assets/images/',
                          '/assets/images/'
                        )
                      }
                      alt=""
                      onError={(e) => {
                        const fallback = '/assets/images/student_room_interior_1793166105502.jpg';
                        if (!e.currentTarget.src.endsWith(fallback)) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100 truncate">{currentListing.name}</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        Owner: {currentListing.owner.name} ({currentListing.owner.contact_information})
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => setShowScheduleModal(true)}
                      className="px-3 py-2 bg-amber-50 dark:bg-amber-900/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-[#800000] dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4" />
                      Schedule Viewing
                    </button>
                    <Link
                      to={`/listings/${currentListing.id}`}
                      className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-semibold transition-colors"
                    >
                      View Listing
                    </Link>
                    {currentMessages.length > 0 && (
                      confirmDeleteThreadId === currentListing.id ? (
                        <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 rounded-xl px-2 py-1">
                          <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">Clear chat?</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteThread(currentListing.id)}
                            className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteThreadId(null)}
                            className="px-2 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-200 text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteThreadId(currentListing.id)}
                          className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
                          aria-label="Delete conversation"
                          title="Delete conversation"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-zinc-50/50 dark:bg-zinc-950/40 max-h-[420px] lg:max-h-none">
                  {currentMessages.length === 0 ? (
                    <div className="text-center py-12 space-y-2">
                      <MessageSquare className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto" />
                      <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Start the conversation with the property owner.</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Ask about room availability, advance deposits, house rules, or schedule a campus visit.</p>
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {currentMessages.map(msg => {
                        const isMe = (userRole === 'OWNER' && msg.sender === 'owner') || (userRole !== 'OWNER' && msg.sender === 'student');

                        return (
                          <motion.div
                            key={msg.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                            transition={{ duration: 0.2 }}
                            className={`group flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <div className="flex items-center gap-1.5 mb-1 text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                              <User className="w-3 h-3" />
                              <span>{msg.sender === 'owner' ? msg.ownerName : msg.studentName}</span>
                              <span>•</span>
                              <span className="tabular-nums">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="p-1 rounded-md text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 sm:opacity-60 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer"
                                aria-label="Delete message"
                                title="Delete message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div
                              className={`max-w-[85%] sm:max-w-md p-3.5 sm:p-4 rounded-2xl text-xs leading-relaxed shadow-sm ${
                                isMe
                                  ? 'bg-[#800000] text-amber-300 rounded-br-none border border-[#660000]'
                                  : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-bl-none border border-zinc-200 dark:border-zinc-700'
                              }`}
                            >
                            <p>{msg.message}</p>

                            {msg.viewingDate && (
                              <div
                                className={`mt-3 p-3 rounded-xl border ${
                                  isMe
                                    ? 'bg-[#660000] border-amber-400/30 text-white'
                                    : 'bg-amber-50 dark:bg-zinc-900 border-amber-300 dark:border-amber-800/60 text-amber-900 dark:text-amber-200'
                                } space-y-2`}
                              >
                                <div className="flex items-center gap-1.5 font-bold text-xs">
                                  <Calendar className={`w-4 h-4 shrink-0 ${isMe ? 'text-amber-300' : 'text-[#800000] dark:text-amber-400'}`} />
                                  <span>Viewing Appointment: {new Date(msg.viewingDate).toLocaleString()}</span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                  <span className="font-semibold">
                                    Status:{' '}
                                    <span className="uppercase px-2 py-0.5 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700">
                                      {msg.viewingStatus || 'PENDING'}
                                    </span>
                                  </span>

                                  {userRole === 'OWNER' && msg.viewingStatus === 'PENDING' && (
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => handleUpdateViewingStatus(msg.id, 'ACCEPTED')}
                                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer"
                                      >
                                        Accept
                                      </button>
                                      <button
                                        onClick={() => handleUpdateViewingStatus(msg.id, 'DECLINED')}
                                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg cursor-pointer"
                                      >
                                        Decline
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                    </AnimatePresence>
                  )}
                </div>

                {/* Reply Input Box */}
                <form onSubmit={e => handleSendMessage(e)} className="p-3 sm:p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex gap-2 sm:gap-3 items-center">
                  <input
                    type="text"
                    placeholder="Type your message to discuss details or ask questions..."
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    className="flex-1 min-w-0 px-3.5 sm:px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-4 sm:px-5 py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl flex items-center gap-2 shadow-md transition-colors shrink-0 border border-amber-400/30 cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-amber-300" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                <MessageSquare className="w-12 h-12 text-zinc-300 dark:text-zinc-600" />
                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Select a Conversation</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
                  Choose a chat thread from the sidebar or start a new inquiry from any verified listing.
                </p>
              </div>
            )}
          </div>

        </motion.div>
      </div>

      {/* Inline Undo Toast for Deleted Message / Conversation */}
      <AnimatePresence>
        {deletedUndo && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 shadow-lg text-xs"
          >
            <span className="font-medium">{deletedUndo.label}</span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => setDeletedUndo(null)}
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Schedule Viewing Modal */}
      <AnimatePresence>
        {showScheduleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#800000] dark:text-amber-400" />
                  Schedule Boarding House Viewing
                </h3>
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  aria-label="Close modal"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Pick a proposed date and time to visit {currentListing?.name} near SSU Bulan Campus.
              </p>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Proposed Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={viewingDate}
                    onChange={e => setViewingDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Message / Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Hello, I would like to inspect the room facilities and discuss monthly rates during this viewing."
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#800000] dark:focus:border-amber-400"
                  ></textarea>
                </div>

                <button
                  type="button"
                  onClick={e => handleSendMessage(e, viewingDate, 'PENDING')}
                  disabled={!viewingDate}
                  className="w-full py-3 bg-[#800000] hover:bg-[#660000] text-amber-300 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 border border-amber-400/30 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-amber-300" />
                  Send Viewing Appointment Request
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
