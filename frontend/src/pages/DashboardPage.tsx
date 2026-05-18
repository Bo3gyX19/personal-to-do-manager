import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listAPI } from '../utils/api';
import { List } from '../types';
import Sidebar from '../components/Sidebar';
import TaskList from '../components/TaskList';

export function DashboardPage() {
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const { data: lists = [] } = useQuery({
    queryKey: ['lists'],
    queryFn: () => listAPI.getAll().then((res) => res.data),
  });

  React.useEffect(() => {
    if (lists.length > 0 && !selectedListId) {
      setSelectedListId(lists[0].id);
    }
  }, [lists, selectedListId]);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar lists={lists} selectedListId={selectedListId} onSelectList={setSelectedListId} />
      <main className="flex-1 flex flex-col">
        {selectedListId ? (
          <TaskList listId={selectedListId} />
        ) : (
          <div className="flex items-center justify-center flex-1">
            <p className="text-gray-500">No list selected</p>
          </div>
        )}
      </main>
    </div>
  );
}
