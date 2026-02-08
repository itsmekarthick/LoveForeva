import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const ProposalPage: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [checklist, setChecklist] = useState([
    { id: 1, title: 'Choose the Ring', completed: false, category: 'ring' },
    { id: 2, title: 'Scout Venue', completed: true, category: 'venue' },
    { id: 3, title: 'Plan the Moment', completed: false, category: 'plan' },
    { id: 4, title: 'Arrange Photos', completed: false, category: 'photo' },
    { id: 5, title: 'Reserve Restaurant', completed: true, category: 'venue' },
  ]);

  const completed = checklist.filter(item => item.completed).length;
  const percentage = Math.round((completed / checklist.length) * 100);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Proposal Planner 💎</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-pink-400 to-pink-600 text-white rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-6">The Proposal</h2>
          <div className="space-y-4">
            <div>
              <p className="text-pink-100">Planned Date</p>
              <p className="text-lg font-semibold">June 15, 2026</p>
            </div>
            <div>
              <p className="text-pink-100">Budget</p>
              <p className="text-lg font-semibold">$5,000</p>
            </div>
            <div>
              <p className="text-pink-100 mb-2">Planning Progress</p>
              <div className="bg-pink-300 rounded-full h-3 overflow-hidden">
                <div className="bg-white h-full" style={{ width: `${percentage}%` }}></div>
              </div>
              <p className="text-sm mt-2">{percentage}% Complete</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">Planning Checklist</h3>
          <div className="space-y-2">
            {checklist.map(item => (
              <div key={item.id} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200">
                <input type="checkbox" checked={item.completed} className="w-5 h-5 accent-pink-500" />
                <span className={item.completed ? 'line-through text-gray-400' : 'text-gray-900'}>{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalPage;
