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
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const selectedList = lists.find(l => l.id === selectedListId);

  const createMutation = useMutation({
    mutationFn: (name: string) => listAPI.create(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists'] });
      setNewListName('');
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => listAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists'] });
      setDeleteConfirm(null);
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
      <aside className="w-full bg-gray-50 p-4 overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Projects</h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsModalOpen(true)}
              className="p-1 hover:bg-gray-100 rounded text-gray-600 text-xl leading-none font-bold"
              title="New project"
            >
              +
            </button>
            {selectedListId && (
              <button
                onClick={() => setDeleteConfirm(selectedListId)}
                className="p-1 hover:bg-red-50 rounded text-red-600 text-xl leading-none font-bold"
                title="Delete project"
              >
                −
              </button>
            )}
          </div>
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

      {deleteConfirm && selectedList && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Project?</h3>
              <p className="text-gray-600 mb-2">
                Are you sure you want to delete <span className="font-semibold text-gray-900">"{selectedList.name}"</span>?
              </p>
              <p className="text-gray-600 mb-6">All tasks in this project will be deleted. This action cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(deleteConfirm)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400"
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
