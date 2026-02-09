import React, { useState } from 'react';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';

const TimelinePage: React.FC = () => {
  const [milestones, setMilestones] = useState([
    {
      id: 1,
      title: 'First Date',
      date: '2020-02-14',
      emoji: '☕',
      description: 'Our beautiful first date, where it all began',
      type: 'first_date'
    },
    {
      id: 2,
      title: '1 Year Anniversary',
      date: '2021-02-14',
      emoji: '🎉',
      description: 'Celebrating one year of love and laughter',
      type: 'anniversary'
    },
    {
      id: 3,
      title: 'Engagement',
      date: '2023-06-15',
      emoji: '💍',
      description: 'The moment that changed everything',
      type: 'engagement'
    }
  ]);

  const handleAddMilestone = () => {
    console.log('Add milestone clicked');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          title="Our Timeline"
          subtitle="A visual story of our beautiful journey together"
          action={
            <button
              onClick={handleAddMilestone}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              + Add Milestone
            </button>
          }
        />

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-pink-300 via-pink-200 to-pink-100" />

          {/* Milestones */}
          <div className="space-y-8">
            {milestones.map((milestone, idx) => (
              <div key={milestone.id} className="relative pl-24">
                {/* Timeline dot */}
                <div className="absolute left-0 top-6 w-16 h-16 bg-white border-4 border-pink-500 rounded-full flex items-center justify-center text-3xl shadow-lg hover:shadow-xl transition-shadow">
                  {milestone.emoji}
                </div>

                {/* Card */}
                <Card variant="elevated">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1 font-poppins">
                        {milestone.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-3">
                        {new Date(milestone.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      <p className="text-gray-700">{milestone.description}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button className="text-blue-600 hover:text-blue-700 font-semibold text-sm">
                        Edit
                      </button>
                      <button className="text-red-600 hover:text-red-700 font-semibold text-sm">
                        Delete
                      </button>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12">
          <Card variant="flat">
            <div className="text-center py-8">
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-poppins">
                Mark this special moment!
              </h3>
              <p className="text-gray-600 mb-4">Add a new milestone to your timeline</p>
              <button className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors">
                Create Milestone
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TimelinePage;
