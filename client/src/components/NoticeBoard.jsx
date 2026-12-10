import React, { useState } from 'react';

const NOTICES = [
  {
    id: 1,
    title: 'Final Project Viva & Assessment Schedule',
    category: 'Urgent',
    date: 'Dec 18, 2026',
    department: 'Department of Computer Science (NUML)',
    description:
      'All BSCS groups must upload their PDF project reports on LMS and ensure the project runs locally on every member’s laptop before viva.',
  },
  {
    id: 2,
    title: 'Fall 2026 Final Term Examination Datesheet',
    category: 'Academic',
    date: 'Dec 22, 2026',
    department: 'Examination Branch',
    description:
      'Final term exams will commence from the last week of December. Download your roll number slips from the student portal.',
  },
  {
    id: 3,
    title: 'Web Engineering Assignment #4 Deadline Extended',
    category: 'Urgent',
    date: 'Dec 14, 2026',
    department: 'Course Instructor',
    description:
      'The submission deadline for the REST API & PostgreSQL lab task has been extended by 48 hours. No late submissions will be accepted.',
  },
  {
    id: 4,
    title: 'Campus Wi-Fi & LMS Maintenance Window',
    category: 'Info',
    date: 'Dec 15, 2026',
    department: 'NUML IT Services',
    description:
      'Scheduled server maintenance will take place on Sunday from 2:00 AM to 4:00 AM. Portal services may be briefly unavailable.',
  },
  {
    id: 5,
    title: 'AI & Full-Stack Development Seminar',
    category: 'Academic',
    date: 'Dec 20, 2026',
    department: 'CS Society — Main Auditorium',
    description:
      'Industry speakers will cover modern PERN stack architecture and cloud deployment best practices. E-certificates will be provided.',
  },
];

const BADGE_STYLES = {
  Urgent: 'bg-red-100 text-red-700 border border-red-200',
  Academic: 'bg-indigo-100 text-indigo-700 border border-indigo-200',
  Info: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
};

const CATEGORIES = ['All', 'Urgent', 'Academic', 'Info'];

const NoticeBoard = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotices = NOTICES.filter((notice) => {
    const matchesCategory =
      selectedCategory === 'All' || notice.category === selectedCategory;
    const matchesSearch =
      notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="max-w-5xl mx-auto p-6 my-8 bg-white rounded-2xl shadow-lg border border-gray-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            University Notice Board
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Upcoming deadlines, exam dates, and department alerts
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search announcements..."
            className="w-full pl-4 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mt-5 mb-6">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              selectedCategory === category
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Notice Cards */}
      {filteredNotices.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
          No announcements match your search.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className="p-5 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:shadow-md hover:border-indigo-100 transition duration-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span
                  className={`px-3 py-0.5 text-xs font-semibold rounded-full ${
                    BADGE_STYLES[notice.category]
                  }`}
                >
                  {notice.category}
                </span>
                <span className="text-xs font-medium text-gray-400">
                  {notice.date}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900">
                {notice.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                {notice.description}
              </p>
              <p className="text-xs font-medium text-indigo-600 mt-3">
                {notice.department}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default NoticeBoard;
