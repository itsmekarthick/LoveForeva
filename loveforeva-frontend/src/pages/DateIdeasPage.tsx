import React, { useState } from 'react';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';

const DateIdeasPage: React.FC = () => {
  const [dateIdeas] = useState([
    {
      id: 1,
      title: 'Sunset Picnic at the Beach',
      budget: 50,
      duration: '3 hours',
      location: 'Beach',
      emoji: '🏖️',
      difficulty: 'easy',
      tags: ['outdoor', 'romantic', 'budget-friendly']
    },
    {
      id: 2,
      title: 'Cooking Class Adventure',
      budget: 80,
      duration: '2.5 hours',
      location: 'Studio',
      emoji: '👨‍🍳',
      difficulty: 'medium',
      tags: ['interactive', 'fun', 'learning']
    },
    {
      id: 3,
      title: 'Hiking Trail with Lookout',
      budget: 0,
      duration: '4 hours',
      location: 'Mountain',
      emoji: '⛰️',
      difficulty: 'hard',
      tags: ['outdoor', 'adventure', 'free']
    },
    {
      id: 4,
      title: 'Wine & Painting Night',
      budget: 40,
      duration: '3 hours',
      location: 'Studio',
      emoji: '🎨',
      difficulty: 'easy',
      tags: ['creative', 'fun', 'social']
    }
  ]);

  const [filter, setFilter] = useState('all');

  const difficultyColors = {
    easy: 'success',
    medium: 'warning',
    hard: 'error'
  } as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          title="Date Ideas"
          subtitle="Discover fun activities to strengthen your connection"
          action={
            <button className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2">
              ✨ Generate Ideas
            </button>
          }
        />

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          {['all', 'budget-friendly', 'outdoor', 'romantic', 'fun'].map((tag) => (
            <button
              key={tag}
              onClick={() => setFilter(tag)}
              className={`px-4 py-2 rounded-full font-semibold transition-all ${
                filter === tag
                  ? 'bg-pink-500 text-white shadow-lg'
                  : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-pink-300'
              }`}
            >
              {tag.charAt(0).toUpperCase() + tag.slice(1)}
            </button>
          ))}
        </div>

        {/* Date Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dateIdeas.map((idea) => (
            <Card key={idea.id} variant="elevated">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{idea.emoji}</div>
                  <Badge variant={difficultyColors[idea.difficulty]} size="sm">
                    {idea.difficulty}
                  </Badge>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 mb-3 font-poppins line-clamp-2">
                  {idea.title}
                </h3>

                {/* Location */}
                <p className="text-sm text-gray-600 mb-4 flex items-center gap-2">
                  📍 {idea.location}
                </p>

                {/* Details */}
                <div className="grid grid-cols-2 gap-3 mb-4 flex-1">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-600 font-semibold mb-1">Budget</p>
                    <p className="text-lg font-bold text-blue-600">
                      {idea.budget === 0 ? 'Free' : `$${idea.budget}`}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-600 font-semibold mb-1">Duration</p>
                    <p className="text-lg font-bold text-purple-600">{idea.duration}</p>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {idea.tags.map((tag) => (
                    <Badge key={tag} variant="gray" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* CTA Button */}
                <button className="w-full bg-pink-100 text-pink-600 hover:bg-pink-200 py-2 rounded-lg font-semibold transition-colors">
                  View Details
                </button>
              </div>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-12">
          <Card variant="flat">
            <div className="text-center py-8">
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-poppins">
                Need more inspiration?
              </h3>
              <p className="text-gray-600 mb-4">
                Our AI can generate personalized date ideas based on your preferences
              </p>
              <button className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors">
                Get AI Suggestions
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DateIdeasPage;
