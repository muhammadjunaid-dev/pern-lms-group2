import React, { useState } from 'react';

const faqs = [
  {
    q: 'How do I enroll in a new course?',
    a: 'Go to the Courses page, use the search or filter bar to find your course, and click the "Enroll" button.'
  },
  {
    q: 'How do I submit an assignment?',
    a: 'Open your enrolled course from the Dashboard, navigate to the Assignments tab, and submit your work before the deadline.'
  },
  {
    q: 'What is the difference between Student and Instructor roles?',
    a: 'Instructors can create courses and publish assignments, while Students can browse, enroll, and submit assignments.'
  },
  {
    q: 'I forgot my password. What should I do?',
    a: 'Please contact your department LMS administrator or email support@numl-lms.edu.pk for account recovery.'
  }
];

const HelpPage = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full uppercase tracking-wide">
            Support Center
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-3">
            How can we help you?
          </h1>
          <p className="text-gray-600 mt-2">
            Frequently asked questions about using PERN LMS.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex justify-between items-center font-semibold text-gray-800 hover:bg-gray-50 transition"
              >
                <span>{item.q}</span>
                <span className="text-indigo-600 text-xl font-bold">
                  {openIndex === idx ? '−' : '+'}
                </span>
              </button>
              {openIndex === idx && (
                <div className="px-6 pb-4 text-gray-600 text-sm border-t border-gray-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 bg-indigo-600 text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center shadow-md">
          <div>
            <h2 className="text-lg font-bold">Still have questions?</h2>
            <p className="text-indigo-100 text-sm mt-1">
              Reach out to NUML BSCS Group 2 support team anytime.
            </p>
          </div>
          <a
            href="mailto:support@numl-lms.edu.pk"
            className="mt-4 sm:mt-0 px-5 py-2.5 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition text-sm"
          >
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
