import { useContext, useState, useRef, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ChatContext } from '../context/ChatContext';
import { Send, Image as ImageIcon, Smile, Paperclip, MoreVertical, Hash, Info, UserPlus, X, Reply } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../utils/utils';
import EmojiPicker from 'emoji-picker-react';
import { ThemeContext } from '../context/ThemeContext';
import GroupInfoModal from './GroupInfoModal';
import toast from 'react-hot-toast';

export default function ChatArea() {
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const { activeGroup, messages, sendMessage } = useContext(ChatContext);
  
  const [msgInput, setMsgInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, attachment]);

  // Click outside to close emoji picker
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiRef.current && !emojiRef.current.contains(event.target)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!msgInput.trim() && !attachment) return;
    
    try {
      const replyPayload = replyingTo ? { id: replyingTo.id, content: replyingTo.content, senderName: replyingTo.senderName } : null;
      await sendMessage(msgInput.trim(), attachment, replyPayload);
      setMsgInput('');
      setAttachment(null);
      setReplyingTo(null);
      setShowEmoji(false);
    } catch (err) {
      toast.error("Failed to send message");
    }
  };

  const handleEmojiClick = (emojiObject) => {
    setMsgInput(prev => prev + emojiObject.emoji);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error("Only image files are supported");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachment(event.target.result);
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // reset input
  };

  // Fake typing simulation
  useEffect(() => {
    let timeout;
    if (Math.random() > 0.7 && activeGroup && messages.length > 0) {
      setIsTyping(true);
      timeout = setTimeout(() => setIsTyping(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [messages, activeGroup]);

  if (!activeGroup) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/40">
        <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-6 shadow-inner transform rotate-12">
          <Hash className="w-10 h-10 text-slate-400 -rotate-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-200 mb-2">No group selected</h2>
        <p className="text-slate-500">Choose a group from the sidebar to start chatting</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-slate-950 transition-colors relative">
      {/* Chat Header */}
      <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white/70 dark:bg-slate-900/70 backdrop-blur-md z-10 sticky top-0 flex-shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-md font-bold text-slate-800 dark:text-slate-100 leading-tight">{activeGroup.name}</h2>
            <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center"><div className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></div> {activeGroup.members.length} members</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={() => setIsInfoOpen(true)} className="p-2 text-slate-400 hover:text-primary-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
            <UserPlus className="w-5 h-5" />
          </button>
          <button onClick={() => setIsInfoOpen(true)} className="p-2 text-slate-400 hover:text-primary-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
            <Info className="w-5 h-5" />
          </button>
          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center flex-col text-slate-400">
            <p>Welcome to #{activeGroup.name}!</p>
            <p className="text-sm">Be the first to say hello.</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.senderId === user.id;
            const mockSenderObj = { id: msg.senderId, name: msg.senderId === user.id ? user.name : `User ${msg.senderId}`, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderId === user.id ? user.email : 'U'+msg.senderId}` }; 
            
            return (
              <div key={msg.id} className={cn("flex w-full animate-slide-up group", isMe ? "justify-end" : "justify-start")}>
                {!isMe && <img src={mockSenderObj.avatar} alt="avatar" className="w-8 h-8 rounded-full mr-3 mt-1 bg-slate-200 dark:bg-slate-800" />}
                <div className={cn("max-w-[70%] flex flex-col relative", isMe ? "items-end" : "items-start")}>
                  {!isMe && <span className="text-xs text-slate-500 ml-1 mb-1 font-medium">{mockSenderObj.name}</span>}
                  
                  <div className="flex items-center space-x-2">
                    {isMe && (
                       <button onClick={() => setReplyingTo({ id: msg.id, content: msg.content, senderName: mockSenderObj.name })} className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-primary-500 transition-all rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                          <Reply className="w-4 h-4" />
                       </button>
                    )}
                    
                    <div className={cn(
                      "rounded-2xl text-sm shadow-sm overflow-hidden flex flex-col",
                      isMe 
                        ? "bg-primary-600 text-white rounded-br-sm" 
                        : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm border border-slate-200 dark:border-slate-700/50"
                    )}>
                      {msg.replyTo && (
                        <div className="bg-black/10 dark:bg-black/20 p-2 mx-2 mt-2 rounded-xl text-xs border-l-2 border-primary-300 dark:border-primary-500 text-slate-600 dark:text-slate-300">
                           <span className="font-bold opacity-80 block">{msg.replyTo.senderName}</span>
                           <span className="opacity-90 italic line-clamp-1">{msg.replyTo.content || 'Attachment'}</span>
                        </div>
                      )}
                      {msg.attachment && (
                        <div className="p-1 pb-0">
                          <img src={msg.attachment} alt="attachment" className="max-w-full h-auto rounded-xl max-h-60 object-cover" />
                        </div>
                      )}
                      {msg.content && <div className="px-4 py-2.5">{msg.content}</div>}
                    </div>

                    {!isMe && (
                       <button onClick={() => setReplyingTo({ id: msg.id, content: msg.content, senderName: mockSenderObj.name })} className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-primary-500 transition-all rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                          <Reply className="w-4 h-4" />
                       </button>
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 mt-1 mx-1">
                    {format(new Date(msg.timestamp), 'HH:mm')}
                  </span>
                </div>
              </div>
            );
          })
        )}
        
        {isTyping && (
          <div className="flex w-full justify-start animate-fade-in">
            <div className="w-8 h-8 rounded-full mr-3 bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 rounded-bl-sm flex space-x-1 items-center">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex-shrink-0 relative">
        
        {/* Reply Indicator Overlay */}
        {replyingTo && (
          <div className="absolute bottom-full left-4 right-4 mb-2 p-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-md">
            <div className="flex flex-col overflow-hidden px-2 border-l-2 border-primary-500">
               <span className="text-xs font-bold text-primary-600 dark:text-primary-400">Replying to {replyingTo.senderName}</span>
               <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{replyingTo.content || "Attachment"}</span>
            </div>
            <button onClick={() => setReplyingTo(null)} className="p-2 text-slate-400 hover:text-red-500 transition-colors bg-white dark:bg-slate-800 rounded-full">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Attachment Preview Overlay */}
        {attachment && (
          <div className="absolute bottom-full left-4 mb-2 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg flex items-start animate-fade-in">
            <img src={attachment} alt="Preview" className="h-20 w-20 object-cover rounded-lg" />
            <button 
              onClick={() => setAttachment(null)}
              className="ml-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 hover:text-red-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Emoji Picker Overlay */}
        {showEmoji && (
          <div className="absolute bottom-full right-4 mb-2 z-50 animate-fade-in" ref={emojiRef}>
            <EmojiPicker 
              theme={theme === 'dark' ? 'dark' : 'light'} 
              onEmojiClick={handleEmojiClick}
              lazyLoadEmojis={true}
            />
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center space-x-2 w-full bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-transparent focus-within:border-primary-400/50 transition-colors shadow-sm">
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-slate-400 hover:text-primary-500 rounded-xl transition-colors"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            placeholder={`Message #${activeGroup.name}...`}
            className="flex-1 bg-transparent border-none focus:ring-0 outline-none px-2 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
          />
          
          <button 
            type="button" 
            onClick={(e) => { e.stopPropagation(); setShowEmoji(!showEmoji); }}
            className="p-2 text-slate-400 hover:text-primary-500 rounded-xl transition-colors"
          >
            <Smile className="w-5 h-5" />
          </button>
          
          <button
            type="submit"
            disabled={!msgInput.trim() && !attachment}
            className={cn(
              "p-2.5 rounded-xl flex items-center justify-center transition-all duration-200",
              (msgInput.trim() || attachment) 
                ? "bg-primary-600 text-white shadow-md shadow-primary-600/20 active:scale-95" 
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            )}
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
      </div>

      <GroupInfoModal isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
    </div>
  );
}
