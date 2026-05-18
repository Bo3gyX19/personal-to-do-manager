import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { List } from '../types';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import TaskList from '../components/TaskList';

export function DashboardPage() {
  const { user } = useAuth();
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [isDragging, setIsDragging] = useState(false);
  const { data: lists = [], isLoading } = useQuery({
    queryKey: ['lists'],
    queryFn: () => listAPI.getAll().then((res) => res.data),
  });

  React.useEffect(() => {
    if (lists.length > 0 && !selectedListId) {
      setSelectedListId(lists[0].id);
    }
  }, [lists, selectedListId]);

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const newWidth = Math.max(150, Math.min(e.clientX, window.innerWidth - 300));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header user={user} />
      <div className="flex flex-1 overflow-hidden relative">
        <div style={{ width: `${sidebarWidth}px` }} className="overflow-hidden flex-shrink-0">
          <Sidebar lists={lists} selectedListId={selectedListId} onSelectList={setSelectedListId} />
        </div>

        <div
          onMouseDown={() => setIsDragging(true)}
          className="w-1 bg-gray-200 hover:bg-blue-400 cursor-col-resize transition-colors flex-shrink-0 active:bg-blue-500"
        />

        <main className="flex-1 flex flex-col overflow-hidden">
          {selectedListId ? (
            <TaskList listId={selectedListId} listName={lists.find(l => l.id === selectedListId)?.name} />
          ) : (
            <div className="flex items-center justify-center flex-1">
              <div className="text-center">
                <p className="text-gray-500 text-lg mb-2">No projects yet</p>
                <p className="text-gray-400 text-sm">Create your first project to get started</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
