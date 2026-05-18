import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { listAPI } from '../utils/api';
import { List } from '../types';
import Modal from './Modal';

interface SidebarProps {
  lists: List[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
}

export default function Sidebar({ lists, selectedListId, onSelectList }: SidebarProps) {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newListName, setNewListName] = useState('');

  const createMutation = useMutation({
    mutationFn: (name: string) => listAPI.create(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists'] });
      setNewListName('');
      setIsModalOpen(false);
    },
  });

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (newListName.trim()) {
      createMutation.mutate(newListName);
    }
  };

  return (
    <>
      <aside className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Projects</h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="p-1 hover:bg-gray-100 rounded text-gray-600 text-xl leading-none font-bold"
            title="New project"
          >
            +
          </button>
        </div>

        <div className="space-y-1 flex-1 overflow-y-auto">
          {lists.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No projects yet</p>
          ) : (
            lists.map((list) => (
              <button
                key={list.id}
                onClick={() => onSelectList(list.id)}
                className={`w-full text-left px-4 py-2 rounded font-medium transition-colors truncate ${
                  selectedListId === list.id
                    ? 'bg-blue-100 text-blue-900'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                title={list.name}
              >
                {list.name}
              </button>
            ))
          )}
        </div>
      </aside>

      <Modal
        isOpen={isModalOpen}
        title="New Project"
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateList}
        submitLabel="Create"
        isLoading={createMutation.isPending}
      >
        <input
          type="text"
          placeholder="Project name..."
          value={newListName}
          onChange={(e) => setNewListName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
          disabled={createMutation.isPending}
        />
      </Modal>
    </>
  );
}
