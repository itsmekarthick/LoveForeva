import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const TimelinePage: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [milestones, setMilestones] = useState([
    { id: 1, title: 'First Date', date: '2020-02-14', emoji: '☕', description: 'Our beautiful first date' },
    { id: 2, title: '1 Year Anniversary', date: '2021-02-14', emoji: '🎉', description: 'Celebrating one year' },
    { id: 3, title: 'Engagement', date: '2023-06-15', emoji: '💍', description: 'The moment that changed everything' },
  ]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Our Timeline</h1>
        <button className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600">+ Add Milestone</button>
      </div>

      <div className="space-y-4">
        {milestones.map((milestone) => (
          <div key={milestone.id} className="bg-white p-6 rounded-lg border border-gray-200 hover:border-pink-300">
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className="text-4xl">{milestone.emoji}</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{milestone.title}</h3>
                  <p className="text-gray-500">{new Date(milestone.date).toLocaleDateString()}</p>
                  <p className="text-gray-600 mt-2">{milestone.description}</p>
                </div>
              </div>
              <div className="space-x-2">
                <button className="text-blue-600 hover:text-blue-700">Edit</button>
                <button className="text-red-600 hover:text-red-700">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimelinePage;
