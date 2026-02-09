import React, { useState } from 'react';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';

const ProposalPage: React.FC = () => {
  const [checklist, setChecklist] = useState([
    { id: 1, title: 'Choose the Ring', completed: false, category: 'ring', importance: 'high' },
    { id: 2, title: 'Scout Venue', completed: true, category: 'venue', importance: 'high' },
    { id: 3, title: 'Plan the Moment', completed: false, category: 'plan', importance: 'high' },
    { id: 4, title: 'Arrange Photos', completed: false, category: 'photo', importance: 'medium' },
    { id: 5, title: 'Reserve Restaurant', completed: true, category: 'venue', importance: 'medium' },
  ]);

  const completed = checklist.filter(item => item.completed).length;
  const percentage = Math.round((completed / checklist.length) * 100);

  const toggleCheckbox = (id: number) => {
    setChecklist(checklist.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const importanceColors = {
    high: 'error',
    medium: 'warning',
    low: 'info'
  } as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          title="Proposal Planner"
          subtitle="Create the perfect moment for your special proposal"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Main Proposal Card */}
          <div className="md:col-span-2">
            <Card variant="elevated">
              <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-lg p-8 mb-8">
                <h2 className="text-3xl font-bold mb-6 font-poppins">The Proposal</h2>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div>
                    <p className="text-pink-100 text-sm font-semibold mb-2">PLANNED DATE</p>
                    <p className="text-2xl font-bold">June 15, 2026</p>
                  </div>
                  <div>
                    <p className="text-pink-100 text-sm font-semibold mb-2">BUDGET</p>
                    <p className="text-2xl font-bold">$5,000</p>
                  </div>
                </div>

                <div>
                  <p className="text-pink-100 text-sm font-semibold mb-3">PLANNING PROGRESS</p>
                  <div className="bg-pink-400 rounded-full h-4 overflow-hidden mb-2">
                    <div
                      className="bg-white h-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="text-pink-100 text-sm">{completed} of {checklist.length} tasks complete</p>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-4 font-poppins">Planning Checklist</h3>
              <div className="space-y-3">
                {checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleCheckbox(item.id)}
                      className="w-5 h-5 rounded accent-pink-500 cursor-pointer"
                    />
                    <span
                      className={`flex-1 font-semibold ${
                        item.completed
                          ? 'line-through text-gray-400'
                          : 'text-gray-900'
                      }`}
                    >
                      {item.title}
                    </span>
                    <Badge variant={importanceColors[item.importance]} size="sm">
                      {item.importance}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Side Stats */}
          <div className="space-y-6">
            <Card variant="flat">
              <div className="text-center">
                <p className="text-gray-600 text-sm font-semibold mb-2">PROGRESS</p>
                <div className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                  {percentage}%
                </div>
                <p className="text-gray-600 text-xs mt-2">Almost there!</p>
              </div>
            </Card>

            <Card variant="flat">
              <div className="text-center">
                <p className="text-gray-600 text-sm font-semibold mb-2">DAYS UNTIL</p>
                <p className="text-4xl font-bold text-pink-600">127</p>
                <p className="text-gray-600 text-xs mt-2">Get ready!</p>
              </div>
            </Card>

            <Card variant="elevation">
              <button className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 rounded-lg font-semibold transition-colors">
                💬 Add Notes
              </button>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <Card variant="flat">
          <div className="text-center py-8">
            <h3 className="text-lg font-bold text-gray-900 mb-2 font-poppins">
              Need inspiration?
            </h3>
            <p className="text-gray-600 mb-4">Get AI-powered suggestions for your proposal</p>
            <button className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors">
              Get Suggestions
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ProposalPage;
