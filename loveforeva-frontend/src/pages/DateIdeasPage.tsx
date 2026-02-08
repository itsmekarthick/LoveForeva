import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const DateIdeasPage: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [dateIdeas, setDateIdeas] = useState([
    { id: 1, title: 'Sunset Picnic at the Beach', budget: 50, duration: '3 hours', location: 'Beach', emoji: '🏖️' },
    { id: 2, title: 'Cooking Class Adventure', budget: 80, duration: '2.5 hours', location: 'Studio', emoji: '👨‍🍳' },
    { id: 3, title: 'Hiking Trail with Lookout', budget: 0, duration: '4 hours', location: 'Mountain', emoji: '⛰️' },
  ]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Date Ideas</h1>
        <button className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600">✨ Generate Ideas</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dateIdeas.map((idea) => (
          <div key={idea.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:border-pink-300">
            <div className="text-3xl mb-3">{idea.emoji}</div>
            <h3 className="font-semibold text-gray-900 mb-2">{idea.title}</h3>
            <p className="text-sm text-gray-600 mb-4">📍 {idea.location}</p>
            <div className="flex gap-4 text-sm mb-4">
              <span className="text-green-600">💰 ${idea.budget}</span>
              <span className="text-blue-600">⏱️ {idea.duration}</span>
            </div>
            <button className="w-full bg-pink-100 text-pink-600 py-2 rounded hover:bg-pink-200 font-semibold">View Details</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DateIdeasPage;
