// Base mock data for initialization if localStorage is empty

export const mockUsers = [
  { id: '1', name: 'John Doe', email: 'john@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John', status: 'online' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane', status: 'offline' },
  { id: '3', name: 'Alex Johnson', email: 'alex@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', status: 'online' },
  { id: '4', name: 'Sam Wilson', email: 'sam@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sam', status: 'online' },
];

export const mockGroups = [
  {
    id: 'g1',
    name: 'Frontend Developers',
    description: 'React, Vue, Angular, and more!',
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=frontend',
    members: ['1', '2', '3'],
    adminId: '1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'g2',
    name: 'Design Team',
    description: 'UI/UX chat and critiques',
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=design',
    members: ['1', '2', '4'],
    adminId: '2',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'g3',
    name: 'General Chat',
    description: 'Random watercooler talk',
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=general',
    members: ['1', '2', '3', '4'],
    adminId: '1',
    createdAt: new Date().toISOString(),
  }
];

export const mockMessages = {
  'g1': [
    { id: 'm1', content: 'Hey everyone! How is the new React project going?', senderId: '1', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'm2', content: 'Going well! Just setting up Vite now.', senderId: '3', timestamp: new Date(Date.now() - 3500000).toISOString() },
    { id: 'm3', content: 'Don\'t forget to add TailwindCSS!', senderId: '2', timestamp: new Date(Date.now() - 3000000).toISOString() }
  ],
  'g2': [
    { id: 'm4', content: 'Did anyone review the new Figma designs?', senderId: '4', timestamp: new Date(Date.now() - 7200000).toISOString() },
    { id: 'm5', content: 'Yes, left some comments on the dashboard page.', senderId: '2', timestamp: new Date(Date.now() - 7000000).toISOString() }
  ],
  'g3': []
};
