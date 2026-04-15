import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';

export default function Dashboard() {
  return (
    <div className="h-screen w-full flex bg-slate-50 dark:bg-slate-900 overflow-hidden font-sans">
      <Sidebar />
      <ChatArea />
    </div>
  );
}
