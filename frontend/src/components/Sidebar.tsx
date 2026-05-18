import React, { useState } from 'react';
import { List } from '../types';

interface SidebarProps {
  lists: List[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
}

export default function Sidebar({ lists, selectedListId, onSelectList }: SidebarProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <aside className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Projects</h2>
        <button
          onClick={() => setIsCreateOpen(!isCreateOpen)}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
        >
          +
        </button>
      </div>

      {isCreateOpen && (
        <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
          <input
            type="text"
            placeholder="New project..."
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      <div className="space-y-2">
        {lists.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">No projects yet</p>
        ) : (
          lists.map((list) => (
            <button
              key={list.id}
              onClick={() => onSelectList(list.id)}
              className={`w-full text-left px-4 py-2 rounded font-medium transition-colors ${
                selectedListId === list.id
                  ? 'bg-blue-100 text-blue-900'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {list.name}
            </button>
          ))
        )}
      </div>
    </aside>
  );
}
