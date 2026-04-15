import { mockUsers, mockGroups, mockMessages } from './mockData';

// Initialization check for localStorage
const initDb = () => {
  if (!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify(mockUsers));
  if (!localStorage.getItem('groups')) localStorage.setItem('groups', JSON.stringify(mockGroups));
  if (!localStorage.getItem('messages')) localStorage.setItem('messages', JSON.stringify(mockMessages));
};
initDb();

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // Auth
  login: async (email, password) => {
    await delay(600); // Simulate network latency
    const users = JSON.parse(localStorage.getItem('users')) || [];
    let user = users.find(u => u.email === email);
    
    // Auto register for demo simplicity
    if (!user) {
      user = {
        id: Date.now().toString(),
        name: email.split('@')[0] || email,
        email,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        status: 'online'
      };
      users.push(user);
      localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Return token and user
    return { token: `fake-jwt-token-${user.id}`, user };
  },

  register: async (name, email, password) => {
    await delay(800);
    const users = JSON.parse(localStorage.getItem('users'));
    if (users.find(u => u.email === email)) {
      throw new Error("Email already registered");
    }
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      status: 'online'
    };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return { token: `fake-jwt-token-${newUser.id}`, user: newUser };
  },

  updateProfile: async (userId, newName, newAvatar) => {
    await delay(400);
    const users = JSON.parse(localStorage.getItem('users'));
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) throw new Error("User not found");
    
    users[userIndex].name = newName;
    if (newAvatar) {
      users[userIndex].avatar = newAvatar;
    }
    
    localStorage.setItem('users', JSON.stringify(users));
    return users[userIndex];
  },

  // Groups
  getGroups: async () => {
    await delay(300);
    return JSON.parse(localStorage.getItem('groups'));
  },

  createGroup: async (name, description, members, adminId) => {
    await delay(500);
    const groups = JSON.parse(localStorage.getItem('groups'));
    const newGroup = {
      id: `g${Date.now()}`,
      name,
      description,
      avatar: `https://api.dicebear.com/7.x/shapes/svg?seed=${name}`,
      members: [adminId, ...members],
      adminId,
      createdAt: new Date().toISOString()
    };
    groups.push(newGroup);
    localStorage.setItem('groups', JSON.stringify(groups));
    
    // Init messages array
    const messages = JSON.parse(localStorage.getItem('messages'));
    messages[newGroup.id] = [];
    localStorage.setItem('messages', JSON.stringify(messages));
    
    return newGroup;
  },

  addMember: async (groupId, targetId) => {
    await delay(300);
    const groups = JSON.parse(localStorage.getItem('groups'));
    const groupIndex = groups.findIndex(g => g.id === groupId);
    if (groupIndex === -1) throw new Error("Group not found");
    if (!groups[groupIndex].members.includes(targetId)) {
      groups[groupIndex].members.push(targetId);
      localStorage.setItem('groups', JSON.stringify(groups));
    }
    return groups[groupIndex];
  },

  removeMember: async (groupId, targetId) => {
    await delay(300);
    const groups = JSON.parse(localStorage.getItem('groups'));
    const groupIndex = groups.findIndex(g => g.id === groupId);
    if (groupIndex === -1) throw new Error("Group not found");
    
    groups[groupIndex].members = groups[groupIndex].members.filter(id => id !== targetId);
    localStorage.setItem('groups', JSON.stringify(groups));
    return groups[groupIndex];
  },

  // Users
  getUsers: async () => {
    await delay(300);
    return JSON.parse(localStorage.getItem('users'));
  },

  // Messages
  getMessages: async (groupId) => {
    await delay(200);
    const messages = JSON.parse(localStorage.getItem('messages'));
    return messages[groupId] || [];
  },

  sendMessage: async (groupId, content, senderId, attachment = null, replyTo = null) => {
    await delay(200);
    const messages = JSON.parse(localStorage.getItem('messages'));
    if (!messages[groupId]) messages[groupId] = [];
    
    const newMessage = {
      id: `m${Date.now()}`,
      content,
      senderId,
      attachment,
      replyTo,
      timestamp: new Date().toISOString()
    };
    messages[groupId].push(newMessage);
    localStorage.setItem('messages', JSON.stringify(messages));
    return newMessage;
  }
};
