import { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { AuthContext } from './AuthContext';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);

  useEffect(() => {
    if (user) {
      loadGroups();
    } else {
      setGroups([]);
      setActiveGroup(null);
      setMessages([]);
    }
  }, [user]);

  useEffect(() => {
    if (activeGroup) {
      loadMessages(activeGroup.id);
    } else {
      setMessages([]);
    }
  }, [activeGroup]);

  const loadGroups = async () => {
    setLoadingGroups(true);
    try {
      const data = await api.getGroups();
      setGroups(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingGroups(false);
    }
  };

  const loadMessages = async (groupId) => {
    try {
      const data = await api.getMessages(groupId);
      setMessages(data);
    } catch (e) {
      console.error(e);
    }
  };

  const sendMessage = async (content, attachment, replyTo = null) => {
    if (!activeGroup || !user) return;
    const newMsg = await api.sendMessage(activeGroup.id, content, user.id, attachment, replyTo);
    setMessages(prev => [...prev, newMsg]);

    const otherMembers = activeGroup.members.filter(id => id !== user.id);
    if (otherMembers.length > 0) {
      setTimeout(async () => {
        const randomMemberId = otherMembers[Math.floor(Math.random() * otherMembers.length)];
        const mockReplies = [
          "That sounds great!",
          "I totally agree.",
          "Could you share more details about that?",
          "Haha, nice one 😄",
          "Got it. I'll check it out.",
          "Interesting point.",
          "Looks good to me 👍"
        ];
        const text = attachment ? "Nice image! Thanks for sharing." : mockReplies[Math.floor(Math.random() * mockReplies.length)];
        // Auto bot replies TO the user's new message!
        const autoReplyPayload = { id: newMsg.id, content: newMsg.content, senderName: user.name };
        const replyMsg = await api.sendMessage(activeGroup.id, text, randomMemberId, null, autoReplyPayload);
        
        setMessages(prev => [...prev, replyMsg]);
      }, 2000);
    }
  };

  const createGroup = async (name, description, members) => {
    const newGroup = await api.createGroup(name, description, members, user.id);
    setGroups(prev => [...prev, newGroup]);
    setActiveGroup(newGroup);
  };

  const addMember = async (groupId, targetUserId) => {
    const updatedGroup = await api.addMember(groupId, targetUserId);
    setGroups(prev => prev.map(g => g.id === groupId ? updatedGroup : g));
    if (activeGroup?.id === groupId) setActiveGroup(updatedGroup);
  };

  const removeMember = async (groupId, targetUserId) => {
    const updatedGroup = await api.removeMember(groupId, targetUserId);
    setGroups(prev => prev.map(g => g.id === groupId ? updatedGroup : g));
    if (activeGroup?.id === groupId) setActiveGroup(updatedGroup);
  };

  return (
    <ChatContext.Provider value={{
      groups,
      activeGroup,
      setActiveGroup,
      messages,
      loadingGroups,
      sendMessage,
      createGroup,
      loadGroups,
      addMember,
      removeMember
    }}>
      {children}
    </ChatContext.Provider>
  );
};
